"use client";

import { useEffect, useRef, useState } from "react";

import { chat, clinic, docs, jobs } from "./scenes";

export type Scene = { c: CanvasRenderingContext2D; w: number; h: number; t: number; x: number; y: number; reach: number; phase: number };

const smooth = (n: number) => { const x = Math.min(1, Math.max(0, n)); return x * x * (3 - 2 * x); };
const rand = (a: number, b: number) => Math.abs(Math.sin(a * 127.1 + b * 311.7) * 43758.5) % 1;
/** 1 at the pointer, 0 out of reach. */
const near = (s: Scene, x: number, y: number) => 1 - smooth(Math.hypot(x - s.x, y - s.y) / s.reach);

/* Scattered marks line up into rows around the pointer. */
function rows(s: Scene) {
  const { c, t } = s, gap = 34;
  c.lineCap = "round";
  c.lineWidth = 2.5;
  for (let r = 0; r * gap < s.h + gap; r++)
    for (let k = 0; k * gap < s.w + gap; k++) {
      const seed = rand(k, r), x0 = k * gap + 17, y0 = r * gap + 17;
      const mess = 1 - near(s, x0, y0);
      const x = x0 + mess * 11 * Math.sin(t * 0.7 + seed * 40), y = y0 + mess * 11 * Math.cos(t * 0.6 + seed * 70);
      const a = mess * (Math.sin(t * 0.35 + seed * 20) * 1.5 + (seed - 0.5) * 2), half = 11 - mess * 6;
      c.strokeStyle = `rgb(${36 + 191 * mess} ${17 + 149 * mess} ${47 - 47 * mess} / ${0.55 + 0.2 * mess})`;
      c.beginPath();
      c.moveTo(x - Math.cos(a) * half, y - Math.sin(a) * half);
      c.lineTo(x + Math.cos(a) * half, y + Math.sin(a) * half);
      c.stroke();
    }
}

/* Lines start in a tangle on the left and run straight on the right. The pointer moves the point where they untangle. */
function untangle(s: Scene) {
  const { c, w, h, t } = s, n = Math.max(9, Math.round(h / 44));
  const clear = w * 0.45 + s.x * 0.45;
  c.lineWidth = 2.5;
  for (let i = 0; i < n; i++) {
    const goal = ((i + 0.5) / n) * h, seed = rand(i, 3) * 20;
    c.strokeStyle = i % 4 === 1 ? "rgb(255 201 40 / 0.85)" : "rgb(217 204 255 / 0.4)";
    c.beginPath();
    for (let x = -10; x <= w + 12; x += 12) {
      const mess = 1 - smooth(x / clear);
      const wild = h * (0.5 + 0.3 * Math.sin(x * 0.009 + seed + t * 0.35) + 0.2 * Math.sin(x * 0.021 - seed * 2 + t * 0.5));
      const y = goal + (wild - goal) * mess;
      if (x < 0) c.moveTo(x, y); else c.lineTo(x, y);
    }
    c.stroke();
  }
}

/* A process map with work moving along it. Steps near the pointer fill in. */
function process(s: Scene) {
  const { c, w, h, t } = s, dx = 170, dy = 104;
  const cols = Math.ceil(w / dx) + 2, lanes = Math.ceil(h / dy) + 1;
  for (let r = 0; r < lanes; r++)
    for (let k = -1; k < cols; k++) {
      const x = k * dx + 60, y = r * dy + 50, seed = rand(k + 5, r);
      const to = r + (seed > 0.72 && r + 1 < lanes ? 1 : seed < 0.2 && r > 0 ? -1 : 0);
      const y2 = to * dy + 50, mid = x + dx / 2, on = near(s, x, y);
      const path = [[x + 24, y], [mid, y], [mid, y2], [x + dx - 24, y2]];
      c.strokeStyle = "rgb(74 43 212 / 0.28)";
      c.lineWidth = 2;
      c.beginPath();
      path.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
      c.stroke();

      c.beginPath();
      const kind = Math.floor(seed * 10) % 4;
      if (kind === 0) { c.moveTo(x, y - 22); c.lineTo(x + 22, y); c.lineTo(x, y + 22); c.lineTo(x - 22, y); c.closePath(); }
      else if (kind === 1) c.arc(x, y, 17, 0, 7);
      else c.rect(x - 22, y - 15, 44, 30);
      c.fillStyle = "#d9ccff";
      c.fill();
      c.fillStyle = `rgb(74 43 212 / ${on * 0.85})`;
      c.fill();
      c.strokeStyle = `rgb(74 43 212 / ${0.35 + on * 0.6})`;
      c.stroke();

      if (rand(k, r + 9) > 0.45) {
        const lengths = path.slice(1).map((p, i) => Math.abs(p[0] - path[i][0]) + Math.abs(p[1] - path[i][1]));
        let go = ((t * 0.22 + seed * 3) % 1) * lengths.reduce((a, b) => a + b), i = 0;
        while (i < 2 && go > lengths[i]) go -= lengths[i++];
        const f = lengths[i] ? go / lengths[i] : 0;
        c.fillStyle = "#c2124f";
        c.beginPath();
        c.arc(path[i][0] + (path[i + 1][0] - path[i][0]) * f, path[i][1] + (path[i + 1][1] - path[i][1]) * f, 5, 0, 7);
        c.fill();
      }
    }
}

/* Notes hop from column to column, like cards on a sprint board. */
function board(s: Scene) {
  const { c, w, h, t } = s, dx = 132, dy = 92, colors = ["255 201 40", "217 204 255", "255 122 158"];
  c.fillStyle = "rgb(255 255 255 / 0.09)";
  for (let x = dx; x < w; x += dx) c.fillRect(x - 6, 0, 2, h);
  for (let r = 0; r * dy < h + dy; r++) {
    const beat = t * 0.32 + rand(r, 1) * 5, step = Math.floor(beat), hop = smooth((beat - step) * 2.6);
    for (let k = -1; k * dx < w + dx; k++) {
      const id = k - step, seed = rand(id, r);
      if (seed < 0.38) continue;
      const x = (k + hop) * dx + 60, y = r * dy + 44 - Math.sin(hop * Math.PI) * 12, on = near(s, x, y);
      c.save();
      c.translate(x, y);
      c.rotate((seed - 0.69) * 0.3 * (1 - on) + Math.sin(hop * Math.PI) * 0.1);
      c.scale(1 + on * 0.12, 1 + on * 0.12);
      c.fillStyle = `rgb(${colors[Math.floor(seed * 30) % 3]} / ${0.3 + on * 0.6})`;
      c.fillRect(-42, -29, 84, 58);
      c.fillStyle = `rgb(36 17 47 / ${0.45 + on * 0.3})`;
      c.fillRect(-32, -17, 50, 4);
      c.fillRect(-32, -6, 62, 4);
      c.fillRect(-32, 5, 34, 4);
      c.restore();
    }
  }
}

/* Large soft colours drift and mix. One follows the pointer. */
function colour(s: Scene) {
  const { c, w, h, t } = s, size = Math.max(w, h);
  c.fillStyle = "#ffc928";
  c.fillRect(0, 0, w, h);
  const blobs: [string, number, number, number][] = [
    ["255 143 107", 0.5 + 0.5 * Math.sin(t * 0.21), 0.5 + 0.5 * Math.cos(t * 0.17), 0.5],
    ["217 190 255", 0.5 + 0.55 * Math.sin(t * 0.16 + 2), 0.5 + 0.55 * Math.cos(t * 0.23 + 1), 0.52],
    ["255 232 140", 0.5 + 0.5 * Math.sin(t * 0.26 + 4), 0.5 + 0.5 * Math.cos(t * 0.19 + 3), 0.42],
    ["255 150 184", s.x / w, s.y / h, 0.34],
  ];
  for (const [rgb, x, y, r] of blobs) {
    const g = c.createRadialGradient(x * w, y * h, 0, x * w, y * h, r * size);
    g.addColorStop(0, `rgb(${rgb} / 0.95)`);
    g.addColorStop(1, `rgb(${rgb} / 0)`);
    c.fillStyle = g;
    c.fillRect(0, 0, w, h);
  }
}

/* Follows the three steps: 0 scribbles drift about, 1 question marks bob, 2 ticked notes sit in straight rows. */
function steps(s: Scene) {
  const { c, w, h, t, phase } = s, gap = 84;
  c.lineCap = "round";
  c.lineJoin = "round";
  for (let r = 0; r * gap < h + gap; r++)
    for (let k = 0; k * gap < w + gap; k++) {
      const seed = rand(k + 3, r + 7);
      // each mark changes at its own moment, so a step sweeps through instead of snapping
      const turn = (from: number) => smooth((phase - from) * 1.8 - seed * 0.8);
      const asked = turn(0), done = turn(1), loose = 1 - done;
      const x = k * gap + gap / 2 + loose * ((seed - 0.5) * 44 + Math.sin(t * 0.8 + seed * 40) * (16 - asked * 10));
      const y = r * gap + gap / 2 + loose * ((rand(r, k) - 0.5) * 44 + Math.cos(t * 0.9 + seed * 60) * (16 - asked * 6));
      const lift = done * Math.max(0, Math.sin(t * 1.1 - (k + r) * 0.55)) ** 6 * 5;
      c.save();
      c.translate(x, y - lift);

      const scribble = 1 - asked;
      if (scribble > 0.01) {
        c.save();
        c.rotate((seed - 0.5) * 2.4 + Math.sin(t * 0.4 + seed * 20) * 0.5);
        c.strokeStyle = `rgb(194 18 79 / ${0.5 * scribble})`;
        c.lineWidth = 2.5;
        c.beginPath();
        // a loopy pen scribble, a little different each time
        for (let a = 0; a <= 60; a++) {
          const q = a * 0.42, size = 9 + 4 * Math.sin(a * 0.13 + seed * 12);
          const px = a * 0.62 - 18 + Math.cos(q) * size * 0.8, py = Math.sin(q) * size + Math.sin(a * 0.09 + seed * 7) * 4;
          if (a) c.lineTo(px, py); else c.moveTo(px, py);
        }
        c.stroke();
        c.restore();
      }
      const question = asked * (1 - done);
      if (question > 0.01) {
        c.save();
        c.rotate(Math.sin(t * 0.9 + seed * 30) * 0.22);
        c.scale(0.6 + 0.4 * question, 0.6 + 0.4 * question);
        c.fillStyle = `rgb(74 43 212 / ${(0.3 + seed * 0.4) * question})`;
        c.font = `700 ${34 + seed * 16}px ${getComputedStyle(c.canvas).fontFamily}`;
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText("?", 0, 0);
        c.restore();
      }
      if (done > 0.01) {
        c.globalAlpha = done;
        c.scale(0.7 + 0.3 * done, 0.7 + 0.3 * done);
        c.fillStyle = "#ffc928";
        c.fillRect(-19, -15, 38, 30);
        c.strokeStyle = "#24112f";
        c.lineWidth = 3;
        c.beginPath();
        c.moveTo(-8, 0);
        c.lineTo(-2, 6);
        c.lineTo(9, -6);
        c.stroke();
      }
      c.restore();
    }
}

const looks: Record<string, (s: Scene) => void> = {
  "Neat rows": rows, Untangle: untangle, "Process map": process, "Sprint board": board, "Soft colour": colour, Steps: steps,
  "Chat and budget": chat, "Job filter": jobs, "Clinic day": clinic, "Linked documents": docs,
};

export default function Background({ look, step = 0, stopped }: { look: string; step?: number; stopped?: boolean }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const time = useRef(4);
  const goalStep = useRef(step);
  const phase = useRef(step);
  const redraw = useRef(() => {});
  // With "stopped" the parent owns the pause button; otherwise this shows its own.
  const [own, setPaused] = useState(false);
  const paused = stopped ?? own;

  useEffect(() => {
    goalStep.current = step;
    redraw.current();
  }, [step]);

  useEffect(() => {
    const canvas = ref.current!;
    const area = canvas.parentElement!;
    const c = canvas.getContext("2d")!;
    const paint = looks[look] ?? rows;
    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let w = 0, h = 0, frame = 0, visible = true, last = 0;
    let pointer: { x: number; y: number } | null = null;
    const spot = { x: -1, y: 0 };

    function draw() {
      if (!w || !h) return;
      const t = time.current;
      // Without a mouse, the spot wanders by itself.
      const goal = pointer ?? { x: w * (0.5 + 0.42 * Math.sin(t * 0.23)), y: h * (0.5 + 0.38 * Math.sin(t * 0.31 + 1)) };
      if (spot.x < 0) Object.assign(spot, goal);
      spot.x += (goal.x - spot.x) * 0.07;
      spot.y += (goal.y - spot.y) * 0.07;
      phase.current += (goalStep.current - phase.current) * 0.045;
      if (paused || still.matches) phase.current = goalStep.current;
      c.clearRect(0, 0, w, h);
      paint({ c, w, h, t, ...spot, reach: Math.min(340, Math.max(190, w * 0.26)), phase: phase.current });
    }
    redraw.current = () => { if (paused || still.matches) draw(); };
    function tick(now: number) {
      time.current += Math.min(0.05, (now - last) / 1000);
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    }
    function run() {
      cancelAnimationFrame(frame);
      if (visible && !paused && !still.matches) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      } else draw();
    }

    const size = new ResizeObserver(() => {
      const dpr = Math.min(2, devicePixelRatio || 1);
      w = area.clientWidth;
      h = area.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    });
    const seen = new IntersectionObserver(([e]) => { visible = e.isIntersecting; run(); });
    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      const r = canvas.getBoundingClientRect();
      pointer = { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const leave = () => { pointer = null; };

    size.observe(area);
    seen.observe(area);
    still.addEventListener("change", run);
    area.addEventListener("pointermove", move);
    area.addEventListener("pointerleave", leave);
    run();
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      seen.disconnect();
      still.removeEventListener("change", run);
      area.removeEventListener("pointermove", move);
      area.removeEventListener("pointerleave", leave);
    };
  }, [paused, look]);

  return (
    <>
      <canvas ref={ref} className="marks" aria-hidden="true" />
      {stopped === undefined && <button type="button" className="motion" onClick={() => setPaused(!paused)}>{paused ? "Play background" : "Pause background"}</button>}
    </>
  );
}
