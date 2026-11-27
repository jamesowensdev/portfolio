/**
 * A small boids engine tuned to look like a starling murmuration.
 *
 * Each bird follows the three classic rules (separation, alignment,
 * cohesion) plus:
 *  - a soft "leash" to a slowly roaming roost point, so the flock sweeps
 *    around the screen as one body rather than dispersing or collapsing
 *  - a flee response to a pointer (the "raptor"), which also puts nearby
 *    birds into a short-lived "panic" state
 *  - panic that spreads to neighbours, producing the ripple of
 *    turning/speeding waves seen in real flocks
 *
 * Pure logic, no DOM: the canvas component drives it and draws it.
 */

export type Pointer = { x: number; y: number; active: boolean };

const PERCEPTION = 90; // neighbour radius (px)
const SEPARATION = 38; // personal space (px)
const MAX_SPEED = 2.9; // px per 60fps frame
const MIN_SPEED = 1.5;
const MAX_FORCE = 0.1;

const ALIGN_W = 0.18;
const COHESION_W = 0.004;
const SEPARATION_W = 1.4;
const LEASH_W = 0.05; // reels stragglers back towards the roost
const WANDER_W = 0.012;

const FLEE_RADIUS = 170;
const FLEE_FORCE = 0.85;
const PANIC_DECAY = 0.955;
const PANIC_SPREAD = 0.88; // how much of a neighbour's panic is caught
const PANIC_CATCH = 0.14; // how fast it is caught (keeps the wave front slow)

/** Birds that should be on screen for a given viewport. */
export function targetCount(width: number, height: number): number {
  const n = Math.round((width * height) / 1200);
  return Math.max(320, Math.min(1100, n));
}

export class Flock {
  readonly capacity: number;
  /** Birds currently simulated and drawn (can be lowered to save frame time). */
  active: number;

  width: number;
  height: number;

  readonly x: Float32Array;
  readonly y: Float32Array;
  readonly vx: Float32Array;
  readonly vy: Float32Array;
  readonly panic: Float32Array;
  /** Wing-beat phase (radians). */
  readonly phase: Float32Array;
  /** Fixed per-bird depth 0-1: nearer birds are drawn a little bigger. */
  readonly depth: Float32Array;
  /** Number of neighbours each bird sensed last step (0-255). */
  readonly neighbours: Uint8Array;

  private readonly panicNext: Float32Array;
  private readonly next: Int32Array;
  private head: Int32Array;
  private cols = 0;
  private rows = 0;
  private time = 0;

  constructor(width: number, height: number, count: number) {
    this.capacity = count;
    this.active = count;
    this.width = width;
    this.height = height;

    this.x = new Float32Array(count);
    this.y = new Float32Array(count);
    this.vx = new Float32Array(count);
    this.vy = new Float32Array(count);
    this.panic = new Float32Array(count);
    this.panicNext = new Float32Array(count);
    this.phase = new Float32Array(count);
    this.depth = new Float32Array(count);
    this.neighbours = new Uint8Array(count);
    this.next = new Int32Array(count);
    this.head = new Int32Array(0);

    // Start as a loose cloud near the centre, all heading roughly one way
    const baseHeading = Math.random() * Math.PI * 2;
    const r = Math.min(width, height) * 0.25;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2;
      const d = Math.sqrt(Math.random()) * r;
      this.x[i] = width / 2 + Math.cos(a) * d;
      this.y[i] = height / 2 + Math.sin(a) * d;
      const h = baseHeading + (Math.random() - 0.5) * 1.2;
      const s = MIN_SPEED + Math.random() * (MAX_SPEED - MIN_SPEED);
      this.vx[i] = Math.cos(h) * s;
      this.vy[i] = Math.sin(h) * s;
    }
    for (let i = 0; i < count; i++) {
      this.phase[i] = Math.random() * Math.PI * 2;
      this.depth[i] = Math.random();
    }
    this.rebuildGridShape();
  }

  resize(width: number, height: number) {
    const sx = width / this.width;
    const sy = height / this.height;
    for (let i = 0; i < this.capacity; i++) {
      this.x[i] *= sx;
      this.y[i] *= sy;
    }
    this.width = width;
    this.height = height;
    this.rebuildGridShape();
  }

  private rebuildGridShape() {
    this.cols = Math.ceil(this.width / PERCEPTION) + 1;
    this.rows = Math.ceil(this.height / PERCEPTION) + 1;
    this.head = new Int32Array(this.cols * this.rows);
  }

  /**
   * One roost point wanders on a slow, smooth path. Every bird is gently
   * leashed to it, so the whole flock sweeps around as a single body with a
   * consistent shape.
   */
  private roost() {
    const t = this.time;
    const w = this.width;
    const h = this.height;
    return {
      x: w * (0.5 + 0.24 * Math.sin(t * 0.0042) + 0.07 * Math.sin(t * 0.0098 + 1.3)),
      y: h * (0.5 + 0.22 * Math.sin(t * 0.0033 + 0.7) + 0.05 * Math.sin(t * 0.0083)),
      radius: Math.max(
        220 * Math.max(0.55, Math.min(1, Math.min(w, h) / 700)),
        Math.min(w, h) * 0.34,
      ),
    };
  }

  /** Advance the flock. `dt` is in 60fps frames (1 = one 60fps frame). */
  step(dt: number, pointer: Pointer | null) {
    const n = this.active;
    const { x, y, vx, vy, panic, panicNext, neighbours, next, head } = this;
    const { cols, rows, width, height } = this;

    this.time += dt;
    const roost = this.roost();
    const P2 = PERCEPTION * PERCEPTION;
    const S2 = SEPARATION * SEPARATION;
    // Screen-scale factor: the scare radius and screen margin are fixed pixel
    // values tuned for desktop, which are far too large on a phone.
    const k = Math.max(0.55, Math.min(1, Math.min(width, height) / 700));
    const M = 110 * k; // soft screen margin

    // --- spatial hash -----------------------------------------------------
    head.fill(-1);
    for (let i = 0; i < n; i++) {
      const cx = Math.min(cols - 1, Math.max(0, (x[i] / PERCEPTION) | 0));
      const cy = Math.min(rows - 1, Math.max(0, (y[i] / PERCEPTION) | 0));
      const c = cy * cols + cx;
      next[i] = head[c];
      head[c] = i;
    }

    const fleeing = pointer && pointer.active;
    const fleeRadius = FLEE_RADIUS * k;
    const FR2 = fleeRadius * fleeRadius;

    for (let i = 0; i < n; i++) {
      const xi = x[i];
      const yi = y[i];
      const cx = Math.min(cols - 1, Math.max(0, (xi / PERCEPTION) | 0));
      const cy = Math.min(rows - 1, Math.max(0, (yi / PERCEPTION) | 0));

      let count = 0;
      let sumVx = 0;
      let sumVy = 0;
      let sumDx = 0;
      let sumDy = 0;
      let sepX = 0;
      let sepY = 0;
      let nearbyPanic = 0;

      for (let gy = Math.max(0, cy - 1); gy <= Math.min(rows - 1, cy + 1); gy++) {
        for (let gx = Math.max(0, cx - 1); gx <= Math.min(cols - 1, cx + 1); gx++) {
          let j = head[gy * cols + gx];
          while (j >= 0) {
            if (j !== i) {
              const dx = x[j] - xi;
              const dy = y[j] - yi;
              const d2 = dx * dx + dy * dy;
              if (d2 < P2) {
                count++;
                sumVx += vx[j];
                sumVy += vy[j];
                sumDx += dx;
                sumDy += dy;
                if (panic[j] > nearbyPanic) nearbyPanic = panic[j];
                if (d2 < S2 && d2 > 0.0001) {
                  sepX -= dx / d2;
                  sepY -= dy / d2;
                }
              }
            }
            j = next[j];
          }
        }
      }

      neighbours[i] = count > 255 ? 255 : count;

      const pan = panic[i];
      let fx = 0;
      let fy = 0;

      if (count > 0) {
        // alignment: match neighbours' velocity
        fx += (sumVx / count - vx[i]) * ALIGN_W;
        fy += (sumVy / count - vy[i]) * ALIGN_W;
        // cohesion: drift towards neighbours' centre (weaker when panicking)
        const coh = COHESION_W * (1 - 0.85 * pan);
        fx += (sumDx / count) * coh;
        fy += (sumDy / count) * coh;
      }

      fx += sepX * SEPARATION_W;
      fy += sepY * SEPARATION_W;

      // soft leash to the roaming roost
      const rx = roost.x - xi;
      const ry = roost.y - yi;
      const rd = Math.sqrt(rx * rx + ry * ry) || 1;
      if (rd > roost.radius) {
        const k = ((rd - roost.radius) / roost.radius) * LEASH_W;
        fx += (rx / rd) * k;
        fy += (ry / rd) * k;
      }

      // a little individual wander
      fx += (Math.random() - 0.5) * WANDER_W;
      fy += (Math.random() - 0.5) * WANDER_W;

      // limit flocking force
      const fm = Math.sqrt(fx * fx + fy * fy);
      if (fm > MAX_FORCE) {
        fx = (fx / fm) * MAX_FORCE;
        fy = (fy / fm) * MAX_FORCE;
      }

      // keep on screen (applied after the clamp so it always wins)
      if (xi < M) fx += ((M - xi) / M) ** 2 * 0.25;
      else if (xi > width - M) fx -= ((xi - (width - M)) / M) ** 2 * 0.25;
      if (yi < M) fy += ((M - yi) / M) ** 2 * 0.25;
      else if (yi > height - M) fy -= ((yi - (height - M)) / M) ** 2 * 0.25;

      // pointer = predator: flee, and panic
      let newPanic = pan * Math.pow(PANIC_DECAY, dt);
      const caught = nearbyPanic * PANIC_SPREAD;
      if (caught > newPanic) newPanic += (caught - newPanic) * Math.min(1, PANIC_CATCH * dt);
      if (fleeing) {
        const dx = xi - pointer.x;
        const dy = yi - pointer.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < FR2) {
          const d = Math.sqrt(d2) || 1;
          const f = 1 - d / fleeRadius;
          const push = f * f * FLEE_FORCE;
          fx += (dx / d) * push;
          fy += (dy / d) * push;
          if (f > newPanic) newPanic = f;
        }
      }
      panicNext[i] = newPanic;

      // integrate
      let nvx = vx[i] + fx * dt;
      let nvy = vy[i] + fy * dt;
      const sp = Math.sqrt(nvx * nvx + nvy * nvy) || 0.0001;
      const maxS = MAX_SPEED * (1 + newPanic * 0.9);
      const target = sp > maxS ? maxS : sp < MIN_SPEED ? MIN_SPEED : sp;
      nvx = (nvx / sp) * target;
      nvy = (nvy / sp) * target;
      vx[i] = nvx;
      vy[i] = nvy;
    }

    for (let i = 0; i < n; i++) {
      panic[i] = panicNext[i];
      x[i] += vx[i] * dt;
      y[i] += vy[i] * dt;
      // wing beat: faster when flying fast or startled
      const sp = Math.sqrt(vx[i] * vx[i] + vy[i] * vy[i]);
      let ph = this.phase[i] + dt * (0.22 + sp * 0.05) * (1 + panic[i] * 1.2);
      if (ph > 6.2832) ph -= 6.2832;
      this.phase[i] = ph;
    }
  }
}
