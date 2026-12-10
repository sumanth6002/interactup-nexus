import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { batchStaticDetails } from "./district-models";
import { wrapText } from "./exports";

export type ArenaTelemetry = {
  room?: number;
  phase?: string;
  prompt?: string;
  audioLevel?: number;
  now?: number;
  reduced?: boolean;
};

export type PitchTelemetry = {
  index?: number;
  total?: number;
  label?: string;
  brief?: string;
  text?: string;
  timerRunning?: boolean;
  timeLeft?: string;
  now?: number;
  reduced?: boolean;
};

export type CreativeTelemetry = {
  canvas?: HTMLCanvasElement | null;
  version?: number;
  layout?: string;
  palette?: string;
  audience?: string;
  objective?: string;
  headline?: string;
  slogan?: string;
  now?: number;
  reduced?: boolean;
};

function makePBR(color: string, metalness = 0.2, roughness = 0.5) {
  return new THREE.MeshStandardMaterial({ color, metalness, roughness });
}

function addPart(
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material,
  size: [number, number, number],
  at: [number, number, number],
  shadow = true,
) {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.scale.set(...size);
  mesh.position.set(...at);
  mesh.castShadow = shadow;
  mesh.receiveShadow = shadow;
  parent.add(mesh);
  return mesh;
}

function makeBoard(width: number, height: number) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d")!;
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { canvas, ctx, texture };
}

const arenaRoomLabels = [
  "Private practice room",
  "Discussion circle",
  "Classroom",
  "Professional conference",
  "Large auditorium",
];

export function createArenaAuditorium() {
  const group = new THREE.Group();
  const dynamic = new Set<THREE.Object3D>();
  const box = new RoundedBoxGeometry(1, 1, 1, 2, 0.08);
  const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 18);
  const cone = new THREE.ConeGeometry(1, 1, 24, 1, true);

  const ink = makePBR("#231a27", 0.42, 0.42);
  const timber = makePBR("#6a3c2b", 0.14, 0.65);
  const walnut = makePBR("#4b2822", 0.18, 0.55);
  const brass = makePBR("#c88a58", 0.72, 0.26);
  const cherry = makePBR("#790c35", 0.22, 0.46);
  const plaster = makePBR("#342535", 0.08, 0.85);
  const floorStone = makePBR("#2c212f", 0.12, 0.78);
  const warmGlow = new THREE.MeshBasicMaterial({ color: "#ffdd85" });
  const glacierGlow = new THREE.MeshBasicMaterial({ color: "#c6e8fa" });

  // Broad auditorium floor & acoustic rear wall enclosure
  const floor = addPart(group, new THREE.PlaneGeometry(32, 34), floorStone, [1, 1, 1], [0, -0.43, 2], false);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;

  // Curved acoustic proscenium wall and side gallery wings
  for (let i = -7; i <= 7; i++) {
    const angle = i * 0.135;
    const radius = 6.2;
    const wall = addPart(
      group,
      box,
      i % 2 === 0 ? plaster : walnut,
      [1.05, 5.4, 0.34],
      [Math.sin(angle) * radius, 2.25, -0.4 - Math.cos(angle) * (radius - 2.3)],
    );
    wall.rotation.y = -angle;
    if (Math.abs(i) >= 2 && Math.abs(i) % 2 === 0) {
      const fin = addPart(
        group,
        box,
        brass,
        [0.08, 4.9, 0.42],
        [Math.sin(angle) * (radius - 0.16), 2.25, -0.4 - Math.cos(angle) * (radius - 2.46)],
        false,
      );
      fin.rotation.y = -angle;
    }
  }

  // Architectural ceiling ribs & spotlight truss ring
  for (let rib = 0; rib < 5; rib++) {
    const z = -2.8 + rib * 2.15;
    addPart(group, box, ink, [11.6, 0.18, 0.24], [0, 4.95, z], false);
    addPart(group, box, brass, [11.4, 0.04, 0.08], [0, 4.84, z], false);
  }
  const trussRing = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.055, 8, 40, Math.PI * 1.15), brass);
  trussRing.rotation.x = Math.PI / 2;
  trussRing.rotation.z = -Math.PI * 0.075;
  trussRing.position.set(0, 4.82, 0.4);
  group.add(trussRing);

  // Overhead spotlights + translucent volumetric light cones aimed at podium
  const beams: THREE.MeshBasicMaterial[] = [];
  for (const [bx, bz] of [[-1.9, 1.4], [0, 2.1], [1.9, 1.4]]) {
    const housing = addPart(group, cyl, ink, [0.22, 0.32, 0.22], [bx, 4.74, bz], false);
    housing.lookAt(0, 1.1, -0.15);
    housing.rotateX(Math.PI / 2);

    const beamMat = new THREE.MeshBasicMaterial({
      color: "#ffdd85",
      transparent: true,
      opacity: 0.075,
      depthWrite: false,
      side: THREE.DoubleSide,
    });
    beams.push(beamMat);
    const beam = new THREE.Mesh(cone, beamMat);
    beam.scale.set(1.45, 4.25, 1.45);
    beam.position.set(bx * 0.48, 2.48, bz * 0.48 - 0.05);
    beam.lookAt(0, 0.5, -0.15);
    beam.rotateX(-Math.PI / 2);
    dynamic.add(beam);
    group.add(beam);
  }

  // Tiered amphitheatre risers + Cherry auditorium seating facing the stage
  const tierLights: THREE.MeshStandardMaterial[] = [];
  for (let tier = 0; tier < 4; tier++) {
    const rInner = 3.55 + tier * 1.45;
    const rOuter = rInner + 1.38;
    const y = 0.06 + tier * 0.36;
    const riserGeo = new THREE.RingGeometry(rInner, rOuter, 44, 1, 0.14, Math.PI - 0.28);
    const riser = new THREE.Mesh(riserGeo, tier % 2 ? ink : walnut);
    riser.rotation.x = -Math.PI / 2;
    riser.position.set(0, y, -0.35);
    riser.receiveShadow = true;
    group.add(riser);

    const stripMat = new THREE.MeshStandardMaterial({
      color: "#c88a58",
      emissive: "#ffba63",
      emissiveIntensity: tier < 2 ? 0.55 : 0.18,
      roughness: 0.4,
    });
    tierLights.push(stripMat);
    const stepStrip = new THREE.Mesh(new THREE.TorusGeometry(rInner + 0.03, 0.018, 6, 42, Math.PI - 0.3), stripMat);
    stepStrip.rotation.x = Math.PI / 2;
    stepStrip.rotation.z = 0.15;
    stepStrip.position.set(0, y + 0.015, -0.35);
    dynamic.add(stepStrip);
    group.add(stepStrip);

    const seatsInTier = 6 + tier * 2;
    const seatRadius = rInner + 0.68;
    for (let s = 0; s < seatsInTier; s++) {
      const theta = 0.28 + ((Math.PI - 0.56) * s) / Math.max(1, seatsInTier - 1);
      const sx = Math.cos(theta) * seatRadius;
      const sz = Math.sin(theta) * seatRadius - 0.35;
      const seat = new THREE.Group();
      seat.position.set(sx, y, sz);
      seat.rotation.y = Math.atan2(-sx, -0.35 - sz);
      group.add(seat);
      addPart(seat, box, ink, [0.46, 0.24, 0.42], [0, 0.18, 0]);
      addPart(seat, box, cherry, [0.48, 0.11, 0.44], [0, 0.34, 0]);
      addPart(seat, box, cherry, [0.48, 0.42, 0.10], [0, 0.56, -0.18]);
      addPart(seat, box, brass, [0.05, 0.36, 0.05], [-0.24, 0.38, -0.02], false);
      addPart(seat, box, brass, [0.05, 0.36, 0.05], [0.24, 0.38, -0.02], false);
    }
  }

  // Stage backdrop display screen (CanvasTexture) — positioned cleanly below truss and clear of mic
  const screenBoard = makeBoard(1024, 384);
  const screenMat = new THREE.MeshBasicMaterial({ map: screenBoard.texture, toneMapped: false });
  addPart(group, box, ink, [4.25, 1.62, 0.14], [0, 2.74, -1.72]);
  addPart(group, box, brass, [4.34, 1.70, 0.06], [0, 2.74, -1.75], false);
  const screenMesh = addPart(group, new THREE.PlaneGeometry(4.02, 1.44), screenMat, [1, 1, 1], [0, 2.74, -1.63], false);
  dynamic.add(screenMesh);

  // Audio-reactive spectrum light columns behind the stage edge
  const bars: { mesh: THREE.Mesh; mat: THREE.MeshStandardMaterial }[] = [];
  const barCount = 20;
  for (let i = 0; i < barCount; i++) {
    const t = i / (barCount - 1);
    const angle = (t - 0.5) * 2.15;
    const bx = Math.sin(angle) * 2.48;
    const bz = -0.35 - Math.cos(angle) * 1.48;
    const barMat = new THREE.MeshStandardMaterial({
      color: i % 2 === 0 ? "#c6e8fa" : "#ffdd85",
      emissive: i % 2 === 0 ? "#85c9ed" : "#ffbd6b",
      emissiveIntensity: 0.4,
      roughness: 0.25,
    });
    const bar = new THREE.Mesh(box, barMat);
    bar.scale.set(0.085, 0.5, 0.085);
    bar.position.set(bx, 0.45 + 0.25, bz);
    dynamic.add(bar);
    group.add(bar);
    bars.push({ mesh: bar, mat: barMat });
  }

  // Stage rim ambient light & front wash
  const rimLight = new THREE.PointLight("#c6e8fa", 4.5, 14, 1.8);
  rimLight.position.set(0, 3.4, 2.2);
  dynamic.add(rimLight);
  group.add(rimLight);

  // Subtle decorative edge glow rings on balcony/gallery
  addPart(group, box, warmGlow, [0.14, 0.025, 0.14], [-3.2, 0.5, -1.4], false);
  addPart(group, box, glacierGlow, [0.14, 0.025, 0.14], [3.2, 0.5, -1.4], false);
  addPart(group, box, timber, [6.4, 0.14, 0.5], [0, 0.14, -2.55]);

  batchStaticDetails(group, dynamic);
  group.visible = false;

  let lastSignature = "";
  function update(data: ArenaTelemetry) {
    const room = Math.max(0, Math.min(4, data.room ?? 0));
    const phase = data.phase ?? "Setup";
    const prompt = (data.prompt ?? "Practise with the live microphone meter and save a Voice Receipt.").trim();
    const signature = `${room}|${phase}|${prompt}`;

    if (signature !== lastSignature) {
      lastSignature = signature;
      const { ctx, canvas, texture } = screenBoard;
      ctx.fillStyle = "#1d1422";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Subtle architectural frame + Cherry/Butter header
      ctx.strokeStyle = "#c88a58";
      ctx.lineWidth = 4;
      ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);

      ctx.fillStyle = phase === "Speaking" ? "#790c35" : "#2d1e30";
      ctx.fillRect(18, 18, canvas.width - 36, 72);

      ctx.fillStyle = "#ffdd85";
      ctx.font = "600 24px monospace";
      ctx.fillText(`SPEAKING ARENA  /  ${(arenaRoomLabels[room] ?? "Practice").toUpperCase()}`, 44, 62);

      ctx.textAlign = "right";
      ctx.fillStyle = phase === "Speaking" ? "#c6e8fa" : "#ffdd85";
      ctx.fillText(phase.toUpperCase(), canvas.width - 44, 62);
      ctx.textAlign = "left";

      ctx.fillStyle = "#f6f8fc";
      ctx.font = "bold 44px Georgia, serif";
      const lines = wrapText(ctx, prompt, canvas.width - 96).slice(0, 3);
      lines.forEach((line, idx) => {
        ctx.fillText(line, 44, 165 + idx * 58);
      });

      ctx.fillStyle = "#c6e8fa";
      ctx.font = "500 21px monospace";
      ctx.fillText(
        phase === "Speaking"
          ? "LIVE SESSION IN PROGRESS · SIGNAL PROCESSED LOCALLY"
          : "CHOOSE A ROOM · SPEAK AGAINST THE CLOCK",
        44,
        canvas.height - 40,
      );
      texture.needsUpdate = true;
    }

    // Room-size tier lighting
    tierLights.forEach((mat, idx) => {
      const lit = idx <= Math.min(3, room);
      mat.emissiveIntensity = lit ? (phase === "Speaking" ? 0.85 : 0.55) : 0.12;
    });

    // Beam intensity by phase
    const beamOpacity = phase === "Speaking" ? 0.14 : phase === "Countdown" ? 0.11 : 0.065;
    const beamColor = phase === "Speaking" ? "#c6e8fa" : "#ffdd85";
    for (const mat of beams) {
      mat.opacity = beamOpacity;
      mat.color.set(beamColor);
    }
    rimLight.color.set(phase === "Speaking" ? "#9ee0ff" : phase === "Finished" ? "#ffdd85" : "#d8c4e8");
    rimLight.intensity = phase === "Speaking" ? 6.2 : 3.8;

    // Audio-reactive bars (honest: only react when mic audioLevel is actually supplied)
    const hasLiveAudio = phase === "Speaking" && typeof data.audioLevel === "number";
    const level = hasLiveAudio ? Math.min(1, Math.max(0, data.audioLevel! * 5.2)) : 0;
    const t = data.now ?? 0;
    bars.forEach(({ mesh, mat }, idx) => {
      const centerDist = Math.abs(idx / (bars.length - 1) - 0.5) * 2;
      const harmonic = hasLiveAudio && !data.reduced
        ? 0.55 + 0.45 * Math.sin(t * 9.5 + idx * 0.72)
        : 1;
      const height = hasLiveAudio
        ? 0.26 + level * (1.28 - centerDist * 0.65) * harmonic
        : phase === "Countdown"
          ? 0.34
          : 0.22;
      mesh.scale.y = height;
      mesh.position.y = 0.44 + height / 2;
      mat.emissiveIntensity = hasLiveAudio ? 0.35 + level * 1.15 : 0.26;
    });
  }

  return { group, update };
}

const pitchBeatDefaults = [
  ["Problem", "What does someone struggle with today?"],
  ["Target audience", "Who feels the problem most often?"],
  ["Solution", "What could they actually use or do?"],
  ["Value proposition", "What measurable change would it create for them?"],
  ["Business model", "Who pays, what do they pay for, and how often?"],
  ["Differentiation", "What do people use today? Where is your approach different?"],
  ["Call to action", "What specific next step do you want from the audience?"],
] as const;

export function createPitchStudio() {
  const group = new THREE.Group();
  const dynamic = new Set<THREE.Object3D>();
  const box = new RoundedBoxGeometry(1, 1, 1, 2, 0.08);
  const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 18);
  const sphere = new THREE.SphereGeometry(0.5, 16, 12);

  const ink = makePBR("#201824", 0.45, 0.38);
  const cherry = makePBR("#790c35", 0.22, 0.4);
  const walnut = makePBR("#5f3526", 0.16, 0.56);
  const brass = makePBR("#cc8e5c", 0.76, 0.24);
  const travertine = makePBR("#d5c6b3", 0.05, 0.85);
  const darkFloor = makePBR("#2b212d", 0.14, 0.78);
  const glacierGlass = new THREE.MeshStandardMaterial({
    color: "#c6e8fa",
    emissive: "#6da9c9",
    emissiveIntensity: 0.35,
    roughness: 0.2,
    metalness: 0.1,
    transparent: true,
    opacity: 0.65,
  });
  const warmLamp = new THREE.MeshBasicMaterial({ color: "#ffe09a" });

  // Architectural stone floor & inlaid brass sightlines
  const floor = addPart(group, new THREE.PlaneGeometry(24, 26), darkFloor, [1, 1, 1], [0, -0.43, 1.5], false);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;

  addPart(group, box, travertine, [8.4, 0.04, 6.2], [0, -0.41, 0.6]);
  for (const x of [-2.8, 0, 2.8]) {
    addPart(group, box, brass, [0.05, 0.05, 9.2], [x, -0.405, 1.8], false);
  }

  // Rear architectural Cherry-wood fluted backdrop & side clerestory colonnade
  addPart(group, box, ink, [11.2, 4.9, 0.36], [0, 2.02, -2.55]);
  for (let i = -14; i <= 14; i++) {
    addPart(group, box, i % 3 === 0 ? walnut : cherry, [0.24, 4.4, 0.16], [i * 0.36, 2.0, -2.32]);
  }
  for (const side of [-1, 1]) {
    addPart(group, box, ink, [0.4, 4.9, 13.5], [side * 5.6, 2.02, 2.2]);
    for (let bay = 0; bay < 4; bay++) {
      const bz = -1.1 + bay * 2.45;
      addPart(group, box, brass, [0.22, 4.6, 0.24], [side * 5.34, 2.0, bz]);
      addPart(group, box, glacierGlass, [0.08, 2.8, 1.5], [side * 5.36, 2.4, bz + 1.2], false);
    }
  }
  // Coffered overhead ceiling ribs
  for (let r = 0; r < 5; r++) {
    const rz = -2.0 + r * 2.1;
    addPart(group, box, ink, [11.4, 0.24, 0.28], [0, 4.48, rz], false);
    addPart(group, box, warmLamp, [9.2, 0.03, 0.06], [0, 4.35, rz], false);
  }

  // Stage dais & lectern
  addPart(group, box, ink, [6.2, 0.28, 3.3], [0, -0.25, -0.65]);
  addPart(group, box, brass, [6.28, 0.05, 3.36], [0, -0.10, -0.65]);
  addPart(group, box, walnut, [5.9, 0.08, 3.05], [0, -0.04, -0.65]);

  // Stage timer progress bar along front dais fascia
  const timerMat = new THREE.MeshStandardMaterial({
    color: "#ffdd85",
    emissive: "#ffba5e",
    emissiveIntensity: 0.7,
    roughness: 0.3,
  });
  const timerBar = new THREE.Mesh(box, timerMat);
  timerBar.scale.set(5.2, 0.045, 0.04);
  timerBar.position.set(0, -0.09, 0.91);
  dynamic.add(timerBar);
  group.add(timerBar);

  // Architectural podium / lectern
  addPart(group, box, walnut, [0.76, 1.05, 0.56], [-1.35, 0.52, 0.25]);
  addPart(group, box, brass, [0.82, 0.05, 0.62], [-1.35, 1.06, 0.25]);
  addPart(group, box, ink, [0.03, 0.28, 0.03], [-1.52, 1.20, 0.14], false);

  // Hero widescreen pitch presentation screen
  const pitchBoard = makeBoard(1024, 576);
  const screenMat = new THREE.MeshBasicMaterial({ map: pitchBoard.texture, toneMapped: false });
  addPart(group, box, ink, [4.86, 2.74, 0.16], [0.22, 1.88, -1.78]);
  addPart(group, box, brass, [4.98, 2.84, 0.08], [0.22, 1.88, -1.82], false);
  const screenMesh = addPart(group, new THREE.PlaneGeometry(4.62, 2.54), screenMat, [1, 1, 1], [0.22, 1.88, -1.69], false);
  dynamic.add(screenMesh);

  // Three product prototype plinths flanking stage
  const plinthRings: THREE.MeshStandardMaterial[] = [];
  const plinthPositions: [number, number][] = [[-2.55, -0.65], [2.9, -0.45], [3.15, 0.75]];
  plinthPositions.forEach(([px, pz], idx) => {
    addPart(group, cyl, ink, [0.74, 0.92, 0.74], [px, 0.44, pz]);
    const ringMat = new THREE.MeshStandardMaterial({
      color: "#ffdd85",
      emissive: "#ffbe69",
      emissiveIntensity: idx === 0 ? 0.8 : 0.2,
      roughness: 0.35,
    });
    plinthRings.push(ringMat);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.39, 0.018, 6, 28), ringMat);
    ring.rotation.x = Math.PI / 2;
    ring.position.set(px, 0.91, pz);
    dynamic.add(ring);
    group.add(ring);

    if (idx === 0) {
      // Prototype 1: Kinetic layered device under vitrine
      addPart(group, box, cherry, [0.36, 0.22, 0.28], [px, 1.05, pz]);
      addPart(group, box, brass, [0.22, 0.14, 0.22], [px, 1.21, pz]).rotation.y = 0.4;
      addPart(group, box, glacierGlass, [0.58, 0.56, 0.58], [px, 1.2, pz], false);
    } else if (idx === 1) {
      // Prototype 2: Blueprint & brass compass dial
      addPart(group, box, glacierGlass, [0.52, 0.03, 0.42], [px, 0.94, pz]);
      addPart(group, cyl, brass, [0.16, 0.14, 0.16], [px - 0.1, 1.01, pz]);
      addPart(group, sphere, warmLamp, [0.12, 0.12, 0.12], [px + 0.12, 1.01, pz], false);
    } else {
      // Prototype 3: Venture stacked modules
      for (let b = 0; b < 3; b++) {
        addPart(group, box, [cherry, travertine, brass][b], [0.38 - b * 0.06, 0.14, 0.38 - b * 0.06], [px, 0.99 + b * 0.14, pz]).rotation.y = b * 0.28;
      }
    }
  });

  // Curved investor jury gallery desk & brass task lamps
  for (let bay = -2; bay <= 2; bay++) {
    const angle = bay * 0.22;
    const radius = 3.9;
    const dx = Math.sin(angle) * radius;
    const dz = Math.cos(angle) * radius - 0.2;
    const desk = new THREE.Group();
    desk.position.set(dx, -0.4, dz);
    desk.rotation.y = angle;
    group.add(desk);
    addPart(desk, box, walnut, [0.96, 0.68, 0.56], [0, 0.34, 0]);
    addPart(desk, box, brass, [0.98, 0.04, 0.58], [0, 0.69, 0]);
    addPart(desk, box, travertine, [0.34, 0.03, 0.24], [0, 0.73, -0.05]);
    if (bay % 2 === 0) {
      addPart(desk, box, brass, [0.06, 0.24, 0.06], [0.28, 0.83, 0.08], false);
      addPart(desk, box, warmLamp, [0.18, 0.07, 0.12], [0.28, 0.95, 0.05], false);
    }
  }

  const stageKey = new THREE.PointLight("#ffe2b5", 6.2, 13, 1.8);
  stageKey.position.set(-0.6, 3.2, 1.4);
  dynamic.add(stageKey);
  group.add(stageKey);

  batchStaticDetails(group, dynamic);
  group.visible = false;

  let lastSignature = "";
  function update(data: PitchTelemetry) {
    const index = data.index ?? 0;
    const total = data.total ?? 7;
    const label = data.label ?? pitchBeatDefaults[index]?.[0] ?? "Problem";
    const brief = (data.brief ?? "").trim() || "Business pitch studio";
    const text = (data.text ?? "").trim() || (pitchBeatDefaults[index]?.[1] ?? "Shape your story one beat at a time.");
    const timerRunning = Boolean(data.timerRunning);
    const timeLeft = data.timeLeft ?? "2:00";
    const signature = `${index}|${total}|${label}|${brief}|${text}|${timerRunning}|${timeLeft}`;

    if (signature !== lastSignature) {
      lastSignature = signature;
      const { ctx, canvas, texture } = pitchBoard;
      ctx.fillStyle = "#261627";
      ctx.fillRect(0, 0, canvas.width, canvas.height);

      // Header band in Cherry & Butter
      ctx.fillStyle = "#790c35";
      ctx.fillRect(0, 0, canvas.width, 84);
      ctx.fillStyle = "#ffdd85";
      ctx.font = "600 22px monospace";
      ctx.fillText(`PITCH BEAT 0${index + 1} / 0${total}  ·  ${label.toUpperCase()}`, 44, 51);

      ctx.textAlign = "right";
      ctx.fillStyle = timerRunning ? "#c6e8fa" : "#ffdd85";
      ctx.fillText(timerRunning ? `LIVE  ${timeLeft}` : `REHEARSAL  ${timeLeft}`, canvas.width - 44, 51);
      ctx.textAlign = "left";

      // Brief subtitle
      ctx.fillStyle = "#c6e8fa";
      ctx.font = "500 24px Arial, sans-serif";
      ctx.fillText(brief.slice(0, 68), 44, 138);

      // Main beat content
      ctx.fillStyle = "#f6f8fc";
      ctx.font = "bold 46px Georgia, serif";
      const lines = wrapText(ctx, text, canvas.width - 88).slice(0, 5);
      lines.forEach((line, idx) => {
        ctx.fillText(line, 44, 218 + idx * 56);
      });

      // 7-beat bottom indicator
      const segW = (canvas.width - 88 - (total - 1) * 12) / total;
      for (let i = 0; i < total; i++) {
        ctx.fillStyle = i === index ? "#ffdd85" : i < index ? "#c6e8fa" : "#4b354b";
        ctx.fillRect(44 + i * (segW + 12), canvas.height - 38, segW, 8);
      }
      texture.needsUpdate = true;
    }

    // Highlight prototype plinths based on beat group
    const activePlinth = index < 2 ? 0 : index < 4 ? 1 : 2;
    plinthRings.forEach((mat, idx) => {
      mat.emissiveIntensity = idx === activePlinth ? 1.0 : 0.18;
    });

    timerBar.scale.x = 5.2 * ((index + 1) / Math.max(1, total));
    timerMat.color.set(timerRunning ? "#c6e8fa" : "#ffdd85");
    timerMat.emissive.set(timerRunning ? "#72c4ec" : "#ffba5e");
    stageKey.intensity = timerRunning ? 7.6 : 5.8;
  }

  return { group, update };
}

export function createCreativeAtelier() {
  const group = new THREE.Group();
  const dynamic = new Set<THREE.Object3D>();
  const box = new RoundedBoxGeometry(1, 1, 1, 2, 0.08);
  const cyl = new THREE.CylinderGeometry(0.5, 0.5, 1, 18);
  const sphere = new THREE.SphereGeometry(0.5, 16, 12);

  const ink = makePBR("#1e1a26", 0.45, 0.36);
  const plaster = makePBR("#392a38", 0.05, 0.86);
  const warmConcrete = makePBR("#342b36", 0.08, 0.84);
  const timber = makePBR("#8a5438", 0.12, 0.62);
  const cherry = makePBR("#790c35", 0.2, 0.44);
  const glacier = makePBR("#c6e8fa", 0.16, 0.4);
  const butter = makePBR("#ffdd85", 0.15, 0.42);
  const brass = makePBR("#cb8e5a", 0.74, 0.26);
  const cuttingMat = makePBR("#3d6b64", 0.06, 0.86);
  const skylightGlow = new THREE.MeshBasicMaterial({ color: "#cbeaf9" });
  const spotGlow = new THREE.MeshBasicMaterial({ color: "#ffe1a1" });

  // Studio floor & rug
  const floor = addPart(group, new THREE.PlaneGeometry(24, 26), warmConcrete, [1, 1, 1], [0, -0.43, 1.5], false);
  floor.rotation.x = -Math.PI / 2;
  floor.receiveShadow = true;
  addPart(group, box, cherry, [4.6, 0.03, 3.2], [0, -0.41, 0.9]);

  // Gallery exhibition back wall + flanking walls
  addPart(group, box, plaster, [10.8, 5.2, 0.34], [0, 2.15, -2.15]);
  addPart(group, box, cherry, [5.6, 3.6, 0.12], [0, 1.85, -1.94]);
  addPart(group, box, brass, [5.72, 3.72, 0.05], [0, 1.85, -1.98], false);

  for (const side of [-1, 1]) {
    addPart(group, box, plaster, [0.35, 5.2, 12.0], [side * 5.3, 2.15, 2.0]);
    for (let t = 0; t < 4; t++) {
      addPart(group, box, ink, [0.22, 4.9, 0.22], [side * 5.05, 2.1, -1.0 + t * 2.5]);
    }
  }

  // North skylight rafters & gallery spotlight track
  for (let r = 0; r < 5; r++) {
    const rz = -1.5 + r * 2.0;
    addPart(group, box, ink, [10.8, 0.18, 0.22], [0, 4.65, rz], false);
    if (r % 2 === 1) {
      addPart(group, box, skylightGlow, [7.4, 0.05, 0.85], [0, 4.78, rz], false);
    }
  }
  addPart(group, box, brass, [5.4, 0.06, 0.08], [0, 4.15, -0.45], false);
  for (const sx of [-1.8, 0, 1.8]) {
    const can = addPart(group, cyl, ink, [0.16, 0.25, 0.16], [sx, 4.02, -0.45], false);
    can.rotation.x = -0.52;
    addPart(group, box, spotGlow, [0.12, 0.03, 0.12], [sx, 3.94, -0.52], false);
  }

  // Centerpiece framed AdMack poster canvas (synced directly from the user's poster canvas!)
  const posterBoard = makeBoard(890, 1120);
  const posterMat = new THREE.MeshBasicMaterial({ map: posterBoard.texture, toneMapped: false });
  addPart(group, box, ink, [1.86, 2.34, 0.10], [0.18, 1.98, -1.78]);
  addPart(group, box, brass, [1.92, 2.40, 0.04], [0.18, 1.98, -1.81], false);
  const posterMesh = addPart(group, new THREE.PlaneGeometry(1.72, 2.16), posterMat, [1, 1, 1], [0.18, 1.98, -1.72], false);
  dynamic.add(posterMesh);

  // Moodboard / campaign brief easel boards flanking the centerpiece
  const moodBoard = makeBoard(512, 640);
  const moodMat = new THREE.MeshBasicMaterial({ map: moodBoard.texture, toneMapped: false });
  const leftBoard = new THREE.Group();
  leftBoard.position.set(-2.05, 1.75, -1.35);
  leftBoard.rotation.y = 0.28;
  group.add(leftBoard);
  addPart(leftBoard, box, timber, [1.34, 1.72, 0.08], [0, 0, 0]);
  addPart(leftBoard, box, brass, [1.38, 1.76, 0.03], [0, 0, -0.03], false);
  const moodMesh = addPart(leftBoard, new THREE.PlaneGeometry(1.20, 1.54), moodMat, [1, 1, 1], [0, 0, 0.05], false);
  dynamic.add(moodMesh);

  // Right typography wall swatches & rolled print rack
  const rightFrame = new THREE.Group();
  rightFrame.position.set(2.35, 1.85, -1.35);
  rightFrame.rotation.y = -0.26;
  group.add(rightFrame);
  addPart(rightFrame, box, ink, [1.26, 1.58, 0.08], [0, 0, 0]);
  addPart(rightFrame, box, glacier, [0.46, 0.56, 0.03], [-0.28, 0.34, 0.05], false);
  addPart(rightFrame, box, butter, [0.46, 0.56, 0.03], [0.28, 0.34, 0.05], false);
  addPart(rightFrame, box, cherry, [1.02, 0.56, 0.03], [0, -0.34, 0.05], false);

  // Morphing 3D Composition Sculpture on gallery plinth (Orbit / Signal / Stack)
  const plinthX = -1.35;
  const plinthZ = 0.35;
  addPart(group, cyl, ink, [0.92, 0.88, 0.92], [plinthX, 0.02, plinthZ]);
  addPart(group, box, brass, [0.98, 0.05, 0.98], [plinthX, 0.48, plinthZ]);

  const orbitGroup = new THREE.Group();
  orbitGroup.position.set(plinthX, 1.18, plinthZ);
  addPart(orbitGroup, sphere, spotGlow, [0.34, 0.34, 0.34], [0, 0, 0], false);
  for (let i = 0; i < 3; i++) {
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.42 + i * 0.08, 0.016, 6, 36), i % 2 ? cherry : brass);
    ring.rotation.set(0.55 + i * 0.45, i * 0.6, 0.25);
    orbitGroup.add(ring);
  }
  dynamic.add(orbitGroup);
  group.add(orbitGroup);

  const signalGroup = new THREE.Group();
  signalGroup.position.set(plinthX, 0.54, plinthZ);
  const heights = [0.28, 0.52, 0.92, 0.45, 0.84, 0.60, 0.32];
  heights.forEach((h, idx) => {
    addPart(signalGroup, box, [cherry, glacier, butter][idx % 3], [0.09, h, 0.14], [(idx - 3) * 0.125, h / 2, 0]);
  });
  dynamic.add(signalGroup);
  group.add(signalGroup);

  const stackGroup = new THREE.Group();
  stackGroup.position.set(plinthX, 0.58, plinthZ);
  for (let s = 0; s < 5; s++) {
    const slab = addPart(stackGroup, box, [cherry, glacier, butter, ink, cherry][s], [0.68, 0.08, 0.42], [0, s * 0.14, 0]);
    slab.rotation.set(-0.18, (s - 2) * 0.18, 0.24);
  }
  dynamic.add(stackGroup);
  group.add(stackGroup);

  // Foreground designer workstation
  const bench = new THREE.Group();
  bench.position.set(2.05, -0.4, 0.85);
  bench.rotation.y = -0.35;
  group.add(bench);
  addPart(bench, box, timber, [2.25, 0.10, 1.05], [0, 0.94, 0]);
  for (const lx of [-0.95, 0.95]) {
    addPart(bench, box, ink, [0.10, 0.92, 0.85], [lx, 0.46, 0]);
  }
  addPart(bench, box, cuttingMat, [1.05, 0.02, 0.64], [-0.25, 1.00, 0.05]);
  for (const [sx, mat] of [[0.52, cherry], [0.64, glacier], [0.76, butter]] as const) {
    const card = addPart(bench, box, mat, [0.16, 0.02, 0.28], [sx, 1.01, 0.15]);
    card.rotation.y = sx * 0.4;
  }
  // Brass studio lamp
  addPart(bench, box, ink, [0.22, 0.05, 0.22], [0.72, 1.01, -0.25]);
  addPart(bench, box, brass, [0.04, 0.48, 0.04], [0.72, 1.25, -0.25]);
  addPart(bench, box, brass, [0.24, 0.12, 0.18], [0.58, 1.48, -0.18]).rotation.z = 0.38;

  const studioLight = new THREE.PointLight("#e4f4ff", 5.2, 14, 1.7);
  studioLight.position.set(-0.4, 3.6, 1.8);
  dynamic.add(studioLight);
  group.add(studioLight);

  batchStaticDetails(group, dynamic);
  group.visible = false;

  let lastPosterVersion = -1;
  let lastMoodSig = "";

  function update(data: CreativeTelemetry) {
    const version = data.version ?? 0;
    if (data.canvas && version !== lastPosterVersion) {
      lastPosterVersion = version;
      posterBoard.ctx.clearRect(0, 0, posterBoard.canvas.width, posterBoard.canvas.height);
      posterBoard.ctx.drawImage(data.canvas, 0, 0, posterBoard.canvas.width, posterBoard.canvas.height);
      posterBoard.texture.needsUpdate = true;
    }

    const layout = data.layout ?? "Orbit";
    const palette = data.palette ?? "Glacier / Cherry";
    const audience = data.audience ?? "Students";
    const objective = data.objective ?? "Introduce a new product";
    const headline = data.headline ?? "Carry a little weather.";
    const slogan = data.slogan ?? "Take shade with you.";
    const moodSig = `${layout}|${palette}|${audience}|${objective}|${headline}|${slogan}`;

    if (moodSig !== lastMoodSig) {
      lastMoodSig = moodSig;
      const { ctx, canvas, texture } = moodBoard;
      ctx.fillStyle = "#f6f8fc";
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.strokeStyle = "#790c35";
      ctx.lineWidth = 6;
      ctx.strokeRect(18, 18, canvas.width - 36, canvas.height - 36);

      ctx.fillStyle = "#790c35";
      ctx.font = "600 20px monospace";
      ctx.fillText("MOODBOARD / BRIEF", 42, 66);

      // Swatch blocks
      const swatchColors =
        palette === "Cherry / Butter"
          ? ["#790c35", "#ffdd85", "#c6e8fa"]
          : palette === "Butter / Ink"
            ? ["#ffdd85", "#191e29", "#c6e8fa"]
            : palette === "Ink / Snow"
              ? ["#191e29", "#f6f8fc", "#ffdd85"]
              : ["#c6e8fa", "#790c35", "#ffdd85"];
      swatchColors.forEach((hex, idx) => {
        ctx.fillStyle = hex;
        ctx.fillRect(42 + idx * 144, 96, 128, 86);
        ctx.strokeStyle = "#191e29";
        ctx.lineWidth = 2;
        ctx.strokeRect(42 + idx * 144, 96, 128, 86);
      });

      ctx.fillStyle = "#191e29";
      ctx.font = "bold 24px monospace";
      ctx.fillText(`LAYOUT: ${layout.toUpperCase()}`, 42, 236);
      ctx.fillText(`AUDIENCE: ${audience.toUpperCase()}`, 42, 274);

      ctx.fillStyle = "#790c35";
      ctx.font = "bold 36px Georgia, serif";
      wrapText(ctx, headline, canvas.width - 84).slice(0, 3).forEach((line, i) => {
        ctx.fillText(line, 42, 352 + i * 44);
      });

      ctx.fillStyle = "#191e29";
      ctx.font = "24px Arial, sans-serif";
      wrapText(ctx, slogan, canvas.width - 84).slice(0, 2).forEach((line, i) => {
        ctx.fillText(line, 42, 514 + i * 32);
      });
      texture.needsUpdate = true;
    }

    orbitGroup.visible = layout === "Orbit";
    signalGroup.visible = layout === "Signal";
    stackGroup.visible = layout === "Stack";

    if (!data.reduced && orbitGroup.visible) {
      orbitGroup.rotation.y = (data.now ?? 0) * 0.55;
    }
  }

  return { group, update };
}
