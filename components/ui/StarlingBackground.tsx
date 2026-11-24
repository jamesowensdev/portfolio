"use client";

import { useEffect, useRef } from "react";
import { Flock, targetCount, type Pointer } from "@/lib/flock";
import SkyScene, { Grain, type ScrollProgress } from "@/components/ui/SkyScene";

/**
 * Home-page background: the golden-hour sky plus a murmuration of starlings
 * that scatters from the pointer. Only mounted on the home route (see
 * BackgroundSwitch), so nothing here runs on other pages. The sky and its
 * scroll parallax live in SkyScene, which also eases the shared progress.
 */

type Shade = readonly [number, number, number, number]; // r, g, b, alpha

// Near-black silhouettes. Loose, distant birds are a little lighter and
// violet; the packed core is the deepest black.
const SHADES: readonly Shade[] = [
  [66, 44, 96, 0.8], // sparse / distant
  [38, 24, 62, 0.9], // mid density
  [18, 10, 34, 0.95], // dense core
  [6, 3, 14, 1], // startled
];
const SHADE_CSS = SHADES.map(
  ([r, g, b, a]) => `rgba(${r}, ${g}, ${b}, ${a})`,
);

// How far (as a share of viewport height) the flock drifts over a full scroll
const FLOCK_PARALLAX = 0.1;

export default function StarlingBackground() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Scroll progress (0-1), shared with SkyScene which listens for scrolling
  // and eases it; the flock reads it to drift with the parallax.
  const scroll = useRef<ScrollProgress>({ target: 0, current: 0 });

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 1.5);

    const setSize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
    };
    setSize();

    const flock = new Flock(width, height, targetCount(width, height));
    const pointer: Pointer = { x: -1000, y: -1000, active: false };

    // Half-wingspan in px, scaled gently with screen size
    const halfSpan = () =>
      Math.max(5.5, Math.min(8.5, Math.min(width, height) / 125));

    const flockShift = () => -scroll.current.current * height * FLOCK_PARALLAX;

    const draw = () => {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, width, height);
      // the flock drifts up slightly as the page scrolls
      ctx.setTransform(dpr, 0, 0, dpr, 0, flockShift() * dpr);

      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = 1.8;

      const { x, y, vx, vy, panic, neighbours, phase, depth } = flock;
      const n = flock.active;
      const base = halfSpan();

      // shade relative to the flock's average crowding so there is always a
      // visible spread across the shades
      let total = 0;
      for (let i = 0; i < n; i++) total += neighbours[i];
      const mean = total / n || 1;
      const buckets: number[][] = [[], [], [], []];
      for (let i = 0; i < n; i++) {
        let b: number;
        if (panic[i] > 0.3) b = 3;
        else {
          const d = neighbours[i];
          b = d < mean * 0.75 ? 0 : d < mean * 1.25 ? 1 : 2;
          // distant birds read a shade lighter (atmospheric haze)
          if (depth[i] < 0.3 && b > 0) b -= 1;
        }
        buckets[b].push(i);
      }

      for (let b = 0; b < 4; b++) {
        const list = buckets[b];
        if (list.length === 0) continue;
        ctx.strokeStyle = SHADE_CSS[b];
        ctx.beginPath();
        for (const i of list) {
          // Side-on bird: two curved wings meeting at the body, flapping up
          // and down, swept back from the direction of travel and tilted
          // with climb/dive.
          const dir = vx[i] >= 0 ? 1 : -1;
          const tilt = dir * Math.atan2(vy[i], Math.abs(vx[i])) * 0.6;
          const ct = Math.cos(tilt);
          const st = Math.sin(tilt);
          const L = base * (0.8 + 0.5 * depth[i]);
          const wing = Math.sin(phase[i]) * 0.8 + 0.2; // radians above horizontal
          const tipX = Math.cos(wing) * L;
          const tipY = -Math.sin(wing) * L;
          const sweep = -dir * L * 0.22;
          const arch = L * 0.22;

          // glyph-space points (gx right, gy down), then rotate by tilt
          const lx = -tipX + sweep;
          const rx = tipX + sweep;
          const clx = -tipX * 0.5 + sweep * 0.5;
          const crx = tipX * 0.5 + sweep * 0.5;
          const cy = tipY * 0.5 - arch;

          const px = x[i];
          const py = y[i];
          ctx.moveTo(px + lx * ct - tipY * st, py + lx * st + tipY * ct);
          ctx.quadraticCurveTo(
            px + clx * ct - cy * st,
            py + clx * st + cy * ct,
            px,
            py,
          );
          ctx.quadraticCurveTo(
            px + crx * ct - cy * st,
            py + crx * st + cy * ct,
            px + rx * ct - tipY * st,
            py + rx * st + tipY * ct,
          );
        }
        ctx.stroke();
      }
    };

    // --- reduced motion: settle the flock once and draw a still frame ------
    if (reducedMotion) {
      for (let i = 0; i < 500; i++) flock.step(1, null);
      draw();
      const onResize = () => {
        setSize();
        flock.resize(width, height);
        draw();
      };
      window.addEventListener("resize", onResize);
      return () => window.removeEventListener("resize", onResize);
    }

    // let the flock organise itself before the first visible frame
    for (let i = 0; i < 240; i++) flock.step(1, null);

    // --- pointer / touch = the predator ------------------------------------
    // (screen position -> flock space, undoing the parallax drift)
    const setPointer = (cx: number, cy: number) => {
      pointer.x = cx;
      pointer.y = cy - flockShift();
      pointer.active = true;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType === "touch") return; // handled by touch events
      setPointer(e.clientX, e.clientY);
    };
    const onLeave = () => {
      pointer.active = false;
    };
    const onTouch = (e: TouchEvent) => {
      const t = e.touches[0];
      if (t) setPointer(t.clientX, t.clientY);
    };
    const onTouchEnd = () => {
      pointer.active = false;
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.documentElement.addEventListener("mouseleave", onLeave);
    window.addEventListener("blur", onLeave);
    window.addEventListener("touchstart", onTouch, { passive: true });
    window.addEventListener("touchmove", onTouch, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    window.addEventListener("touchcancel", onTouchEnd, { passive: true });

    const onResize = () => {
      setSize();
      flock.resize(width, height);
    };
    window.addEventListener("resize", onResize);

    // --- animation loop ----------------------------------------------------
    let raf = 0;
    let last = 0;
    let slowFrames = 0;
    let frames = 0;

    const frame = (now: number) => {
      const dt = last ? Math.min((now - last) / 16.667, 2.5) : 1;
      const elapsed = now - last;
      last = now;

      flock.step(dt, pointer);
      draw();

      // Shed birds on slow devices (frame time well above 30fps budget)
      frames++;
      if (elapsed > 36) slowFrames++;
      if (frames >= 90) {
        if (slowFrames > 30 && flock.active > 200) {
          flock.active = Math.max(200, Math.floor(flock.active * 0.8));
        }
        frames = 0;
        slowFrames = 0;
      }

      raf = requestAnimationFrame(frame);
    };

    const start = () => {
      if (raf) return;
      last = 0;
      raf = requestAnimationFrame(frame);
    };
    const stop = () => {
      cancelAnimationFrame(raf);
      raf = 0;
    };
    const onVisibility = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVisibility);
    start();

    return () => {
      stop();
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pointermove", onPointerMove);
      document.documentElement.removeEventListener("mouseleave", onLeave);
      window.removeEventListener("blur", onLeave);
      window.removeEventListener("touchstart", onTouch);
      window.removeEventListener("touchmove", onTouch);
      window.removeEventListener("touchend", onTouchEnd);
      window.removeEventListener("touchcancel", onTouchEnd);
      window.removeEventListener("resize", onResize);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="fixed inset-0 w-full h-full overflow-hidden bg-[#050214] z-0 pointer-events-none"
    >
      <SkyScene variant="home" progress={scroll} />

      {/* The murmuration */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

      <Grain />
    </div>
  );
}
