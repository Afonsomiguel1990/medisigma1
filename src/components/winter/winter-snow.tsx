"use client";

import { useEffect, useRef, useState } from "react";
import { isSnowSeason, snowDefault } from "./snow-settings";

const preference = "medisigma:snow-off";

function disabledForTab() {
  try {
    return sessionStorage.getItem(preference) === "1";
  } catch {
    return false;
  }
}

export function WinterSnow() {
  const canvas = useRef<HTMLCanvasElement>(null);
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    if (!isSnowSeason(new Date())) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const connection = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    let cancelIdle: (() => void) | undefined;
    let stopTimer: number;
    let ready = false;
    function start() {
      if (!isSnowSeason(new Date())) return;
      ready = true;
      setEnabled(snowDefault(motion.matches, !!connection?.saveData, disabledForTab()));
    }
    function afterLoad() {
      if (typeof window.requestIdleCallback === "function") {
        const id = window.requestIdleCallback(start, { timeout: 1200 });
        cancelIdle = () => window.cancelIdleCallback(id);
      } else {
        const id = window.setTimeout(start, 250);
        cancelIdle = () => window.clearTimeout(id);
      }
    }
    function checkSeason() {
      window.clearTimeout(stopTimer);
      const now = new Date();
      if (!isSnowSeason(now)) {
        setEnabled(null);
        return;
      }
      const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
      stopTimer = window.setTimeout(checkSeason, midnight - now.getTime() + 100);
    }
    function onMotionChange() {
      if (ready && motion.matches) setEnabled(active => active === null ? null : false);
    }

    checkSeason();
    motion.addEventListener("change", onMotionChange);
    document.addEventListener("visibilitychange", checkSeason);
    if (document.readyState === "complete") afterLoad();
    else window.addEventListener("load", afterLoad, { once: true });
    return () => {
      cancelIdle?.();
      window.clearTimeout(stopTimer);
      window.removeEventListener("load", afterLoad);
      document.removeEventListener("visibilitychange", checkSeason);
      motion.removeEventListener("change", onMotionChange);
    };
  }, []);

  useEffect(() => {
    const layer = canvas.current;
    const hero = layer?.closest<HTMLElement>("#hero");
    if (!enabled || !layer || !hero) return;
    let disposed = false;
    let stop: (() => void) | undefined;
    import("./snowfall")
      .then(({ mountSnow }) => {
        if (!disposed) stop = mountSnow(layer, hero);
      })
      .catch(() => {
        if (!disposed) setEnabled(null);
      });
    return () => {
      disposed = true;
      stop?.();
    };
  }, [enabled]);

  if (enabled === null) return null;
  const label = enabled ? "Desligar neve" : "Ligar neve";
  function toggle() {
    setEnabled(!enabled);
    try {
      if (enabled) sessionStorage.setItem(preference, "1");
      else sessionStorage.removeItem(preference);
    } catch {
      // The control still works when browser storage is unavailable.
    }
  }

  return (
    <>
      {enabled && (
        <canvas
          ref={canvas}
          aria-hidden="true"
          className="pointer-events-none absolute top-0 left-0 z-30 h-0 w-full"
        />
      )}
      <button
        type="button"
        onClick={toggle}
        title={label}
        aria-label={label}
        className="absolute right-8 top-5 z-40 grid size-11 cursor-pointer place-items-center rounded-full border border-blue-100 bg-white/90 text-blue-700 shadow-sm hover:bg-blue-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-700 md:right-10"
      >
        <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 2v20M9 4l3 3 3-3M9 20l3-3 3 3M3.34 7l17.32 10M3.34 17 20.66 7" />
          <path d="M4 10.85l4.1-1.1L7 5.65M17 18.35l-1.1-4.1 4.1-1.1M4 13.15l4.1 1.1L7 18.35M17 5.65l-1.1 4.1 4.1 1.1" />
          {!enabled && <path d="M3 3l18 18" strokeWidth="2.4" />}
        </svg>
      </button>
    </>
  );
}
