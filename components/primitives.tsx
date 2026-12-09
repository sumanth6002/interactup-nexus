import { ArrowDownRight, ArrowRight, ArrowUpRight } from "lucide-react";
import { cloneElement, useId, type ReactElement, type ReactNode } from "react";
import { ribbonPath } from "../lib/ribbon";

export function Action({ href, children, kind = "primary", external = false }: {
  href: string; children: ReactNode; kind?: "primary" | "outline" | "text" | "butter"; external?: boolean;
}) {
  const Icon = external ? ArrowUpRight : ArrowRight;
  const content = <>{children}<Icon size={17} aria-hidden="true" /></>;
  const className = "action action--" + kind;
  return <a className={className} href={href}>{content}</a>;
}

export function SectionMark({ children }: { children: ReactNode }) {
  return <div className="section-mark"><ArrowDownRight size={15} aria-hidden="true" />{children}</div>;
}

const ribbon = ribbonPath();

export function Ribbon({ fine = false, trace = false }: { fine?: boolean; trace?: boolean }) {
  return <svg className="ribbon" viewBox="0 0 400 76" preserveAspectRatio="none" aria-hidden="true">
    <path vectorEffect="non-scaling-stroke" strokeWidth={fine ? 1 : 1.65} d={ribbon} opacity={trace ? .38 : 1} />
    {trace && <path d={ribbon} pathLength="1" vectorEffect="non-scaling-stroke" strokeWidth="2"
      className="ribbon-trace" strokeDasharray="1" />}
  </svg>;
}

export function PageHeader({ label, title, copy, children, tone = "glacier" }: {
  label: string; title: string; copy: string; children?: ReactNode; tone?: string;
}) {
  return <header className={"page-hero tone-" + tone}>
    <div className="wrap page-hero-inner">
      <div><SectionMark>{label}</SectionMark><h1>{title}</h1><p>{copy}</p>{children}</div>
      <Ribbon />
    </div>
  </header>;
}

export function Field({ label, children }: { label: string; children: ReactElement<{ id?: string }> }) {
  const generated = useId();
  const id = children.props.id ?? generated;
  return <div className="field"><label htmlFor={id}>{label}</label>{cloneElement(children, { id })}</div>;
}

export function Note({ children }: { children: ReactNode }) {
  return <p className="note">{children}</p>;
}

export function Stat({ label, value }: { label: string; value: ReactNode }) {
  return <div className="stat"><span>{label}</span><strong>{value}</strong></div>;
}
