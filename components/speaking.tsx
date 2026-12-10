"use client";

import { districtIndex } from "../lib/district-stops";
import { useEffect, useRef, useState } from "react";
import { Mic, MicOff } from "lucide-react";
import { Action, Field, Note, Stat, Ribbon } from "./primitives";
import { canvasImage, wrapText } from "../lib/exports";
import { activity } from "../lib/local";
import { randomDifferent, topics, type TopicCategory } from "../lib/prompts";
import { delivery } from "../lib/speech-metrics";
import { clockText } from "../lib/timer";
import { useDistrictCue, useLabTelemetry } from "./district-site";

type Phase = "Setup" | "Countdown" | "Speaking" | "Paused" | "Finished";
type Recognition = {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((event: { results: ArrayLike<{isFinal: boolean; 0: { transcript: string }}> }) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void; abort: () => void;
};
type SpeechWindow = Window & { SpeechRecognition?: new () => Recognition; webkitSpeechRecognition?: new () => Recognition };
const rooms = ["Private practice room", "Discussion circle", "Classroom", "Professional conference", "Large auditorium"];
const initialPrompt = topics.Reflection[0];
const numBars = 56;
const setupStatus = "Choose whether to enable the microphone.";

function closeAudio(audio: { stream: MediaStream; context: AudioContext } | null) {
  audio?.stream.getTracks().forEach((track) => track.stop());
  if (audio && audio.context.state !== "closed") void audio.context.close().catch(() => {});
}
function closeRecognition(recognition: Recognition | null) {
  if (!recognition) return;
  recognition.onresult = null;
  recognition.onerror = null;
  recognition.onend = null;
  recognition.abort();
}

export function Speaking() {
  const setCue = useDistrictCue();
  const updateLab = useLabTelemetry();
  const [room, setRoom] = useState(0);
  const [category, setCategory] = useState<TopicCategory>("Reflection");
  const [prompt, setPrompt] = useState<string>(initialPrompt);
  const [custom, setCustom] = useState("");
  const [duration, setDuration] = useState(30);
  const [language, setLanguage] = useState("");
  const [phase, setPhase] = useState<Phase>("Setup");
  const [liveAudioLevel, setLiveAudioLevel] = useState<number | undefined>(undefined);
  const activeTopic = custom.trim() || prompt;
  useEffect(() => {
    setCue(districtIndex.arena, phase === "Speaking" || phase === "Countdown" ? 1 : phase === "Finished" ? 2 : 0);
  }, [phase, setCue]);
  useEffect(() => {
    updateLab({
      arena: {
        room,
        phase,
        prompt: activeTopic,
        audioLevel: phase === "Speaking" ? liveAudioLevel : undefined,
      },
    });
  }, [room, phase, activeTopic, liveAudioLevel, updateLab]);
  const [left, setLeft] = useState(30);
  const [count, setCount] = useState(0);
  const [status, setStatus] = useState(setupStatus);
  const [waiting, setWaiting] = useState(false);
  const [meter, setMeter] = useState<number[]>([]);
  const [summary, setSummary] = useState<ReturnType<typeof delivery> & { elapsed: number; date: string; id: string; title: string } | null>(null);
  const [transcript, setTranscript] = useState("");
  const [message, setMessage] = useState("");
  const audio = useRef<{ stream: MediaStream; context: AudioContext; analyser: AnalyserNode } | null>(null);
  const recognition = useRef<Recognition | null>(null);
  const trackEnded = useRef(false);
  const mounted = useRef(false);
  const livePhase = useRef<Phase>("Setup");
  const heldTime = useRef(0);
  const startedAt = useRef(0);
  const countdownUntil = useRef(0);
  const samples = useRef<number[]>([]);
  const finalTranscript = useRef("");
  const currentTranscript = useRef("");
  const receipt = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLElement>(null);
  const topic = custom.trim() || prompt;
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      const active = audio.current;
      audio.current = null;
      closeAudio(active);
      const activeRecognition = recognition.current;
      recognition.current = null;
      closeRecognition(activeRecognition);
    };
  }, []);

  function phaseTo(next: Phase) {
    livePhase.current = next;
    setPhase(next);
  }

  function haltRecognition() {
    const activeRecognition = recognition.current;
    recognition.current = null;
    closeRecognition(activeRecognition);
    if (currentTranscript.current.trim()) finalTranscript.current = [finalTranscript.current, currentTranscript.current].filter(Boolean).join(" ");
    currentTranscript.current = "";
  }

  function beginRecognition() {
    if (!language || !audio.current || trackEnded.current) return;
    const browser = window as SpeechWindow;
    const BrowserRecognition = browser.SpeechRecognition ?? browser.webkitSpeechRecognition;
    if (!BrowserRecognition) { setStatus("Speech recognition is unavailable. The local microphone meter is active."); return; }
    try {
      const instance = new BrowserRecognition();
      instance.lang = language;
      instance.continuous = true;
      instance.interimResults = true;
      instance.onresult = (e) => {
        const results = Array.from(e.results);
        currentTranscript.current = results.filter((r) => r.isFinal).map((r) => r[0].transcript.trim()).join(" ");
        setTranscript([finalTranscript.current, ...results.map((r) => r[0].transcript.trim())].filter(Boolean).join(" "));
      };
      instance.onerror = () => {
        if (mounted.current && livePhase.current === "Speaking") setStatus("Transcription interrupted. Local timing and audio activity can continue.");
      };
      instance.onend = () => {
        if (mounted.current && livePhase.current === "Speaking") setStatus("Transcription stopped. Resume after a pause to retry.");
      };
      recognition.current = instance;
      instance.start();
    } catch { setStatus("Speech recognition could not start. Local audio timing can continue."); }
  }

  function startSpeaking() {
    startedAt.current = performance.now();
    audio.current?.stream.getTracks().forEach((track) => { track.enabled = true; });
    phaseTo("Speaking");
    beginRecognition();
  }

  async function start(withMicrophone: boolean) {
    if (waiting || livePhase.current !== "Setup") return;
    setWaiting(true);
    samples.current = [];
    heldTime.current = 0;
    finalTranscript.current = "";
    currentTranscript.current = "";
    trackEnded.current = false;
    setTranscript("");
    setLiveAudioLevel(undefined);
    setSummary(null);
    setMessage("");
    let nextStatus = "Timer-only practice. Audio and transcript metrics are unavailable.";
    if (withMicrophone) {
      if (!navigator.mediaDevices?.getUserMedia || !window.AudioContext) {
        nextStatus = "Microphone analysis is unavailable here. Continuing with the timer.";
      } else {
        let stream: MediaStream | null = null;
        let context: AudioContext | null = null;
        try {
          context = new AudioContext();
          const resumed = context.resume().then(() => true, () => false);
          stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true } });
          if (!mounted.current) { closeAudio({ stream, context }); return; }
          if (!await resumed) throw new Error("Audio initialization failed");
          if (!mounted.current) { closeAudio({ stream, context }); return; }
          const analyser = context.createAnalyser();
          analyser.fftSize = 512;
          context.createMediaStreamSource(stream).connect(analyser);
          audio.current = { stream, context, analyser };
          stream.getTracks().forEach((track) => {
            track.enabled = false;
            track.onended = () => {
              if (mounted.current) {
                trackEnded.current = true;
                haltRecognition();
                setStatus("Microphone disconnected. Continuing with the timer.");
              }
            };
          });
          nextStatus = language ? "Microphone ready. Transcription may use your browser’s speech service." : "Microphone ready. Signal levels stay on this device.";
        } catch (error) {
          stream?.getTracks().forEach((track) => track.stop());
          if (context && context.state !== "closed") void context.close().catch(() => {});
          const type = error instanceof DOMException ? error.name : "";
          nextStatus = type === "NotAllowedError" ? "Microphone permission denied. Continuing with the timer."
            : type === "NotFoundError" ? "No microphone found. Continuing with the timer." : "Microphone unavailable. Continuing with the timer.";
        }
      }
    }
    if (!mounted.current) return;
    setWaiting(false);
    setStatus(nextStatus);
    setLeft(duration);
    setCount(3);
    setMeter([]);
    countdownUntil.current = performance.now() + 3000;
    phaseTo("Countdown");
  }

  function pause() {
    heldTime.current = Math.min(duration, heldTime.current + (performance.now() - startedAt.current) / 1000);
    audio.current?.stream.getTracks().forEach((track) => { track.enabled = false; });
    haltRecognition();
    setTranscript(finalTranscript.current);
    setLiveAudioLevel(undefined);
    setMeter([]);
    phaseTo("Paused");
  }

  function resetPractice() {
    const active = audio.current;
    audio.current = null;
    closeAudio(active);
    setLeft(duration);
    setLiveAudioLevel(undefined);
    setSummary(null);
    setTranscript("");
    setStatus(setupStatus);
    phaseTo("Setup");
  }

  function finish() {
    if (livePhase.current === "Finished" || livePhase.current === "Setup") return;
    const elapsed = Math.min(duration, heldTime.current + (livePhase.current === "Speaking" ? (performance.now() - startedAt.current) / 1000 : 0));
    phaseTo("Finished");
    const active = audio.current;
    audio.current = null;
    closeAudio(active);
    haltRecognition();
    setTranscript(finalTranscript.current);
    const metrics = delivery(samples.current, elapsed, finalTranscript.current);
    const text = `${elapsed.toFixed(1)} s of practice. ${metrics.pace == null ? "Pace unavailable." : `About ${metrics.pace} words/min.`}`;
    const artifact = [topic, text, `Detected activity: ${metrics.seconds?.toFixed(1) ?? "Unavailable"} s`, `Detected pauses: ${metrics.pauses ?? "Unavailable"}`, `Recognized fillers: ${metrics.filler?.map(([word, n]) => word + " × " + n).join(", ") || (metrics.filler ? "None recognized" : "Unavailable")}`].join("\n");
    const record = activity("Speaking", topic, text, artifact);
    setSummary({ ...metrics, elapsed, id: record.id, date: record.date, title: topic });
    setLiveAudioLevel(undefined);
    setMeter([]);
  }

  useEffect(() => {
    if (phase === "Countdown") {
      stage.current?.focus();
      const interval = window.setInterval(() => {
        const remaining = Math.ceil((countdownUntil.current - performance.now()) / 1000);
        if (remaining > 0) setCount(remaining);
        else if (livePhase.current === "Countdown") startSpeaking();
      }, 75);
      return () => window.clearInterval(interval);
    }
    if (phase !== "Speaking") return;
    const wave = new Float32Array(512);
    const interval = window.setInterval(() => {
      const elapsed = heldTime.current + (performance.now() - startedAt.current) / 1000;
      setLeft(Math.ceil(Math.max(0, duration - elapsed)));
      if (elapsed >= duration) { finish(); return; }
      if (!audio.current || trackEnded.current) return;
      audio.current.analyser.getFloatTimeDomainData(wave);
      const rms = Math.sqrt(wave.reduce((sum, value) => sum + value ** 2, 0) / wave.length);
      samples.current.push(rms);
      if (!document.hidden) {
        setLiveAudioLevel(rms);
        setMeter((values) => [...values.slice(-numBars + 1), rms]);
      }
    }, 90);
    return () => window.clearInterval(interval);
    // The prompt, duration and transcription settings are locked during a session.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [phase]);

  const suggestion = summary?.seconds == null ? "Try a one-line opening, one example and a one-line close." :
    summary.seconds < 1 ? "Check your input level or move a little closer to the microphone." :
      (summary.pauses ?? 0) > 2 ? "Try repeating the prompt with one deliberate pause between your main points." :
        "Repeat the prompt with a short pause before your closing sentence.";

  useEffect(() => {
    const ctx = receipt.current?.getContext("2d");
    if (!ctx || !summary) return;
    ctx.fillStyle = "#ffdd85"; ctx.fillRect(0, 0, 1000, 1100);
    ctx.fillStyle = "#790c35"; ctx.strokeStyle = "#790c35"; ctx.lineWidth = 3; ctx.strokeRect(25, 25, 950, 1050);
    ctx.font = "24px monospace"; ctx.fillText("INTERACTUP / SPEAKING ARENA", 68, 88);
    ctx.font = "bold 87px Georgia"; ctx.fillText("Voice Receipt", 67, 194);
    ctx.font = "29px Arial";
    wrapText(ctx, summary.title, 840).slice(0, 5).forEach((line, i) => ctx.fillText(line, 68, 268 + i * 33));
    const baseline = 575;
    let previous = { x: 70, y: baseline };
    ctx.beginPath(); ctx.moveTo(previous.x, previous.y);
    const frames = samples.current;
    if (frames.length) {
      const points = Math.min(frames.length, 100);
      for (let i = 0; i < points; i++) {
        const value = Math.max(...frames.slice(Math.floor(i * frames.length / points), Math.floor((i + 1) * frames.length / points)));
        const next = { x: 70 + (i + .5) * (856 / points), y: baseline - Math.min(152, value * 550) };
        const midpoint = (previous.x + next.x) / 2;
        ctx.bezierCurveTo(midpoint, previous.y, midpoint, next.y, next.x, next.y);
        previous = next;
      }
    }
    const endMidpoint = (previous.x + 926) / 2;
    ctx.bezierCurveTo(endMidpoint, previous.y, endMidpoint, baseline, 926, baseline);
    ctx.stroke();
    ctx.font = "25px monospace"; ctx.fillText(frames.length ? "ACTIVITY TRACE / LOW SECTIONS INDICATE PAUSES" : "TIMER ONLY / NO AUDIO TRACE", 68, 689);
    ctx.fillText(`PRACTICE: ${summary.elapsed.toFixed(1)}s    PACE: ${summary.pace ?? "—"} WPM`, 68, 743);
    ctx.fillText(`ACTIVITY: ${summary.seconds?.toFixed(1) ?? "—"}s    DETECTED PAUSES: ${summary.pauses ?? "—"}`, 68, 796);
    ctx.font = "25px Arial";
    wrapText(ctx, `Fillers: ${summary.filler?.map(([word, n]) => `${word} × ${n}`).join(", ") || (summary.filler ? "None recognized" : "Unavailable")}`, 850).slice(0, 2).forEach((line, i) => ctx.fillText(line, 68, 843 + i * 27));
    wrapText(ctx, suggestion, 850).slice(0, 2).forEach((line, i) => ctx.fillText(line, 68, 911 + i * 28));
    ctx.font = "19px monospace"; ctx.fillText(new Date(summary.date).toLocaleDateString("en-IN") + " / " + summary.id, 68, 1018);
  }, [summary, suggestion]);

  return <div className="wrap content tool-layout">
    <section className="panel stack" aria-label="Session settings">
      <h2>Set the room.</h2>
      <fieldset disabled={phase !== "Setup" || waiting} className="stack">
        <legend>Practice settings</legend>
        <Field label="Speaking environment"><select value={room} onChange={(e) => setRoom(+e.target.value)}>{rooms.map((name, i) => <option key={name} value={i}>{name}</option>)}</select></Field>
        <Field label="Prompt category"><select value={category} onChange={(e) => { const key = e.target.value as TopicCategory; setCategory(key); setPrompt(randomDifferent(topics[key], prompt)); }}>{Object.keys(topics).map((key) => <option key={key}>{key}</option>)}</select></Field>
        <button className="action action--outline" onClick={() => setPrompt(randomDifferent(topics[category], prompt))}>Shuffle prompt</button>
        <Field label="Custom topic (optional)"><input maxLength={130} value={custom} onChange={(e) => setCustom(e.target.value)} /></Field>
        <Field label="Duration"><select value={duration} onChange={(e) => { setDuration(+e.target.value); setLeft(+e.target.value); }}><option value="30">30 seconds</option><option value="60">1 minute</option><option value="120">2 minutes</option><option value="180">3 minutes</option></select></Field>
        <Field label="Browser transcription"><select value={language} onChange={(e) => setLanguage(e.target.value)}><option value="">Off</option><option value="en-IN">English (India)</option><option value="hi-IN">Hindi</option></select></Field>
      </fieldset>
      <Note>Audio levels are processed locally. Speech recognition, if enabled, may use an external browser service and can miss words. Raw recordings are never saved.</Note>
      <div className="actions">
        {phase === "Setup" && <><button className="action action--primary" disabled={waiting} onClick={() => start(true)}><Mic size={16} aria-hidden />Enable mic &amp; start</button><button className="action action--outline" data-world-control={districtIndex.arena} disabled={waiting} onClick={() => start(false)}><MicOff size={16} aria-hidden />Use timer only</button></>}
        {phase === "Finished" && <button className="action action--primary" onClick={resetPractice}>Practise again</button>}
      </div>
      <p role="status" className="note">{waiting ? "Waiting for microphone permission…" : status}</p>
    </section>
    <div className="stack">
      <section className="arena-stage" ref={stage} tabIndex={-1} aria-label={rooms[room]}>
        <svg className="arena-seating" key={room} viewBox="0 0 640 430" role="presentation" preserveAspectRatio="xMidYMid slice">
          <defs><radialGradient id="spotlight"><stop stopColor="#863f59" /><stop offset="1" stopColor="#281b2b" /></radialGradient></defs>
          <rect width="640" height="430" fill="url(#spotlight)" />
          <g fill="none" stroke="#c6e8fa35" strokeWidth="1">
            <path d="M0 250h640M0 280h640M0 322h640M0 372h640M85 430l211-180M220 430l89-180M420 430l-89-180M555 430l-211-180" />
            {room >= 2 && <path d="M38 250V95h564v155M70 250V122h500v128M109 250v-99h422v99" />}
            {room >= 3 && <path d="M0 205l111-60M640 205l-111-60M20 250l181-123M620 250L439 127" />}
          </g>
          {Array.from({ length: room + 2 }, (_, index) => <ellipse key={`ring-${index}`} cx="320" cy={380 - index * 28} rx={290 - index * 23} ry={31 - index * 2} fill="none" stroke="#c6e8fa54" strokeWidth="2" />)}
          {room > 0 && Array.from({ length: room * 8 }, (_, index) => <circle key={`seat-${index}`} cx={52 + (index * 79) % 545} cy={245 + (index * 41) % 144} r={2 + index % 3} fill="#ffdd85" opacity=".46" />)}
        </svg>
        <div className="mono">{rooms[room]}</div><h2 style={{ color: "inherit" }}>{topic}</h2>
        <div className="timelabel" aria-label={phase === "Countdown" ? `${count} seconds to start` : clockText(left)}>{phase === "Countdown" ? count : clockText(left)}</div>
        <div role="status" className="mono">{phase}</div>
        {meter.length ? <div className="meter" aria-hidden>{Array.from({ length: numBars }, (_, i) => <i key={i} style={{ height: Math.max(3, Math.min(47, (meter[i - numBars + meter.length] ?? 0) * 210)) }} />)}</div> : <Ribbon />}
        {(phase === "Speaking" || phase === "Paused" || phase === "Countdown") && <div className="actions">
          {phase === "Speaking" && <button className="action action--outline" onClick={pause}>Pause</button>}
          {phase === "Paused" && <button className="action action--butter" onClick={startSpeaking}>Resume</button>}
          {(phase === "Speaking" || phase === "Paused") && <button className="action action--outline" data-world-control={districtIndex.arena} onClick={finish}>Finish session</button>}
          {phase === "Countdown" && <button className="action action--outline" onClick={resetPractice}>Cancel countdown</button>}
        </div>}
      </section>
      {transcript && <div className="panel"><h3>Browser transcript</h3><p>{transcript}</p></div>}
      {summary && <section className="receipt stack">
        <h2>Voice Receipt</h2><p>{summary.title}</p><div className="two"><Stat label="Session duration" value={`${summary.elapsed.toFixed(1)} s`} /><Stat label="Signal activity (approx.)" value={summary.seconds == null ? "Unavailable" : summary.seconds.toFixed(1) + " s"} />
          <Stat label="Pace (approx.)" value={summary.pace == null ? "Unavailable" : summary.pace + " wpm"} /><Stat label="Pauses (approx.)" value={summary.pauses ?? "Unavailable"} /></div>
        <p>Detected fillers · {summary.filler?.map(([word, n]) => `${word} × ${n}`).join(", ") || (summary.filler ? "None recognized" : "Unavailable")}</p>
        <canvas width="1000" height="1100" ref={receipt} aria-label="Voice Receipt artwork and activity trace" />
        <p>{suggestion}</p><div className="actions"><button className="action action--primary" onClick={async () => {
          if (receipt.current && !await canvasImage(receipt.current, "interactup-voice-receipt.png")) setMessage("The image could not be exported.");
        }}>Download Voice Receipt</button><Action href="/passport/" kind="outline">Growth Passport</Action></div><p role="status">{message}</p>
      </section>}
    </div>
  </div>;
}
