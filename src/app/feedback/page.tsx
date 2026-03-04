"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import ControlRow from "@/components/ControlRow";
import PlaygroundShell from "@/components/PlaygroundShell";
import { fontOptions } from "@/lib/fontOptions";
import usePrefersReducedMotion from "@/lib/usePrefersReducedMotion";

type Status = "idle" | "loading" | "resolving" | "success" | "error";

type AxisPack = {
  wght: number;
  wdth: number;
  opsz: number;
  tracking: number;
  blur: number;
  jitter: number;
};

const intensityPresets = [
  { label: "Subtle", value: 0.8 },
  { label: "Balanced", value: 1 },
  { label: "Bold", value: 1.35 },
];

export default function FeedbackPage() {
  const reducedMotion = usePrefersReducedMotion();
  const displayRef = useRef<HTMLDivElement>(null);
  const jitterTween = useRef<gsap.core.Tween | null>(null);
  const timers = useRef<number[]>([]);

  const [status, setStatus] = useState<Status>("idle");
  const [forcedResult, setForcedResult] = useState<"auto" | "success" | "error">("auto");
  const [showSpinner, setShowSpinner] = useState(false);
  const [intensity, setIntensity] = useState(1);
  const [fontId, setFontId] = useState(fontOptions[0].id);

  const axisPack = useMemo<Record<Status, AxisPack>>(
    () => ({
      idle: { wght: 520, wdth: 100, opsz: 52, tracking: 0.02, blur: 0, jitter: 0 },
      loading: { wght: 320, wdth: 112, opsz: 38, tracking: 0.08, blur: 1.4, jitter: 2 },
      resolving: { wght: 600, wdth: 95, opsz: 60, tracking: -0.01, blur: 0.6, jitter: 1 },
      success: { wght: 820, wdth: 118, opsz: 72, tracking: 0.01, blur: 0, jitter: 0 },
      error: { wght: 900, wdth: 90, opsz: 72, tracking: 0.04, blur: 0.8, jitter: 1.2 },
    }),
    []
  );

  useEffect(() => {
    return () => {
      timers.current.forEach((timer) => window.clearTimeout(timer));
    };
  }, []);

  useEffect(() => {
    const stored = window.localStorage.getItem("tim-font");
    const match = fontOptions.find((font) => font.id === stored);
    if (match) setFontId(match.id);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("tim-font", fontId);
  }, [fontId]);

  useEffect(() => {
    const node = displayRef.current;
    if (!node) return;

    const base = axisPack[status];
    const scaled = {
      wght: 560 + (base.wght - 560) * intensity,
      wdth: 100 + (base.wdth - 100) * intensity,
      opsz: 52 + (base.opsz - 52) * intensity,
      tracking: base.tracking * intensity,
      blur: base.blur * intensity,
      jitter: base.jitter * intensity,
    };

    if (jitterTween.current) {
      jitterTween.current.kill();
      jitterTween.current = null;
    }

    if (reducedMotion) {
      node.style.setProperty("--wght", scaled.wght.toFixed(2));
      node.style.setProperty("--wdth", scaled.wdth.toFixed(2));
      node.style.setProperty("--opsz", scaled.opsz.toFixed(2));
      node.style.setProperty("--tracking", `${scaled.tracking}em`);
      node.style.setProperty("--blur", `${scaled.blur}px`);
      node.style.setProperty("--jitter-x", "0px");
      node.style.setProperty("--jitter-y", "0px");
      return;
    }

    gsap.to(node, {
      duration: 0.6,
      ease: "power2.out",
      "--wght": scaled.wght,
      "--wdth": scaled.wdth,
      "--opsz": scaled.opsz,
      "--tracking": `${scaled.tracking}em`,
      "--blur": `${scaled.blur}px`,
    });

    if (scaled.jitter > 0) {
      jitterTween.current = gsap.to(node, {
        duration: 0.2,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
        "--jitter-x": `${scaled.jitter}px`,
        "--jitter-y": `${scaled.jitter * -0.6}px`,
      });
    } else {
      gsap.to(node, {
        duration: 0.2,
        "--jitter-x": "0px",
        "--jitter-y": "0px",
      });
    }
  }, [axisPack, intensity, reducedMotion, status]);

  const runDemo = () => {
    timers.current.forEach((timer) => window.clearTimeout(timer));
    timers.current = [];

    setStatus("loading");

    timers.current.push(
      window.setTimeout(() => setStatus("resolving"), 1100),
      window.setTimeout(() => {
        if (forcedResult === "success") {
          setStatus("success");
        } else if (forcedResult === "error") {
          setStatus("error");
        } else {
          setStatus(Math.random() > 0.35 ? "success" : "error");
        }
      }, 2300)
    );
  };

  const statusLabel = status === "idle" ? "Idle" : status.charAt(0).toUpperCase() + status.slice(1);
  const currentFont = fontOptions.find((font) => font.id === fontId) ?? fontOptions[0];

  return (
    <PlaygroundShell
      title="Feedback states"
      subhead="Trade spinners for expressive typographic transitions."
      body="This demo simulates async states and maps them to axis changes, blur, and micro jitter. Toggle a conventional spinner to compare the two." 
      reducedMotion={reducedMotion}
      stage={
        <div className="feedback-display playground-font" data-font={fontId} ref={displayRef}>
          <div className="status-pill">State: {statusLabel}</div>
          <div className="status-text">Preparing a calmer loading state</div>
          {showSpinner && status !== "idle" && (
            <div className="status-pill">
              <span className="spinner" /> Conventional spinner
            </div>
          )}
          <p className="stage-note">
            Observe how weight, width, and optical size convey momentum while staying legible.
          </p>
        </div>
      }
      controls={
        <>
          <ControlRow label="Run demo" hint="Idle → Loading → Resolving → Result">
            <div className="button-row">
              <button type="button" className="primary" onClick={runDemo}>
                Run
              </button>
              <button type="button" className="secondary" onClick={() => setStatus("idle")}>Reset</button>
            </div>
          </ControlRow>
          <ControlRow label="Force result" hint="Override final status">
            <div className="toggle-group">
              {(["auto", "success", "error"] as const).map((value) => (
                <button
                  key={value}
                  type="button"
                  className={forcedResult === value ? "active" : ""}
                  onClick={() => setForcedResult(value)}
                >
                  {value}
                </button>
              ))}
            </div>
          </ControlRow>
          <ControlRow label="Show conventional spinner">
            <div className="toggle-group">
              <button
                type="button"
                className={showSpinner ? "active" : ""}
                onClick={() => setShowSpinner(true)}
              >
                On
              </button>
              <button
                type="button"
                className={!showSpinner ? "active" : ""}
                onClick={() => setShowSpinner(false)}
              >
                Off
              </button>
            </div>
          </ControlRow>
          <ControlRow label="Intensity presets" hint="Scale typographic contrast">
            <div className="button-row">
              {intensityPresets.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  className={intensity === preset.value ? "active" : ""}
                  onClick={() => setIntensity(preset.value)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </ControlRow>
          <ControlRow label="Font selector" hint={currentFont.reason}>
            <select value={fontId} onChange={(event) => setFontId(event.target.value as typeof fontId)}>
              {fontOptions.map((font) => (
                <option key={font.id} value={font.id}>
                  {font.label}
                </option>
              ))}
            </select>
          </ControlRow>
        </>
      }
    />
  );
}
