"use client";

import { useState } from "react";

type Step = { title: string; detail: string; label: string };

export function Explainer({ steps, label }: { steps: readonly Step[]; label: string }) {
  const [selected, select] = useState(0);
  const step = steps[selected];

  return <div className="explainer" aria-label={label} role="group">
    <ol className="explainer-steps">
      {steps.map((item, index) => <li key={item.title}>
        <button type="button" aria-pressed={selected === index} onClick={() => select(index)}>
          <span aria-hidden>{String(index + 1).padStart(2, "0")}</span>{item.title}
        </button>
      </li>)}
    </ol>
    <div className="explainer-stage">
      <svg className="explainer-track" viewBox="0 0 640 100" aria-hidden="true">
        <path d="M30 62H610" fill="none" stroke="currentColor" opacity=".43" />
        <path d="M30 62H610" fill="none" stroke="currentColor" pathLength="1" className="explainer-progress"
          strokeDasharray={(selected / (steps.length - 1)).toString() + " 1"} />
        {steps.map(({ title }, index) => {
          const x = 30 + index * 580 / (steps.length - 1);
          return <g key={title} data-reached={index <= selected || undefined}>
            <path d={"M" + x + " 44v-9m0 54v-9"} fill="none" stroke="currentColor" />
            <circle cx={x} cy="62" r={index === selected ? 12 : 6} />
            {index === selected && <circle cx={x} cy="62" r="20" className="explainer-signal" />}
          </g>;
        })}
      </svg>
      <div className="explainer-live" aria-live="polite" aria-atomic="true">
        <div key={step.title} className="explainer-answer">
          <p className="explainer-label">{step.label}</p><p>{step.detail}</p>
        </div>
      </div>
    </div>
    <noscript><ol className="explainer-static">{steps.map(({ title, detail }) => <li key={title}><strong>{title}</strong> {detail}</li>)}</ol></noscript>
  </div>;
}
