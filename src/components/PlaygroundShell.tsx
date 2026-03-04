import type { ReactNode } from "react";

type PlaygroundShellProps = {
  title: string;
  subhead: string;
  body: string;
  stage: ReactNode;
  controls: ReactNode;
  reducedMotion?: boolean;
};

export default function PlaygroundShell({
  title,
  subhead,
  body,
  stage,
  controls,
  reducedMotion = false,
}: PlaygroundShellProps) {
  return (
    <div className="page">
      <section className="hero">
        <div>
          <p className="eyebrow">Type in Motion Playground</p>
          <h1>{title}</h1>
          <p className="subhead">{subhead}</p>
          <p className="body">{body}</p>
        </div>
        {reducedMotion && (
          <div className="reduced-motion">
            Motion is disabled because your system prefers reduced motion.
          </div>
        )}
      </section>

      <section className="playground-grid">
        <div className="playground-stage">{stage}</div>
        <aside className="playground-controls">{controls}</aside>
      </section>
    </div>
  );
}
