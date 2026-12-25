/* What ProfileCard draws when there's no photo or banner: a pixel bear and a pixel landscape. */

const BEAR = [
  "................",
  "..bbb......bbb..",
  ".bmpmb....bmpmb.",
  ".bmmmbbbbbbmmmb.",
  "..bmhmmmmmmmmb..",
  ".bmhmmmmmmmmmmb.",
  ".bmmmmmmmmmmmmb.",
  ".bmmkkmmmmkkmmb.",
  ".bmmkkmmmmkkmmb.",
  ".bmmmmmllmmmmmb.",
  ".bmmmmllllmmmmb.",
  ".bmmmllkkllmmmb.",
  "..bmmllllllmmb..",
  "..bbmmllllmmbb..",
  "....bbbbbbbb....",
  "................",
];
const FUR = { b: "#4a2f1c", m: "#8a5a35", h: "#a8744a", l: "#e2c29a", k: "#1b1512", p: "#d08a76" };

/** The bear as SVG paths, one per color, on a 16 by 16 grid. Cells overlap a hair so no seams show. */
export const bear = Object.entries(FUR).map(([key, fill]) => ({
  fill,
  d: BEAR.flatMap((row, y) => [...row].map((cell, x) => (cell === key ? `M${x} ${y}h1.02v1.02h-1.02z` : ""))).join(""),
}));

/** One art pixel, in CSS pixels. */
const P = 3;
/** Spare art pixels each side, so layers can shift without showing an edge. */
const M = 8;
/** Sky, clouds, far hills, near hills: how far each shifts with the pointer. */
const DEPTHS = [0, 0.2, 0.45, 1];

/** Paints the landscape across four stacked canvases, back to front. A wider banner shows more of the same world. */
export function paintLandscape(layers: HTMLCanvasElement[], width: number, height: number) {
  const w = Math.ceil(width / P) + M * 2;
  const h = Math.ceil(height / P);
  if (!width || !h) return;
  [sky, clouds, far, near].forEach((paint, i) => {
    const canvas = layers[i];
    canvas.width = w;
    canvas.height = h;
    Object.assign(canvas.style, { width: `${w * P}px`, height: `${h * P}px`, left: `${-M * P}px` });
    const image = new ImageData(w, h);
    paint(new Uint32Array(image.data.buffer), w, h);
    canvas.getContext("2d")!.putImageData(image, 0, 0);
  });
}

/** Shifts the layers with the pointer, `at` running from -1 to 1. Whole art pixels only, so nothing blurs. */
export function shiftLandscape(layers: HTMLCanvasElement[], at: number) {
  layers.forEach((canvas, i) => {
    canvas.style.transform = `translateX(${Math.round(-at * M * DEPTHS[i]) * P}px)`;
  });
}

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
const bayer = (x: number, y: number) => (BAYER[(y & 3) * 4 + (x & 3)] + 0.5) / 16;
/** Deterministic noise, so the world is the same every time and extends as the banner widens. */
const hash = (n: number) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return s - Math.floor(s);
};

const hex = (h: string) => {
  const n = parseInt(h.slice(1), 16);
  // ABGR, for a Uint32 view over RGBA bytes.
  return (0xff << 24) | ((n & 0xff) << 16) | (n & 0xff00) | (n >> 16);
};
const SKY = ["#3f74b8", "#5a8fd0", "#7fb1e2", "#a9d0ee", "#d6eaf2"].map(hex);
const CLOUD = { lit: hex("#fffdf5"), mid: hex("#e9eef3"), shade: hex("#c5d3e2"), base: hex("#a9bdd3") };
const FAR = { top: hex("#9cc3a3"), body: hex("#7eac8c"), deep: hex("#6c9c7c") };
const NEAR = { top: hex("#9ccd5f"), body: hex("#6aa648"), deep: hex("#4f8a3a"), dark: hex("#3e7231") };
const TREE = { lit: hex("#4f8f3f"), body: hex("#336a32"), deep: hex("#244f27"), trunk: hex("#5b4630") };
const HOUSE = { wall: hex("#f1e8d1"), wallShade: hex("#d8cbae"), roof: hex("#c4553b"), roofShade: hex("#9c3f2c"), window: hex("#2c3a46") };

function sky(px: Uint32Array, W: number, H: number) {
  for (let y = 0; y < H; y++) {
    const t = (y / H) * (SKY.length - 1);
    for (let x = 0; x < W; x++) {
      const i = Math.min(SKY.length - 1, Math.floor(t) + (t % 1 > bayer(x, y) ? 1 : 0));
      px[y * W + x] = SKY[i];
    }
  }
}

/** Big summer cumulus: stacked puffs, lit from the upper left, flat dark bases. */
function clouds(px: Uint32Array, W: number, H: number) {
  for (let c = 0; c * 62 < W + 50; c++) {
    const cx = c * 62 + 14 + Math.floor(hash(c) * 22);
    const base = Math.floor(H * (0.46 + hash(c + 9) * 0.12));
    const size = 9 + Math.floor(hash(c + 3) * 6) + (c % 3 === 1 ? 6 : 0);
    const puffs: [number, number, number][] = [
      [cx, base - size * 0.4, size],
      [cx - size * 0.9, base - size * 0.15, size * 0.65],
      [cx + size * 0.95, base - size * 0.2, size * 0.7],
      [cx + size * 0.2, base - size * 1.15, size * 0.75],
    ];
    // The towering one gets another tier.
    if (c % 3 === 1) puffs.push([cx - size * 0.2, base - size * 1.8, size * 0.55]);
    for (let y = Math.max(0, Math.floor(base - size * 2.6)); y <= base && y < H; y++) {
      for (let x = Math.max(0, Math.floor(cx - size * 2)); x < Math.min(W, cx + size * 2); x++) {
        let inside = false;
        let shade = 0;
        for (const [px0, py0, r] of puffs) {
          const d = Math.hypot(x - px0, (y - py0) * 1.1);
          if (d <= r) {
            inside = true;
            // Light from the upper left: how far toward the lower right of this puff.
            shade = Math.max(shade, ((x - px0) * 0.6 + (y - py0) * 0.9) / r);
          }
        }
        if (!inside) continue;
        const b = bayer(x, y) - 0.5;
        const v = shade + b * 0.35;
        px[y * W + x] = y >= base - 1 ? CLOUD.base : v > 0.55 ? CLOUD.shade : v > 0.15 ? CLOUD.mid : CLOUD.lit;
      }
    }
  }
}

const farLine = (x: number, H: number) => Math.floor(H * 0.64 + Math.sin(x * 0.045) * 4 + Math.sin(x * 0.013 + 1) * 5);
const nearLine = (x: number, H: number) => Math.floor(H * 0.8 + Math.sin(x * 0.028 + 2) * 6 + Math.sin(x * 0.071) * 2);

function far(px: Uint32Array, W: number, H: number) {
  for (let x = 0; x < W; x++) {
    const top = farLine(x, H);
    for (let y = Math.max(0, top); y < H; y++) {
      const d = y - top;
      px[y * W + x] = d === 0 ? FAR.top : d > 6 && bayer(x, y) < 0.5 ? FAR.deep : FAR.body;
    }
  }
}

function near(px: Uint32Array, W: number, H: number) {
  for (let x = 0; x < W; x++) {
    const top = nearLine(x, H);
    for (let y = Math.max(0, top); y < H; y++) {
      const d = y - top;
      // Sunlit lip, a dithered falloff, and darker ground at the bottom.
      const v = d / 10 + (bayer(x, y) - 0.5) * 0.5;
      px[y * W + x] = d === 0 || (d === 1 && hash(x) > 0.6) ? NEAR.top : v < 0.4 ? NEAR.body : v < 1 ? NEAR.deep : NEAR.dark;
    }
  }
  // Grass tufts along the ridge.
  for (let x = 0; x < W; x++) {
    if (hash(x + 77) > 0.82) {
      const y = nearLine(x, H) - 1;
      if (y >= 0) px[y * W + x] = NEAR.top;
    }
  }
  tree(px, W, H, M + 22);
  tree(px, W, H, M + 131, 0.8);
  house(px, W, H, M + 168);
  tree(px, W, H, M + 214, 1.15);
}

function tree(px: Uint32Array, W: number, H: number, x0: number, s = 1) {
  if (x0 > W + 10) return;
  const ground = nearLine(x0, H);
  const put = (x: number, y: number, c: number) => x >= 0 && x < W && y >= 0 && y < H && (px[y * W + x] = c);
  const trunk = Math.round(7 * s);
  for (let y = ground - trunk; y <= ground; y++) for (let x = x0; x < x0 + 2; x++) put(x, y, TREE.trunk);
  const r = 7 * s;
  const cy = ground - trunk - r * 0.55;
  for (let y = Math.floor(cy - r * 1.3); y <= cy + r * 0.8; y++) {
    for (let x = Math.floor(x0 - r * 1.2); x <= x0 + r * 1.3; x++) {
      const blob = [
        [x0 + 1, cy, r],
        [x0 - r * 0.45, cy + r * 0.2, r * 0.7],
        [x0 + r * 0.55, cy - r * 0.35, r * 0.75],
      ].some(([bx, by, br]) => Math.hypot(x - bx, y - by) <= br);
      if (!blob) continue;
      const lit = (x0 - x) * 0.5 + (cy - y) * 0.9 + (bayer(x, y) - 0.5) * 4;
      put(x, y, lit > 3 ? TREE.lit : lit > -3 ? TREE.body : TREE.deep);
    }
  }
}

function house(px: Uint32Array, W: number, H: number, x0: number) {
  if (x0 > W + 10) return;
  const ground = nearLine(x0 + 5, H);
  const put = (x: number, y: number, c: number) => x >= 0 && x < W && y >= 0 && y < H && (px[y * W + x] = c);
  for (let y = ground - 6; y <= ground; y++) for (let x = x0; x < x0 + 11; x++) put(x, y, x > x0 + 7 ? HOUSE.wallShade : HOUSE.wall);
  // Pitched red roof with an overhang.
  for (let i = 0; i < 5; i++) for (let x = x0 - 1 + i; x < x0 + 12 - i; x++) put(x, ground - 7 - i, x > x0 + 5 ? HOUSE.roofShade : HOUSE.roof);
  put(x0 + 2, ground - 4, HOUSE.window);
  put(x0 + 3, ground - 4, HOUSE.window);
  put(x0 + 2, ground - 3, HOUSE.window);
  put(x0 + 3, ground - 3, HOUSE.window);
  for (let y = ground - 3; y <= ground; y++) put(x0 + 7, y, HOUSE.window);
}
