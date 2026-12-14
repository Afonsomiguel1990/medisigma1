import assert from "node:assert/strict";
import test from "node:test";
import { isSnowSeason, snowBudget, snowDefault } from "../src/components/winter/snow-settings";
import { mountSnow } from "../src/components/winter/snowfall";

test("snow runs only from December 1 through January 6 in mainland Portugal", () => {
  for (const [timestamp, expected] of [
    ["2026-11-30T23:59:59Z", false],
    ["2026-12-01T00:00:00Z", true],
    ["2026-12-14T12:00:00Z", true],
    ["2027-01-06T23:59:59Z", true],
    ["2027-01-07T00:00:00Z", false],
    ["2027-07-14T12:00:00Z", false],
    ["2027-12-01T00:00:00Z", true],
  ] as const) assert.equal(isSnowSeason(new Date(timestamp)), expected, timestamp);
});

test("reduced motion, data saving or a previous opt-out prevent autoplay", () => {
  assert.equal(snowDefault(false, false, false), true);
  assert.equal(snowDefault(true, false, false), false);
  assert.equal(snowDefault(false, true, false), false);
  assert.equal(snowDefault(false, false, true), false);
});

test("animation adapts to CPU and memory and caps canvas resolution and density", () => {
  const full = snowBudget(390, 540, 8);
  assert.equal(full.fps, 30);
  for (const budget of [snowBudget(390, 540, 4), snowBudget(390, 540, 8, 2)]) {
    assert.ok(budget.count < full.count);
    assert.equal(budget.maxPixelRatio, 1);
    assert.equal(budget.fps, 20);
  }
  assert.equal(snowBudget(3000, 2000, 12).count, 115);
});

test("the animation pauses offscreen and in hidden tabs and cancels work on unmount", () => {
  const original = new Map<string, PropertyDescriptor | undefined>();
  const stub = (key: string, value: unknown) => {
    original.set(key, Object.getOwnPropertyDescriptor(globalThis, key));
    Object.defineProperty(globalThis, key, { configurable: true, value });
  };
  const page = Object.assign(new EventTarget(), { hidden: false, querySelector: () => null });
  const queued = new Set<number>();
  let seq = 0, disconnected = 0;
  let visibility!: (entries: { isIntersecting: boolean }[]) => void;
  class Observer {
    observe() {}
    disconnect() { disconnected++; }
  }
  try {
    stub("window", Object.assign(new EventTarget(), { scrollY: 0 }));
    stub("document", page);
    stub("navigator", { hardwareConcurrency: 8 });
    stub("ResizeObserver", Observer);
    stub("IntersectionObserver", class extends Observer {
      constructor(cb: typeof visibility) { super(); visibility = cb; }
    });
    stub("requestAnimationFrame", () => { queued.add(++seq); return seq; });
    stub("cancelAnimationFrame", (id: number) => queued.delete(id));
    const canvas = { getContext: () => ({}) } as unknown as HTMLCanvasElement;
    const stop = mountSnow(canvas, {} as HTMLElement);
    assert.equal(queued.size, 0);
    visibility([{ isIntersecting: true }]);
    assert.equal(queued.size, 1);
    page.hidden = true;
    page.dispatchEvent(new Event("visibilitychange"));
    assert.equal(queued.size, 0);
    page.hidden = false;
    page.dispatchEvent(new Event("visibilitychange"));
    assert.equal(queued.size, 1);
    visibility([{ isIntersecting: false }]);
    assert.equal(queued.size, 0);
    visibility([{ isIntersecting: true }]);
    stop();
    assert.equal(disconnected, 2);
    assert.equal(queued.size, 0);
    page.dispatchEvent(new Event("visibilitychange"));
    visibility([{ isIntersecting: true }]);
    assert.equal(queued.size, 0);
  } finally {
    for (const [key, descriptor] of original) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else Reflect.deleteProperty(globalThis, key);
    }
  }
});
