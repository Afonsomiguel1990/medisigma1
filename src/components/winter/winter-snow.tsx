"use client";

import { useEffect, useRef, useState } from "react";
import { isSnowSeason, snowDefault } from "./snow-settings";

// Honour opt-outs from the previous control until the current tab closes.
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
  const [enabled, setEnabled] = useState(false);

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
        setEnabled(false);
        return;
      }
      const midnight = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
      stopTimer = window.setTimeout(checkSeason, midnight - now.getTime() + 100);
    }
    function onMotionChange() {
      if (ready) start();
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
        if (!disposed) setEnabled(false);
      });
    return () => {
      disposed = true;
      stop?.();
    };
  }, [enabled]);

  if (!enabled) return null;
  return (
    <canvas
      ref={canvas}
      aria-hidden="true"
      className="pointer-events-none absolute top-0 left-0 z-30 h-0 w-full"
    />
  );
}
