import type { Scene } from "./Background";

// One small moving picture per project. Each draws in the top part of its card.
const ease = (n: number) => { const x = Math.min(1, Math.max(0, n)); return x * x * (3 - 2 * x); };
const font = (c: CanvasRenderingContext2D, size: number, weight = 700) => { c.font = `${weight} ${size}px ${getComputedStyle(c.canvas).fontFamily}`; };

function box(c: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number, fill: string) {
  c.fillStyle = fill;
  c.beginPath();
  c.roundRect(x, y, w, h, r);
  c.fill();
}
function tick(c: CanvasRenderingContext2D, x: number, y: number, size: number, color: string) {
  c.strokeStyle = color;
  c.lineWidth = size / 4;
  c.lineCap = c.lineJoin = "round";
  c.beginPath();
  c.moveTo(x - size * 0.45, y);
  c.lineTo(x - size * 0.1, y + size * 0.35);
  c.lineTo(x + size * 0.5, y - size * 0.35);
  c.stroke();
}

/* A message goes to the bot, the bot replies, and the budget bar goes down. */
export function chat({ c, w, t }: Scene) {
  const spends = ["250 on lunch", "900 on fuel", "120 on milk", "600 on groceries"], used = [0.18, 0.44, 0.52, 0.74];
  const beat = t / 4, i = Math.floor(beat) % 4, f = beat % 1, left = Math.max(20, w / 2 - 190), right = Math.min(w - 20, w / 2 + 190);
  const before = i ? used[i - 1] : 0, now = before + (used[i] - before) * ease((f - 0.5) * 5), fade = 1 - ease((f - 0.9) * 10);
  font(c, 17);
  c.textBaseline = "middle";
  c.textAlign = "left";
  c.globalAlpha = ease(f * 7) * fade;
  const mine = c.measureText(spends[i]).width + 36;
  box(c, right - mine, 34 + (1 - ease(f * 7)) * 18, mine, 42, 14, "#24112f");
  c.fillStyle = "#fff";
  c.fillText(spends[i], right - mine + 18, 56 + (1 - ease(f * 7)) * 18);
  if (f > 0.22 && f < 0.45) {
    c.globalAlpha = 1;
    box(c, left, 90, 74, 42, 14, "#fff");
    for (let d = 0; d < 3; d++) { c.fillStyle = "#24112f"; c.beginPath(); c.arc(left + 22 + d * 15, 111 - Math.max(0, Math.sin(t * 7 - d)) * 5, 4, 0, 7); c.fill(); }
  }
  if (f >= 0.45) {
    c.globalAlpha = ease((f - 0.45) * 9) * fade;
    box(c, left, 90, 40 + c.measureText("Expense saved").width + 18, 42, 14, "#fff");
    tick(c, left + 24, 111, 16, "#4a2bd4");
    c.fillStyle = "#24112f";
    c.fillText("Expense saved", left + 40, 112);
  }
  c.globalAlpha = 1;
  font(c, 15, 600);
  c.fillStyle = "#24112f";
  c.fillText("Budget left", left, 160);
  box(c, left + 92, 153, right - left - 92, 14, 7, "rgb(36 17 47 / 0.18)");
  box(c, left + 92, 153, Math.max(14, (right - left - 92) * (1 - now)), 14, 7, now > 0.7 ? "#c2124f" : "#24112f");
}

/* Openings pass a scanner. Weak matches fade, strong ones light up. */
export function jobs({ c, w, t }: Scene) {
  const gap = 118, y = 48, mid = w / 2, move = t * 34;
  c.fillStyle = "rgb(36 17 47 / 0.14)";
  c.fillRect(0, 172, w, 4);
  for (let k = -2; k * gap < w + gap * 2; k++) {
    const id = k - Math.floor(move / gap), x = k * gap + (move % gap), past = ease((x + 44 - mid) / 60);
    const strong = ((id % 3) + 3) % 3 === 0, up = strong ? past * 12 : 0;
    c.globalAlpha = strong ? 1 : 1 - past * 0.72;
    box(c, x, y - up, 88, 118, 5, strong && past > 0.5 ? "#ffc928" : "#fff");
    box(c, x + 12, y + 14 - up, 26, 26, 4, "#4a2bd4");
    for (let l = 0; l < 4; l++) box(c, x + 12, y + 52 + l * 13 - up, [62, 50, 58, 34][l], 5, 2, "rgb(36 17 47 / 0.5)");
    if (strong && past > 0.05) { c.globalAlpha = past; tick(c, x + 62, y + 27 - up, 22, "#24112f"); }
  }
  c.globalAlpha = 1;
  const glow = c.createLinearGradient(mid - 26, 0, mid + 26, 0);
  glow.addColorStop(0, "rgb(74 43 212 / 0)");
  glow.addColorStop(0.5, "rgb(74 43 212 / 0.35)");
  glow.addColorStop(1, "rgb(74 43 212 / 0)");
  c.fillStyle = glow;
  c.fillRect(mid - 26, 22, 52, 160);
  c.fillStyle = "#4a2bd4";
  c.fillRect(mid - 1.5, 22, 3, 160);
}

/* A heartbeat runs across while the day's appointments get ticked off. */
export function clinic({ c, w, t }: Scene) {
  const cols = Math.max(4, Math.floor((w - 40) / 62)), step = (w - 40) / cols, total = cols * 2, done = (t * 1.1) % (total + 4);
  for (let i = 0; i < total; i++) {
    const x = 20 + (i % cols) * step + 5, y = 28 + Math.floor(i / cols) * 44, on = ease((done - i) * 2);
    box(c, x, y, step - 10, 34, 4, "rgb(255 255 255 / 0.85)");
    if (on > 0) { c.globalAlpha = on; box(c, x, y, step - 10, 34, 4, "#c2124f"); tick(c, x + (step - 10) / 2, y + 17, 15, "#fff"); c.globalAlpha = 1; }
  }
  const beat = (x: number) => {
    const p = (((x / 170) % 1) + 1) % 1;
    return p > 0.4 && p < 0.44 ? -8 : p >= 0.44 && p < 0.49 ? 34 : p >= 0.49 && p < 0.54 ? -20 : p > 0.66 && p < 0.76 ? 8 : 0;
  };
  const head = (t * 130) % (w + 160);
  c.lineWidth = 3.5;
  c.lineCap = "butt";
  c.lineJoin = "round";
  for (let x = Math.max(0, head - 420); x < Math.min(w, head); x += 4) {
    c.strokeStyle = `rgb(36 17 47 / ${1 - (head - x) / 420})`;
    c.beginPath();
    c.moveTo(x, 156 - beat(x));
    c.lineTo(x + 4.6, 156 - beat(x + 4));
    c.stroke();
  }
}

/* Linked documents send what they know to the assistant, which writes a draft. */
export function docs({ c, w, t }: Scene) {
  const hub = { x: w * 0.56, y: 104 }, files = [[0.09, 48], [0.28, 34], [0.17, 110], [0.35, 100], [0.08, 166], [0.29, 168]].map(([x, y], i) => ({ x: x * w + Math.sin(t * 0.7 + i * 2) * 5, y: y + Math.cos(t * 0.8 + i) * 5 }));
  const line = (a: { x: number; y: number }, b: { x: number; y: number }, alpha: number) => { c.strokeStyle = `rgb(217 204 255 / ${alpha})`; c.lineWidth = 2; c.beginPath(); c.moveTo(a.x, a.y); c.lineTo(b.x, b.y); c.stroke(); };
  [[0, 1], [0, 2], [1, 3], [2, 3], [2, 4], [4, 5], [3, 5]].forEach(([a, b]) => line(files[a], files[b], 0.35));
  files.forEach((d, i) => {
    if (i % 2) {
      line(d, hub, 0.45);
      const go = (t * 0.55 + i * 0.29) % 1;
      c.fillStyle = "#ffc928";
      c.beginPath();
      c.arc(d.x + (hub.x - d.x) * go, d.y + (hub.y - d.y) * go, 5, 0, 7);
      c.fill();
    }
    box(c, d.x - 14, d.y - 18, 28, 36, 3, i % 2 ? "#ffc928" : "#d9ccff");
    for (let l = 0; l < 3; l++) box(c, d.x - 8, d.y - 9 + l * 8, l === 2 ? 9 : 16, 3, 1, "rgb(36 17 47 / 0.6)");
  });
  const pulse = 1 + Math.sin(t * 3) * 0.06;
  c.fillStyle = "#4a2bd4";
  c.beginPath();
  c.arc(hub.x, hub.y, 30 * pulse, 0, 7);
  c.fill();
  font(c, 19);
  c.textAlign = "center";
  c.textBaseline = "middle";
  c.fillStyle = "#fff";
  c.fillText("BA", hub.x, hub.y + 1);
  const x = w * 0.7, wide = Math.min(150, w * 0.27), typed = (t * 1.3) % 9;
  line({ x: hub.x + 30, y: hub.y }, { x, y: hub.y }, 0.6);
  box(c, x, 30, wide, 148, 4, "#fff");
  for (let l = 0; l < 7; l++) {
    const long = (wide - 28) * [0.6, 1, 0.9, 0.96, 0.7, 1, 0.5][l] * Math.min(1, Math.max(0, typed - l));
    if (long > 3) box(c, x + 14, 46 + l * 17, long, l ? 6 : 9, 2, l ? "rgb(36 17 47 / 0.45)" : "#4a2bd4");
  }
}
