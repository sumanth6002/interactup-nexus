import Image from "next/image";
import { Ribbon } from "./primitives";

const scenes = [
  { words: ["MAKE", "IT", "HEARD."], label: "EXPRESSION" },
  { words: ["TAKE", "THE", "LEAD."], label: "PEER PRACTICE" },
  { words: ["GO", "INTO", "THE FIELD."], label: "FIELDWORK" },
];

export function DocumentaryPrint() {
  return <div className="doc-art" data-reel-step="0" aria-hidden="true">
    <div className="reel-window">
      {scenes.map(({ words, label }, index) => <div className="doc-stage reel-frame" data-reel-frame={index} key={label}>
        <div className="reel-title">
          <span>{words[0]}</span><span>{words[1]}</span><span>{words[2]}</span>
        </div>
        <div className="reel-illustration">
          <Image src="/media/documentary-triptych.webp" width={1296} height={648} alt="" draggable={false} />
        </div>
      </div>)}
    </div>
    <div className="reel-ribbon"><Ribbon fine trace /></div>
    <div className="doc-captions">{scenes.map(({ label }) => <span key={label}>{label}</span>)}</div>
  </div>;
}
