/**
 * The two canvases behind CharacterLimit, free of React.
 *
 * Sand is a falling-sand grid: grains drop, slide off steep slopes and settle. Loose particles carry
 * them in from the letters, off the pile on delete, over the edge when it's full, and away on post.
 * Cloud is a faint ordered-dither field that grows out of the bottom-right corner.
 *
 * Both draw in their canvas's own CSS color, so a `dark:` class is all they need.
 */

const INK = 1;
const OVER = 2;

/** One line of text fills about a third of the band. */
const POUR = 0.34;
/** The top of the band is never filled, so peaks stay apart and valleys survive. */
const HEADROOM = 0.15;
/** How long a grain lives once it leaves the pile, in seconds. */
const LIFE = { fall: Infinity, lift: 0.45, spill: 0.7, wind: 0.6 };

type Particle = { x: number; y: number; vx: number; vy: number; v: number; kind: keyof typeof LIFE; t: number; delay: number };

/** Where a letter sits, in the component's own px. A space is null: it pours nothing. */
export type Letter = { x: number; width: number } | null;

/** Runs a frame callback until it returns false, and again whenever it's woken. */
class Loop {
  private id = 0;
  private last = 0;
  constructor(private step: (dt: number, now: number) => boolean) {}

  wake = () => {
    if (this.id) return;
    this.last = 0;
    this.id = requestAnimationFrame(this.run);
  };

  stop() {
    cancelAnimationFrame(this.id);
    this.id = 0;
  }

  private run = (now: number) => {
    const dt = Math.min(0.04, (now - (this.last || now)) / 1000);
    this.last = now;
    this.id = this.step(dt, now) ? requestAnimationFrame(this.run) : 0;
  };
}

/** Clears the canvas at its CSS size, and hands back what's needed to draw crisp squares on it. */
function begin(canvas: HTMLCanvasElement) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const width = Math.round(canvas.offsetWidth * dpr);
  const height = Math.round(canvas.offsetHeight * dpr);
  if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
  const ctx = canvas.getContext("2d")!;
  ctx.clearRect(0, 0, width, height);
  const css = getComputedStyle(canvas);
  const ink = css.color;
  const signal = css.getPropertyValue("--signal").trim() || "#e4572e";
  return (x: number, y: number, size: number, over: boolean, alpha: number) => {
    const px = Math.max(1, Math.round(size * dpr));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = over ? signal : ink;
    ctx.fillRect(Math.round(x * dpr), Math.round(y * dpr), px, px);
  };
}

export class Sand {
  /** Skips everything in the air: sand appears settled and leaves at once. */
  still = false;
  private cols = 0;
  private rows = 0;
  private left = 0;
  private top = 0;
  private grid = new Uint8Array(0);
  private loose: Particle[] = [];
  /** What each letter poured, so deleting it takes back exactly that. */
  private pours: { col: number; grains: number }[] = [];
  private flip = false;
  private loop = new Loop((dt) => this.frame(dt));
  wake = this.loop.wake;

  constructor(
    private canvas: HTMLCanvasElement,
    private band: HTMLElement,
    private grain: number,
  ) {}

  stop() {
    this.loop.stop();
  }

  /** Lays the grid over the band. True when that started an empty one. */
  measure() {
    const { band, grain } = this;
    const cols = Math.floor(band.offsetWidth / grain);
    const rows = Math.floor(band.offsetHeight / grain);
    this.left = band.offsetLeft + Math.floor((band.offsetWidth - cols * grain) / 2);
    this.top = band.offsetTop + band.offsetHeight - rows * grain;
    this.wake();
    if (cols === this.cols && rows === this.rows) return false;
    this.cols = cols;
    this.rows = rows;
    this.clear();
    return true;
  }

  clear() {
    this.grid = new Uint8Array(this.cols * this.rows);
    this.loose = [];
    this.pours = [];
    this.wake();
  }

  /** Pours one letter's sand under it, in proportion to its width. */
  pour(letter: Letter, over: boolean, settled = false) {
    this.wake();
    if (!letter || !this.cols) return void this.pours.push({ col: 0, grains: 0 });
    const { grain, cols } = this;
    const x = Math.max(this.left, Math.min(this.left + (cols - 1) * grain, letter.x));
    const col = Math.round((x - this.left) / grain);
    const grains = Math.max(1, Math.round(Math.max(1, letter.width / grain) * this.rows * POUR));
    const v = over ? OVER : INK;
    this.pours.push({ col, grains });
    for (let i = 0; i < grains; i++) {
      if (settled || this.still) {
        if (!this.settle(Math.max(0, Math.min(cols - 1, col + (i % 5) - 2)), v)) this.spill(x, v);
      } else {
        this.loose.push({ x: x + (Math.random() - 0.5) * grain * 2.5, y: this.top - 4 - Math.random() * 10, vx: (Math.random() - 0.5) * 16, vy: Math.random() * 30, v, kind: "fall", t: 0, delay: i * 0.01 });
      }
    }
  }

  /** Takes back the last letter's sand. */
  unpour(over: boolean) {
    this.wake();
    const last = this.pours.pop();
    if (!last) return;
    const v = over ? OVER : INK;
    let left = last.grains;
    // What's still falling goes first.
    for (let i = this.loose.length - 1; i >= 0 && left > 0; i--) {
      if (this.loose[i].kind !== "fall" || this.loose[i].v !== v) continue;
      this.loose.splice(i, 1);
      left--;
    }
    this.lift(last.col, left, v);
  }

  /** Back under the limit, no signal-colored grain may stay behind. */
  sweepOver() {
    this.loose = this.loose.filter((p) => p.kind !== "fall" || p.v !== OVER);
    this.lift(Math.floor(this.cols / 2), this.grid.filter((v) => v === OVER).length, OVER);
  }

  /** Every grain catches the wind toward the button, right side first. */
  blow() {
    const { cols, grain, grid } = this;
    this.clear();
    if (this.still) return;
    grid.forEach((v, i) => {
      if (!v) return;
      const c = i % cols;
      const r = Math.floor(i / cols);
      this.loose.push({ x: this.left + c * grain, y: this.top + r * grain, vx: 40 + Math.random() * 60, vy: -10 - Math.random() * 30, v, kind: "wind", t: 0, delay: (1 - c / cols) * 0.18 + Math.random() * 0.08 });
    });
  }

  private get ceiling() {
    return Math.ceil(this.rows * HEADROOM);
  }

  /** Puts a grain straight on top of a column. False when the column is full. */
  private settle(col: number, v: number) {
    for (let r = this.rows - 1; r >= this.ceiling; r--) {
      const i = r * this.cols + col;
      if (this.grid[i]) continue;
      this.grid[i] = v;
      return true;
    }
    return false;
  }

  private spill(x: number, v: number) {
    if (this.still) return;
    const side = x < this.left + (this.cols * this.grain) / 2 ? -1 : 1;
    this.loose.push({ x, y: this.top - this.grain, vx: side * (40 + Math.random() * 60), vy: -20 - Math.random() * 30, v, kind: "spill", t: 0, delay: 0 });
  }

  /** Lifts the topmost grains of one kind, starting at a column and working outward. */
  private lift(col: number, count: number, v: number) {
    const { cols, rows, grid, grain } = this;
    for (let spread = 0; spread < cols && count > 0; spread++) {
      for (const c of spread ? [col - spread, col + spread] : [col]) {
        if (c < 0 || c >= cols) continue;
        for (let r = 0; r < rows && count > 0; r++) {
          const i = r * cols + c;
          if (grid[i] !== v) continue;
          grid[i] = 0;
          count--;
          if (!this.still) this.loose.push({ x: this.left + c * grain, y: this.top + r * grain, vx: (Math.random() - 0.5) * 30, vy: -40 - Math.random() * 40, v, kind: "lift", t: 0, delay: 0 });
        }
      }
    }
  }

  /** One pass of falling sand, bottom up, switching direction each time so it doesn't drift. */
  private fall() {
    const { cols, rows, grid } = this;
    let moved = false;
    this.flip = !this.flip;
    for (let r = rows - 2; r >= 0; r--) {
      for (let k = 0; k < cols; k++) {
        const c = this.flip ? k : cols - 1 - k;
        const i = r * cols + c;
        if (!grid[i]) continue;
        const below = i + cols;
        let to = below;
        if (grid[below]) {
          // It only slides where there's a two-grain drop, so slopes stand steep and words leave dunes.
          const free = (d: number) => c + d >= 0 && c + d < cols && !grid[below + d] && (r + 2 >= rows || !grid[below + cols + d]);
          const sides = [-1, 1].filter(free);
          if (!sides.length) continue;
          to += sides[Math.floor(Math.random() * sides.length)];
        }
        grid[to] = grid[i];
        grid[i] = 0;
        moved = true;
      }
    }
    return moved;
  }

  /** Drops a falling grain into the grid just under the headroom, sliding toward lower ground if that peak is full. */
  private land(p: Particle) {
    const col = Math.max(0, Math.min(this.cols - 1, Math.round((p.x - this.left) / this.grain)));
    for (let spread = 0; spread <= 8; spread++) {
      for (const c of [col - spread, col + spread]) {
        const i = this.ceiling * this.cols + c;
        if (c < 0 || c >= this.cols || this.grid[i]) continue;
        this.grid[i] = p.v;
        return;
      }
    }
    this.spill(p.x, p.v);
  }

  private frame(dt: number) {
    const { grain } = this;
    const landed: Particle[] = [];
    this.loose = this.loose.filter((p) => {
      if (p.delay > 0) {
        p.delay -= dt;
        return true;
      }
      p.t += dt;
      if (p.kind === "wind") p.vx += 1500 * dt;
      p.vy += { fall: 1100, lift: -60, spill: 700, wind: -30 }[p.kind] * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      if (p.kind === "fall" && p.y >= this.top + this.ceiling * grain) return void landed.push(p);
      return p.t <= LIFE[p.kind];
    });
    landed.forEach((p) => this.land(p));
    const first = this.fall();
    const moved = this.fall() || first;

    const draw = begin(this.canvas);
    this.grid.forEach((v, i) => {
      if (v) draw(this.left + (i % this.cols) * grain, this.top + Math.floor(i / this.cols) * grain, grain, v === OVER, v === OVER ? 1 : 0.78);
    });
    for (const p of this.loose) {
      // Waiting for the wind, a grain stays where it lay. Waiting to fall, it isn't there yet.
      if (p.delay > 0 && p.kind !== "wind") continue;
      draw(p.x, p.y, grain, p.v === OVER, (p.v === OVER ? 1 : 0.78) * Math.max(0, 1 - p.t / LIFE[p.kind]));
    }
    return moved || this.loose.length > 0;
  }
}

const BAYER = [
  0, 32, 8, 40, 2, 34, 10, 42, 48, 16, 56, 24, 50, 18, 58, 26, 12, 44, 4, 36, 14, 46, 6, 38, 60, 28, 52, 20, 62, 30, 54, 22, 3,
  35, 11, 43, 1, 33, 9, 41, 51, 19, 59, 27, 49, 17, 57, 25, 15, 47, 7, 39, 13, 45, 5, 37, 63, 31, 55, 23, 61, 29, 53, 21,
].map((v) => (v + 0.5) / 64);
const DOT = 3;
const PITCH = 5;

/** A repeatable 0 to 1 value for a cell. */
function hash(x: number, y: number) {
  const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453;
  return n - Math.floor(n);
}

export class Cloud {
  still = false;
  private level = 0;
  private target = 0;
  private over = false;
  /** How far the wind has cleared it, or null when it isn't blowing. */
  private cleared: number | null = null;
  private born = new Map<number, number>();
  private loop = new Loop((dt, now) => this.frame(dt, now));
  wake = this.loop.wake;

  constructor(private canvas: HTMLCanvasElement) {}

  stop() {
    this.loop.stop();
  }

  /** How much of the limit is used, 0 to 1. More than 1 is over. */
  fill(used: number) {
    this.target = Math.min(used, 1);
    this.over = used > 1;
    this.wake();
  }

  blow() {
    this.cleared = 0;
    this.wake();
  }

  clear() {
    this.cleared = null;
    this.level = 0;
    this.born.clear();
    this.wake();
  }

  private frame(dt: number, now: number) {
    this.level = this.still ? this.target : this.level + (this.target - this.level) * Math.min(1, dt * 4);
    if (this.cleared !== null) this.cleared = Math.min(1.2, this.cleared + dt * 2);
    let moving = Math.abs(this.target - this.level) > 0.001 || (this.cleared !== null && this.cleared < 1.2);

    const width = this.canvas.offsetWidth;
    const height = this.canvas.offsetHeight;
    const cols = Math.ceil(width / PITCH);
    const rows = Math.ceil(height / PITCH);
    // A corner accent: it never grows past the right 45% and lower 70% of the card.
    const reach = this.level > 0.001 ? 0.25 + 0.75 * Math.pow(this.level, 0.9) : -1;
    const draw = begin(this.canvas);
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = c * PITCH;
        const y = r * PITCH;
        const dither = BAYER[(r % 8) * 8 + (c % 8)];
        const noise = hash(Math.floor(c / 6), Math.floor(r / 6)) * 0.7 + hash(Math.floor(c / 2) + 99, Math.floor(r / 2) + 7) * 0.3;
        const distance = Math.hypot((width - x) / (width * 0.45), (height - y) / (height * 0.7));
        const strength = Math.min(0.85, (reach - distance + (noise - 0.5) * 0.45) / 0.3);
        const blown = this.cleared !== null && dither * 0.5 + (1 - c / cols) * 0.5 < this.cleared;
        const cell = r * 1000 + c;
        if (strength <= dither || blown) {
          this.born.delete(cell);
          continue;
        }
        if (!this.born.has(cell)) this.born.set(cell, now);
        const age = this.still ? 1 : Math.min(1, (now - this.born.get(cell)!) / 350);
        if (age < 1) moving = true;
        draw(x, y, DOT, this.over, (this.over ? 0.16 : 0.1) * age);
      }
    }
    return moving;
  }
}
