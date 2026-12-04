/**
 * "Thanos snap" dust effect.
 *
 * Every element marked with `data-dust` is split into words. As the page is
 * scrolled down, an invisible "dust front" (a horizontal line at FRONT of the
 * viewport height) moves through the text. Each text line it crosses dissolves
 * from left to right, and the erased pixels turn into particles that drift up
 * and to the right. Dissolving is one-way: scrolling back never restores text.
 */

/** Position of the dust front, as a fraction of viewport height from the top. */
export const FRONT = 0.27;
/** Minimum scroll distance (fraction of viewport height) to sweep one line. */
const MIN_SWEEP = 0.1;
/** Hard cap on live particles, to keep frames cheap. */
const MAX_PARTICLES = 9000;

type Snapshot = { data: Uint8ClampedArray; w: number; h: number };

type Word = {
  el: HTMLElement;
  left: number;
  top: number;
  width: number;
  height: number;
  /** Dissolved part of the word, 0..1 from the left. */
  frac: number;
  snapshot?: Snapshot;
};

type Line = {
  top: number;
  left: number;
  right: number;
  height: number;
  frac: number;
  /** Document Y the front must reach before this line starts dissolving. */
  start: number;
  /** Scroll distance over which the line dissolves. */
  sweep: number;
  words: Word[];
};

type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  delay: number;
  size: number;
  seed: number;
  color: string;
};

const WORD_CLASS = "dust-word";

/** Wrap every word of the element's text in an inline-block span (idempotent). */
const splitIntoWords = (root: HTMLElement) => {
  if (root.dataset.dustReady) return;
  root.dataset.dustReady = "1";

  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  const textNodes: Text[] = [];
  while (walker.nextNode()) textNodes.push(walker.currentNode as Text);

  for (const node of textNodes) {
    const parts = (node.textContent ?? "").split(/(\s+)/);
    const frag = document.createDocumentFragment();
    for (const part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        frag.appendChild(document.createTextNode(part));
      } else {
        const span = document.createElement("span");
        span.className = WORD_CLASS;
        span.style.display = "inline-block";
        span.textContent = part;
        frag.appendChild(span);
      }
    }
    node.replaceWith(frag);
  }
};

export class ThanosDust {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private lines: Line[] = [];
  private particles: Particle[] = [];
  private raf = 0;
  private lastTime = 0;
  private lastFront = -1;
  private reducedMotion: boolean;
  private destroyed = false;

  constructor() {
    this.canvas = document.createElement("canvas");
    Object.assign(this.canvas.style, {
      position: "fixed",
      inset: "0",
      width: "100%",
      height: "100%",
      pointerEvents: "none",
      zIndex: "10",
    });
    document.body.appendChild(this.canvas);
    this.ctx = this.canvas.getContext("2d")!;
    this.reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    document
      .querySelectorAll<HTMLElement>("[data-dust]")
      .forEach(splitIntoWords);

    this.resizeCanvas();
    this.measure();
    window.addEventListener("resize", this.onResize);
    // Text metrics change once web fonts arrive.
    document.fonts?.ready.then(() => {
      if (this.destroyed) return;
      this.measure();
      for (const line of this.lines)
        for (const word of line.words) word.snapshot = undefined;
    });

    this.raf = requestAnimationFrame(this.tick);
  }

  /** Bring all text back and clear the dust. */
  reset() {
    this.particles = [];
    this.lastFront = -1;
    for (const line of this.lines) {
      line.frac = 0;
      for (const word of line.words) {
        word.frac = 0;
        this.applyWordStyle(word);
      }
    }
  }

  destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.raf);
    window.removeEventListener("resize", this.onResize);
    this.canvas.remove();
  }

  private onResize = () => {
    this.resizeCanvas();
    this.measure();
  };

  private resizeCanvas() {
    const dpr = window.devicePixelRatio || 1;
    this.canvas.width = Math.round(window.innerWidth * dpr);
    this.canvas.height = Math.round(window.innerHeight * dpr);
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  /** Read word positions (document coordinates) and group them into lines. */
  private measure() {
    const previous = new Map<HTMLElement, number>();
    for (const line of this.lines)
      for (const word of line.words) previous.set(word.el, word.frac);

    const lines: Line[] = [];
    const sx = window.scrollX;
    const sy = window.scrollY;

    document.querySelectorAll<HTMLElement>("[data-dust]").forEach((root) => {
      let current: Line | null = null;
      root.querySelectorAll<HTMLElement>(`.${WORD_CLASS}`).forEach((el) => {
        const r = el.getBoundingClientRect();
        const word: Word = {
          el,
          left: r.left + sx,
          top: r.top + sy,
          width: r.width,
          height: r.height,
          frac: previous.get(el) ?? 0,
        };
        if (!current || word.top > current.top + current.height / 2) {
          current = {
            top: word.top,
            left: word.left,
            right: word.left + word.width,
            height: word.height,
            frac: 0,
            start: 0,
            sweep: 0,
            words: [],
          };
          lines.push(current);
        }
        current.words.push(word);
        current.left = Math.min(current.left, word.left);
        current.right = Math.max(current.right, word.left + word.width);
        current.height = Math.max(current.height, word.height);
      });
    });

    // Restore line progress from the words that were already dissolved.
    for (const line of lines) {
      const span = line.right - line.left || 1;
      for (const word of line.words) {
        if (word.frac > 0) {
          const x = word.left + word.frac * word.width;
          line.frac = Math.max(line.frac, (x - line.left) / span);
        }
      }
    }

    lines.sort((a, b) => a.top - b.top);

    // Strictly one line at a time: a line waits until the previous one is gone.
    const minSweep = window.innerHeight * MIN_SWEEP;
    let prevEnd = -Infinity;
    for (const line of lines) {
      line.sweep = Math.max(line.height, minSweep);
      line.start = Math.max(line.top, prevEnd);
      prevEnd = line.start + line.sweep;
    }

    this.lines = lines;
    this.lastFront = -1;
  }

  private tick = (time: number) => {
    const dt = this.lastTime ? Math.min((time - this.lastTime) / 1000, 0.05) : 0;
    this.lastTime = time;

    const front = window.scrollY + window.innerHeight * FRONT;
    if (front !== this.lastFront) {
      this.advance(front);
      this.lastFront = front;
    }
    this.draw(dt);

    this.raf = requestAnimationFrame(this.tick);
  };

  /** Dissolve every line the front has reached. Never goes backwards. */
  private advance(front: number) {
    for (const line of this.lines) {
      if (line.start >= front) break;
      if (line.frac >= 1) continue;

      const frac = Math.min(1, (front - line.start) / line.sweep);
      if (frac <= line.frac) continue;
      line.frac = frac;

      const edge = line.left + frac * (line.right - line.left);
      for (const word of line.words) {
        const wordFrac = Math.max(
          0,
          Math.min(1, (edge - word.left) / (word.width || 1)),
        );
        if (wordFrac <= word.frac) continue;
        this.emit(word, word.frac, wordFrac);
        word.frac = wordFrac;
        this.applyWordStyle(word);
      }
    }
  }

  private applyWordStyle(word: Word) {
    const { style } = word.el;
    if (word.frac <= 0) {
      style.clipPath = "";
      style.visibility = "";
    } else if (word.frac >= 1) {
      style.visibility = "hidden";
    } else {
      // Generous negative insets so glyph overhangs are not cut off.
      const cut = (word.frac * word.width).toFixed(1);
      style.clipPath = `inset(-50% -50% -50% ${cut}px)`;
      style.visibility = "";
    }
  }

  /** Render the word into an offscreen canvas so its pixels can become dust. */
  private snapshot(word: Word): Snapshot {
    if (word.snapshot) return word.snapshot;
    const w = Math.max(1, Math.ceil(word.width));
    const h = Math.max(1, Math.ceil(word.height));
    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const c = off.getContext("2d", { willReadFrequently: true })!;
    const cs = getComputedStyle(word.el);
    c.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    c.fillStyle = "#000";
    const text = word.el.textContent ?? "";
    const m = c.measureText(text);
    const ascent = m.fontBoundingBoxAscent ?? parseFloat(cs.fontSize) * 0.8;
    const descent = m.fontBoundingBoxDescent ?? parseFloat(cs.fontSize) * 0.2;
    c.fillText(text, 0, (h - (ascent + descent)) / 2 + ascent);
    word.snapshot = { data: c.getImageData(0, 0, w, h).data, w, h };
    return word.snapshot;
  }

  /** Turn the pixels between two fractions of a word into particles. */
  private emit(word: Word, from: number, to: number) {
    if (this.reducedMotion) return;
    const snap = this.snapshot(word);
    const color = getComputedStyle(word.el).color;
    const fontSize = parseFloat(getComputedStyle(word.el).fontSize) || 16;
    const step = Math.max(2, Math.round(fontSize / 28));
    const x0 = Math.floor((from * snap.w) / step) * step;
    const x1 = Math.ceil(to * snap.w);

    for (let x = x0; x < x1; x += step) {
      for (let y = 0; y < snap.h; y += step) {
        if (snap.data[(y * snap.w + x) * 4 + 3] < 110) continue;
        if (this.particles.length >= MAX_PARTICLES) this.particles.shift();
        this.particles.push({
          x: word.left + x,
          y: word.top + y,
          vx: 15 + Math.random() * 55,
          vy: -(8 + Math.random() * 40),
          age: 0,
          life: 1.3 + Math.random() * 1.6,
          delay: Math.random() * 0.25,
          size: step * (0.6 + Math.random() * 0.6),
          seed: Math.random() * Math.PI * 2,
          color,
        });
      }
    }
  }

  private draw(dt: number) {
    const { ctx } = this;
    ctx.clearRect(0, 0, window.innerWidth, window.innerHeight);
    if (!this.particles.length) return;

    const sx = window.scrollX;
    const sy = window.scrollY;
    const alive: Particle[] = [];
    let fill = "";

    for (const p of this.particles) {
      if (p.delay > 0) {
        p.delay -= dt;
      } else {
        p.age += dt;
        if (p.age >= p.life) continue;
        // Wind pushes the dust up and to the right, with a little swirl.
        p.vx += (40 + Math.sin(p.seed + p.age * 4) * 30) * dt;
        p.vy -= (25 + Math.cos(p.seed + p.age * 3) * 15) * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
      alive.push(p);

      const t = p.age / p.life;
      ctx.globalAlpha = Math.max(0, 1 - t * t);
      if (p.color !== fill) {
        fill = p.color;
        ctx.fillStyle = fill;
      }
      const size = p.size * (1 - t * 0.5);
      ctx.fillRect(p.x - sx, p.y - sy, size, size);
    }

    ctx.globalAlpha = 1;
    this.particles = alive;
  }
}
