"use client";

import { useEffect, useRef, useState } from "react";
import ControlRow from "@/components/ControlRow";
import PlaygroundShell from "@/components/PlaygroundShell";
import { fontOptions } from "@/lib/fontOptions";
import mapRange from "@/lib/mapRange";
import usePrefersReducedMotion from "@/lib/usePrefersReducedMotion";

type Readout = {
  phase: number;
  wght: number;
  wdth: number;
  opsz: number;
  tracking: number;
};

export default function BreathingPage() {
  const reducedMotion = usePrefersReducedMotion();
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const lastReadoutRef = useRef(0);

  const [breathOn, setBreathOn] = useState(true);
  const [driftOn, setDriftOn] = useState(true);
  const [breathRate, setBreathRate] = useState(7);
  const [driftAmount, setDriftAmount] = useState(14);
  const [intensity, setIntensity] = useState(1);
  const [fontId, setFontId] = useState(fontOptions[0].id);
  const [readout, setReadout] = useState<Readout>({
    phase: 0.5,
    wght: 440,
    wdth: 101,
    opsz: 51,
    tracking: 0.03,
  });

  useEffect(() => {
    const stored = window.localStorage.getItem("tim-font");
    const match = fontOptions.find((font) => font.id === stored);
    if (match) setFontId(match.id);
  }, []);

  useEffect(() => {
    window.localStorage.setItem("tim-font", fontId);
  }, [fontId]);

  useEffect(() => {
    const headline = headlineRef.current;
    if (!headline) return;

    if (reducedMotion) {
      headline.style.setProperty("--wght", "440");
      headline.style.setProperty("--wdth", "101");
      headline.style.setProperty("--opsz", "51");
      headline.style.setProperty("--tracking", "0.03em");
      headline.style.setProperty("--blur", "0px");
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const tick = (now: number) => {
      const elapsed = (now - start) / 1000;
      const cycle = Math.max(3, breathRate);
      const phase = breathOn
        ? Math.sin((elapsed / cycle) * Math.PI * 2) * 0.5 + 0.5
        : 0.5;

      const cycles = Math.floor(elapsed / cycle);
      const drift = driftOn ? Math.min(cycles * driftAmount, 120) : 0;

      const wghtRaw = mapRange(phase, 0, 1, 360, 520);
      const wght = 440 + (wghtRaw - 440) * intensity + drift;
      const wdthRaw = mapRange(phase, 0, 1, 96, 106);
      const wdth = 101 + (wdthRaw - 101) * intensity;
      const opszRaw = mapRange(phase, 0, 1, 42, 60);
      const opsz = 51 + (opszRaw - 51) * intensity;
      const trackingRaw = mapRange(phase, 0, 1, 0.01, 0.05);
      const tracking = 0.03 + (trackingRaw - 0.03) * intensity;
      const blur = mapRange(phase, 0, 1, 0, 0.4) * intensity;

      headline.style.setProperty("--wght", wght.toFixed(2));
      headline.style.setProperty("--wdth", wdth.toFixed(2));
      headline.style.setProperty("--opsz", opsz.toFixed(2));
      headline.style.setProperty("--tracking", `${tracking.toFixed(3)}em`);
      headline.style.setProperty("--blur", `${blur.toFixed(2)}px`);

      if (now - lastReadoutRef.current > 140) {
        lastReadoutRef.current = now;
        setReadout({
          phase: Number(phase.toFixed(2)),
          wght: Number(wght.toFixed(1)),
          wdth: Number(wdth.toFixed(1)),
          opsz: Number(opsz.toFixed(1)),
          tracking: Number(tracking.toFixed(3)),
        });
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [breathOn, breathRate, driftAmount, driftOn, intensity, reducedMotion]);

  const currentFont = fontOptions.find((font) => font.id === fontId) ?? fontOptions[0];

  return (
    <PlaygroundShell
      title="Breathing type"
      subhead="A slow inhale–exhale cycle shifts the axes while the weight drifts slightly heavier each breath."
      body="This ambient study uses time as the driver. The headline gently expands and contracts, with a soft weight drift to suggest a body settling into rhythm."
      reducedMotion={reducedMotion}
      stage={
        <div className="breathing-stage playground-font" data-font={fontId}>
          <h2 className="breathing-headline" ref={headlineRef}>
            Breath gives the letters a pulse.
          </h2>
          <p className="stage-note">
            Watch the weight accumulate subtly over successive cycles.
          </p>
        </div>
      }
      controls={
        <>
          <div className="control-row">
            <div className="status-pill">Live axes</div>
            <div className="axis-grid">
              <span>Phase {readout.phase}</span>
              <span>Wght {readout.wght}</span>
              <span>Wdth {readout.wdth}</span>
              <span>Opsz {readout.opsz}</span>
              <span>Track {readout.tracking}em</span>
            </div>
          </div>
          <ControlRow label="Breath cycle" value={`${breathRate.toFixed(1)}s`} hint="Longer is calmer">
            <input
              type="range"
              min={4}
              max={12}
              step={0.5}
              value={breathRate}
              onChange={(event) => setBreathRate(Number(event.target.value))}
            />
          </ControlRow>
          <ControlRow label="Breath motion" hint="Toggle inhale/exhale loop">
            <div className="toggle-group">
              <button
                type="button"
                className={breathOn ? "active" : ""}
                onClick={() => setBreathOn(true)}
              >
                On
              </button>
              <button
                type="button"
                className={!breathOn ? "active" : ""}
                onClick={() => setBreathOn(false)}
              >
                Off
              </button>
            </div>
          </ControlRow>
          <ControlRow
            label="Drift per cycle"
            value={`${driftAmount.toFixed(0)} wght`}
            hint="Adds slight weight each breath"
          >
            <input
              type="range"
              min={0}
              max={40}
              step={1}
              value={driftAmount}
              onChange={(event) => setDriftAmount(Number(event.target.value))}
            />
          </ControlRow>
          <ControlRow label="Drift toggle" hint="Let each breath land heavier">
            <div className="toggle-group">
              <button
                type="button"
                className={driftOn ? "active" : ""}
                onClick={() => setDriftOn(true)}
              >
                On
              </button>
              <button
                type="button"
                className={!driftOn ? "active" : ""}
                onClick={() => setDriftOn(false)}
              >
                Off
              </button>
            </div>
          </ControlRow>
          <ControlRow label="Intensity" value={intensity.toFixed(2)} hint="Scale axis motion">
            <input
              type="range"
              min={0.6}
              max={1.4}
              step={0.05}
              value={intensity}
              onChange={(event) => setIntensity(Number(event.target.value))}
            />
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
