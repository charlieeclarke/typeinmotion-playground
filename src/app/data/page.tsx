"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { gsap } from "gsap";
import ControlRow from "@/components/ControlRow";
import PlaygroundShell from "@/components/PlaygroundShell";
import { fontOptions } from "@/lib/fontOptions";
import mapRange from "@/lib/mapRange";
import usePrefersReducedMotion from "@/lib/usePrefersReducedMotion";

const intensityPresets = [
  { label: "Subtle", value: 0.7 },
  { label: "Balanced", value: 1 },
  { label: "Bold", value: 1.35 },
];

export default function DataPage() {
  const reducedMotion = usePrefersReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);

  const [scrollEnabled, setScrollEnabled] = useState(true);
  const [viewportEnabled, setViewportEnabled] = useState(true);
  const [timeEnabled, setTimeEnabled] = useState(false);
  const [invertOpsz, setInvertOpsz] = useState(false);
  const [intensity, setIntensity] = useState(1);
  const [fontId, setFontId] = useState(fontOptions[0].id);
  const [scrollPct, setScrollPct] = useState(0.5);
  const [viewportWidth, setViewportWidth] = useState(1024);

  useEffect(() => {
    const updateViewport = () => setViewportWidth(window.innerWidth);
    updateViewport();
    window.addEventListener("resize", updateViewport);
    return () => window.removeEventListener("resize", updateViewport);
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
    const node = scrollRef.current;
    if (!node) return;

    const handleScroll = () => {
      const max = node.scrollHeight - node.clientHeight;
      const pct = max > 0 ? node.scrollTop / max : 0;
      setScrollPct(pct);
    };

    handleScroll();
    node.addEventListener("scroll", handleScroll);
    return () => node.removeEventListener("scroll", handleScroll);
  }, []);

  const axes = useMemo(() => {
    const scrollDriver = scrollEnabled ? scrollPct : 0.5;
    const viewportDriver = viewportEnabled
      ? mapRange(viewportWidth, 360, 1400, 0, 1)
      : 0.5;

    const timeFactor = timeEnabled
      ? 1 + 0.12 * Math.sin(((new Date().getHours() - 6) / 24) * Math.PI * 2)
      : 1;

    const wghtRaw = mapRange(scrollDriver, 0, 1, 220, 900);
    const wght = 560 + (wghtRaw - 560) * intensity * timeFactor;

    const wdthRaw = mapRange(viewportDriver, 0, 1, 85, 120);
    const wdth = 102 + (wdthRaw - 102) * intensity;

    const opszStart = invertOpsz ? 96 : 18;
    const opszEnd = invertOpsz ? 18 : 96;
    const opszRaw = mapRange(scrollDriver, 0, 1, opszStart, opszEnd);
    const opsz = 56 + (opszRaw - 56) * intensity * timeFactor;

    const trackingRaw = mapRange(scrollDriver, 0, 1, -0.02, 0.08);
    const tracking = 0.02 + (trackingRaw - 0.02) * intensity;

    return {
      wght: Number(wght.toFixed(2)),
      wdth: Number(wdth.toFixed(2)),
      opsz: Number(opsz.toFixed(2)),
      tracking: Number(tracking.toFixed(3)),
    };
  }, [scrollEnabled, scrollPct, viewportEnabled, viewportWidth, timeEnabled, invertOpsz, intensity]);

  const currentFont = fontOptions.find((font) => font.id === fontId) ?? fontOptions[0];

  useEffect(() => {
    const headline = headlineRef.current;
    if (!headline) return;

    if (reducedMotion) {
      headline.style.setProperty("--wght", axes.wght.toString());
      headline.style.setProperty("--wdth", axes.wdth.toString());
      headline.style.setProperty("--opsz", axes.opsz.toString());
      headline.style.setProperty("--tracking", `${axes.tracking}em`);
      return;
    }

    gsap.to(headline, {
      duration: 0.5,
      ease: "power2.out",
      "--wght": axes.wght,
      "--wdth": axes.wdth,
      "--opsz": axes.opsz,
      "--tracking": `${axes.tracking}em`,
    });
  }, [axes, reducedMotion]);

  return (
    <PlaygroundShell
      title="Data-driven headline"
      subhead="Let scroll, viewport width, and time-of-day harmonize variable type axes."
      body="A sticky headline translates human context into typography. Toggle each driver to isolate the signal, invert optical size, or raise the intensity for bigger axis moves."
      reducedMotion={reducedMotion}
      stage={
        <div className="scroll-card playground-font" data-font={fontId} ref={scrollRef}>
          <div className="scroll-content">
            <h2 className="sticky-headline data-headline" ref={headlineRef}>
              Motion that reads the room.
            </h2>
            <p className="stage-note">
              Scroll inside this card to drive weight, optical size, and tracking.
              Resize the viewport to stretch width.
            </p>
          </div>
        </div>
      }
      controls={
        <>
          <div className="control-row">
            <div className="status-pill">Live axes</div>
            <div className="axis-grid">
              <span>Wght {axes.wght}</span>
              <span>Wdth {axes.wdth}</span>
              <span>Opsz {axes.opsz}</span>
              <span>Track {axes.tracking}em</span>
            </div>
          </div>
          <ControlRow
            label="Scroll depth"
            value={`${Math.round(scrollPct * 100)}%`}
            hint="Drives weight, optical size, and tracking"
          >
            <div className="toggle-group">
              <button
                type="button"
                className={scrollEnabled ? "active" : ""}
                onClick={() => setScrollEnabled(true)}
              >
                Enabled
              </button>
              <button
                type="button"
                className={!scrollEnabled ? "active" : ""}
                onClick={() => setScrollEnabled(false)}
              >
                Static
              </button>
            </div>
          </ControlRow>
          <ControlRow
            label="Viewport width"
            value={`${viewportWidth}px`}
            hint="Drives width axis"
          >
            <div className="toggle-group">
              <button
                type="button"
                className={viewportEnabled ? "active" : ""}
                onClick={() => setViewportEnabled(true)}
              >
                Enabled
              </button>
              <button
                type="button"
                className={!viewportEnabled ? "active" : ""}
                onClick={() => setViewportEnabled(false)}
              >
                Static
              </button>
            </div>
          </ControlRow>
          <ControlRow label="Optical size" hint="Invert scroll direction">
            <div className="toggle-group">
              <button
                type="button"
                className={!invertOpsz ? "active" : ""}
                onClick={() => setInvertOpsz(false)}
              >
                Normal
              </button>
              <button
                type="button"
                className={invertOpsz ? "active" : ""}
                onClick={() => setInvertOpsz(true)}
              >
                Invert
              </button>
            </div>
          </ControlRow>
          <ControlRow label="Time of day" hint="Adds a gentle rhythm">
            <div className="toggle-group">
              <button
                type="button"
                className={timeEnabled ? "active" : ""}
                onClick={() => setTimeEnabled(true)}
              >
                Modulate
              </button>
              <button
                type="button"
                className={!timeEnabled ? "active" : ""}
                onClick={() => setTimeEnabled(false)}
              >
                Off
              </button>
            </div>
          </ControlRow>
          <ControlRow label="Intensity presets" hint="Scale axis movement">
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
