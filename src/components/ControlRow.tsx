import type { ReactNode } from "react";

type ControlRowProps = {
  label: string;
  value?: string;
  hint?: string;
  children: ReactNode;
};

export default function ControlRow({ label, value, hint, children }: ControlRowProps) {
  return (
    <div className="control-row">
      <div className="control-meta">
        <div>
          <p className="control-label">{label}</p>
          {hint && <p className="control-hint">{hint}</p>}
        </div>
        {value && <span className="control-value">{value}</span>}
      </div>
      <div className="control-input">{children}</div>
    </div>
  );
}
