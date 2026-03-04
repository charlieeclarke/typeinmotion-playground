"use client";

import { useEffect, useRef, useState } from "react";
import ControlRow from "@/components/ControlRow";
import PlaygroundShell from "@/components/PlaygroundShell";
import { fontOptions } from "@/lib/fontOptions";
import usePrefersReducedMotion from "@/lib/usePrefersReducedMotion";
import splitTextToSpans from "@/lib/splitTextToSpans";

const intensityPresets = [
  { label: "Subtle", value: 0.7 },
  { label: "Balanced", value: 1 },
  { label: "Bold", value: 1.4 },
];

type CharState = {
  el: HTMLSpanElement;
  ox: number;
  oy: number;
  x: number;
  y: number;
  vx: number;
  vy: number;
};

export default function PhysicsPage() {
  const reducedMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const charStates = useRef<CharState[]>([]);
  const spansRef = useRef<HTMLSpanElement[]>([]);
  const recomputeRef = useRef<(() => void) | null>(null);
  const rafRef = useRef<number | null>(null);
  const pointer = useRef({ x: 0, y: 0, active: false });

  const [attract, setAttract] = useState(true);
  const [mass, setMass] = useState(6);
  const [spring, setSpring] = useState(0.06);
  const [damping, setDamping] = useState(0.86);
  const [freeze, setFreeze] = useState(false);
  const [intensity, setIntensity] = useState(1);
  const [fontId, setFontId] = useState(fontOptions[0].id);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const text = "Type is a soft-body instrument.";
    container.innerHTML = "";
    const spans = splitTextToSpans(text);
    spansRef.current = spans;
    spans.forEach((span) => container.appendChild(span));

    const computeOrigins = () => {
      const bounds = container.getBoundingClientRect();
      charStates.current = spansRef.current.map((span) => {
        const rect = span.getBoundingClientRect();
        const ox = rect.left - bounds.left + rect.width / 2;
        const oy = rect.top - bounds.top + rect.height / 2;
        return { el: span, ox, oy, x: 0, y: 0, vx: 0, vy: 0 };
      });
    };

    computeOrigins();
    recomputeRef.current = computeOrigins;
    window.addEventListener("resize", computeOrigins);

    return () => {
      window.removeEventListener("resize", computeOrigins);
    };
  }, []);

  useEffect(() => {
    const recompute = recomputeRef.current;
    if (!recompute) return;
    const frame = requestAnimationFrame(() => {
      requestAnimationFrame(recompute);
    });
    return () => cancelAnimationFrame(frame);
  }, [fontId]);

  useEffect(() => {
    const stored = window.localStorage.getItem("tim-font");
    const match = fontOptions.find((font) => font.id === stored);
    if (match) setFontId(match.id);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("tim-font", fontId);
  }, [fontId]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container || reducedMotion) return;

    const radiusBase = 140;

    const tick = () => {
      if (!freeze) {
        charStates.current.forEach((state) => {
          const radius = radiusBase * intensity;
          let ax = 0;
          let ay = 0;

          if (pointer.current.active) {
            const dx = pointer.current.x - state.ox;
            const dy = pointer.current.y - state.oy;
            const dist = Math.max(Math.sqrt(dx * dx + dy * dy), 1);
            const falloff = Math.max(0, 1 - dist / radius);
            const force = (attract ? 1 : -1) * falloff * intensity * 90;
            ax += (dx / dist) * force;
            ay += (dy / dist) * force;
          }

          ax += -spring * state.x * 100;
          ay += -spring * state.y * 100;

          state.vx = (state.vx + ax / mass) * damping;
          state.vy = (state.vy + ay / mass) * damping;
          state.x += state.vx;
          state.y += state.vy;

          state.el.style.transform = `translate3d(${state.x.toFixed(2)}px, ${state.y.toFixed(2)}px, 0)`;
        });
      }

      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);

    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [attract, damping, freeze, intensity, mass, spring, reducedMotion]);

  useEffect(() => {
    if (!reducedMotion) return;
    charStates.current.forEach((state) => {
      state.el.style.transform = "translate3d(0, 0, 0)";
    });
  }, [reducedMotion]);

  const currentFont = fontOptions.find((font) => font.id === fontId) ?? fontOptions[0];

  return (
    <PlaygroundShell
      title="Physics-driven lettering"
      subhead="Each character becomes a tiny particle with spring tension and inertia."
      body="Move the cursor across the headline to attract or repel letters. Tune mass, spring, and damping for a softer or tighter response."
      reducedMotion={reducedMotion}
      stage={
        <div
          className="char-stage playground-font"
          data-font={fontId}
          ref={containerRef}
          onPointerMove={(event) => {
            const bounds = event.currentTarget.getBoundingClientRect();
            pointer.current.x = event.clientX - bounds.left;
            pointer.current.y = event.clientY - bounds.top;
            pointer.current.active = true;
          }}
          onPointerLeave={() => {
            pointer.current.active = false;
          }}
        />
      }
      controls={
        <>
          <ControlRow label="Mode" hint="Choose attraction or repulsion">
            <div className="toggle-group">
              <button
                type="button"
                className={attract ? "active" : ""}
                onClick={() => setAttract(true)}
              >
                Attract
              </button>
              <button
                type="button"
                className={!attract ? "active" : ""}
                onClick={() => setAttract(false)}
              >
                Repel
              </button>
            </div>
          </ControlRow>
          <ControlRow label="Mass" value={mass.toFixed(1)} hint="Heavier moves slower">
            <input
              type="range"
              min={2}
              max={12}
              step={0.2}
              value={mass}
              onChange={(event) => setMass(Number(event.target.value))}
            />
          </ControlRow>
          <ControlRow
            label="Spring"
            value={spring.toFixed(2)}
            hint="Return tension to origin"
          >
            <input
              type="range"
              min={0.02}
              max={0.14}
              step={0.01}
              value={spring}
              onChange={(event) => setSpring(Number(event.target.value))}
            />
          </ControlRow>
          <ControlRow
            label="Damping"
            value={damping.toFixed(2)}
            hint="Higher is smoother"
          >
            <input
              type="range"
              min={0.7}
              max={0.95}
              step={0.01}
              value={damping}
              onChange={(event) => setDamping(Number(event.target.value))}
            />
          </ControlRow>
          <ControlRow label="Freeze" hint="Pause physics updates">
            <div className="toggle-group">
              <button
                type="button"
                className={freeze ? "active" : ""}
                onClick={() => setFreeze(true)}
              >
                Frozen
              </button>
              <button
                type="button"
                className={!freeze ? "active" : ""}
                onClick={() => setFreeze(false)}
              >
                Live
              </button>
            </div>
          </ControlRow>
          <ControlRow label="Intensity presets" hint="Scale field strength">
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
