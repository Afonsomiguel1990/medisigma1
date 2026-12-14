import { snowBudget } from "./snow-settings";

type Rect = { x: number; y: number; w: number; h: number };
type Ledge = Rect & { node: Element; depth: number[]; phase: number };
type Flake = { x: number; y: number; r: number; speed: number; phase: number; spin: number; opacity: number; star: boolean };

const random = (lo: number, hi: number) => lo + Math.random() * (hi - lo);
const headerTargets = 'ul, .mobile-menu-css-icon, a[href="/pedir-proposta/"], button[aria-controls="client-area-links"]';

function flake(width: number, height = 0): Flake {
  const r = 1.1 + Math.random() ** 2 * 2.6;
  return {
    x: random(0, width), y: height ? random(0, height) : random(-38, -6),
    r, speed: random(24, 43) + r * 11, phase: random(0, Math.PI * 2),
    spin: random(-0.64, 0.64), opacity: random(0.66, 0.99),
    star: r > 2.3 && Math.random() < 0.67,
  };
}

// A small height map follows each button. The ends taper around the rounded edges.
function depthAt(ledge: Ledge, i: number) {
  const edge = Math.min(i, ledge.depth.length - 1 - i);
  return (ledge.depth[i] + 0.65 * Math.sin(i * 1.16 + ledge.phase)) * Math.min(1, edge * 0.48);
}

function lands(f: Flake, previousY: number, ledge: Ledge) {
  if (f.x < ledge.x || f.x > ledge.x + ledge.w || f.y < ledge.y - 14 || previousY > ledge.y) return false;
  const n = ledge.depth.length - 1;
  const i = Math.round(((f.x - ledge.x) / ledge.w) * n);
  const surface = ledge.y - depthAt(ledge, i) - f.r * 0.5;
  if (previousY > surface || f.y < surface) return false;
  for (let j = Math.max(1, i - 3); j <= Math.min(n - 1, i + 3); j++) {
    const limit = 6.3 + 1.9 * Math.sin(j * 0.43 + ledge.phase) + 1.2 * Math.cos(j * 0.84);
    const rise = Math.max(0, limit - ledge.depth[j]);
    ledge.depth[j] += rise * Math.exp(-((i - j) ** 2) / 3.2) * 0.33;
  }
  return true;
}

function drawLedge(ctx: CanvasRenderingContext2D, b: Ledge) {
  const n = b.depth.length - 1;
  const step = b.w / n;
  const path = new Path2D();
  path.moveTo(b.x, b.y + 1);
  for (let i = 1; i < n; i++) {
    const x = b.x + i * step;
    const top = b.y - depthAt(b, i);
    path.quadraticCurveTo(x, top, x + step / 2, (top + b.y - depthAt(b, i + 1)) / 2);
  }
  path.lineTo(b.x + b.w, b.y + 1);
  for (let i = n - 1; i > 0; i--) {
    const x = b.x + i * step;
    const lip = Math.min(1, depthAt(b, i) / 2) *
      (1 + 0.5 * Math.cos(i * 0.74 + b.phase) + 2.4 * Math.cos(i * 0.43 + b.phase) ** 16);
    path.quadraticCurveTo(x, b.y + lip * 1.25, x - step / 2, b.y + lip);
  }
  path.closePath();
  const fill = ctx.createLinearGradient(0, b.y - 3, 0, b.y + 2.6);
  fill.addColorStop(0, "#fff");
  fill.addColorStop(0.56, "#ecf8ff");
  fill.addColorStop(1, "#a3c9f4");
  ctx.fillStyle = fill;
  ctx.fill(path);
  ctx.strokeStyle = "rgba(104,165,221,.67)";
  ctx.lineWidth = 0.8;
  ctx.stroke(path);
}

function drawFlake(ctx: CanvasRenderingContext2D, f: Flake, time: number, blue: boolean) {
  const { x, y, r } = f;
  ctx.globalAlpha = f.opacity * (0.87 + 0.13 * Math.cos(f.phase + time * 1.9));
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = blue ? "rgba(220,243,255,.62)" : "rgba(75,150,217,.68)";
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x - 0.16, y - 0.3, r * 0.58, 0, Math.PI * 2);
  ctx.fillStyle = "#fff";
  ctx.fill();
  if (!f.star) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(f.phase + time * f.spin);
  ctx.lineCap = "round";
  ctx.lineWidth = 1.25;
  ctx.beginPath();
  for (let i = 0; i < 6; i++) {
    ctx.moveTo(0, 0);
    ctx.lineTo(0, r * 1.82);
    ctx.moveTo(-r * 0.36, r * 1.31);
    ctx.lineTo(0, r * 0.91);
    ctx.lineTo(r * 0.36, r * 1.31);
    ctx.rotate(Math.PI / 3);
  }
  ctx.strokeStyle = blue ? "#fff" : "#80bbe6";
  ctx.stroke();
  ctx.restore();
}

export function mountSnow(canvas: HTMLCanvasElement, hero: HTMLElement) {
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Canvas unavailable");
  const ctx = context;
  const header = document.querySelector("header");
  const memory = (navigator as Navigator & { deviceMemory?: number }).deviceMemory;
  let width = 0, height = 0, headerHeight = 0;
  let flakes: Flake[] = [], ledges: Ledge[] = [], protectedAreas: Rect[] = [];
  let inView = false, disposed = false, dirty = true;
  let frame = 0, previous = 0, time = 0, interval = 0;
  let scrolled = window.scrollY > 8;

  // Read geometry on layout changes only. The transparent canvas never occupies
  // document space. The sticky header is no longer a landing surface on scroll.
  function layout() {
    dirty = false;
    const box = hero.getBoundingClientRect();
    headerHeight = Math.max(0, Math.min(150, box.top + window.scrollY));
    width = box.width;
    height = box.height + headerHeight;
    const budget = snowBudget(width, height, navigator.hardwareConcurrency, memory);
    interval = 1000 / budget.fps;
    const ratio = Math.min(window.devicePixelRatio || 1, budget.maxPixelRatio);
    const bounds = (el: Element) => {
      const r = el.getBoundingClientRect();
      return { x: r.left - box.left, y: r.top - box.top + headerHeight, w: r.width, h: r.height };
    };
    const anchors = Array.from(hero.querySelectorAll<Element>("a"));
    const masks = Array.from(hero.querySelectorAll("h1,p,a,button"));
    if (header && !scrolled) {
      anchors.push(...header.querySelectorAll(headerTargets));
      masks.push(...header.querySelectorAll("ul, img, a, button"));
    }
    protectedAreas = masks.map(bounds).filter(r => r.w > 0);
    ledges = anchors.map(node => {
      const r = bounds(node);
      const inset = node.classList.contains("mobile-menu-css-icon") ? 3 : Math.min(11, r.h * 0.28);
      r.x += inset;
      r.w -= inset * 2;
      const old = ledges.find(l => l.node === node);
      const n = Math.max(5, Math.round(r.w / 5));
      const phase = old?.phase ?? random(0, 6);
      const depth = Array.from({ length: n + 1 }, (_, i) =>
        old ? old.depth[Math.round(i / n * (old.depth.length - 1))]
          : 1.9 + 2.7 * Math.sin(i * 0.43 + phase) ** 2 + random(0, 1.8));
      return { ...r, node, depth, phase };
    }).filter(r => r.w > 8 && r.y >= 0 && r.y < height);

    if (flakes.length !== budget.count) flakes = Array.from({ length: budget.count }, () => flake(width, height));
    const pixels = Math.round(width * ratio), rows = Math.round(height * ratio);
    if (canvas.width !== pixels || canvas.height !== rows) {
      canvas.width = pixels;
      canvas.height = rows;
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    }
    // Keep the layout origin fixed. A bottom-anchored canvas moves up when
    // its initial intrinsic 300x150 box is replaced, generating a CLS event.
    canvas.style.height = height + "px";
    canvas.style.transform = "translateY(-" + headerHeight + "px)";
  }

  function tick(timestamp: number) {
    if (disposed || !inView || document.hidden) return;
    frame = requestAnimationFrame(tick);
    if (previous && timestamp - previous < interval - 1) return;
    if (dirty) layout();
    const dt = previous ? Math.min(0.07, (timestamp - previous) / 1000) : 0;
    previous = timestamp;
    time += dt;
    ctx.clearRect(0, 0, width, height);
    const wind = Math.sin(time * 0.63) * 7 + 5;
    for (let k = 0; k < flakes.length; k++) {
      const f = flakes[k], oldY = f.y;
      f.x += dt * (wind + 16 * Math.sin(time * 1.06 + f.phase));
      f.y += dt * f.speed;
      if (f.x < 0) f.x += width;
      if (f.x > width) f.x -= width;
      if (f.y > height + 4 || ledges.some(b => lands(f, oldY, b))) {
        flakes[k] = flake(width);
        continue;
      }
      if (protectedAreas.some(m => f.x > m.x - 3 && f.x < m.x + m.w + 3 && f.y > m.y - 3 && f.y < m.y + m.h + 3)) continue;
      drawFlake(ctx, f, time, f.y > height * 0.7);
    }
    ctx.globalAlpha = 1;
    for (const b of ledges) drawLedge(ctx, b);
  }

  function sync() {
    cancelAnimationFrame(frame);
    previous = 0;
    if (inView && !document.hidden && !disposed) {
      dirty = true;
      frame = requestAnimationFrame(tick);
    }
  }
  function markDirty() { dirty = true; }
  function onScroll() {
    if (scrolled !== (window.scrollY > 8)) {
      scrolled = window.scrollY > 8;
      dirty = true;
    }
  }
  const visible = new IntersectionObserver(([entry]) => {
    inView = entry.isIntersecting;
    sync();
  });
  const resize = new ResizeObserver(markDirty);
  visible.observe(hero);
  resize.observe(hero);
  if (header) resize.observe(header);
  window.addEventListener("scroll", onScroll, { passive: true });
  window.addEventListener("resize", markDirty);
  header?.addEventListener("transitionend", markDirty);
  document.addEventListener("visibilitychange", sync);
  return () => {
    disposed = true;
    cancelAnimationFrame(frame);
    resize.disconnect();
    visible.disconnect();
    window.removeEventListener("scroll", onScroll);
    window.removeEventListener("resize", markDirty);
    header?.removeEventListener("transitionend", markDirty);
    document.removeEventListener("visibilitychange", sync);
  };
}
