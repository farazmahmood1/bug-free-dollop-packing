"use client";

import { useEffect, useRef } from "react";

const TILT = 0.2;
const rad = Math.PI / 180;

/** Fixed specks on and around the globe: latitude, longitude, distance from centre, size. */
const specks = Array.from({ length: 26 }, (_, i) => ({
  lat: ((i * 47) % 150) - 75,
  lon: (i * 137.5) % 360,
  far: 1 + ((i * 7) % 5) * 0.035,
  size: 1 + ((i * 5) % 4) * 0.55,
}));

/** Slowly turning wireframe globe. Stands still for visitors who prefer reduced motion. */
export function Globe({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    let frame = 0;
    let spin = 20;
    let last = 0;

    const point = (lat: number, lon: number, r: number) => {
      const y = Math.sin(lat * rad);
      const x = Math.cos(lat * rad) * Math.sin((lon + spin) * rad);
      const z = Math.cos(lat * rad) * Math.cos((lon + spin) * rad);
      return { x: x * r, y: -(y * Math.cos(TILT) - z * Math.sin(TILT)) * r, front: y * Math.sin(TILT) + z * Math.cos(TILT) > 0 };
    };

    const draw = () => {
      const w = canvas.width;
      const r = w * 0.44;
      const px = w / canvas.clientWidth;
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, w, w);
      ctx.translate(w / 2, w / 2);
      ctx.fillStyle = ctx.strokeStyle = "#1c1b19";
      ctx.lineWidth = px * 0.9;

      const line = (points: ReturnType<typeof point>[]) => {
        for (const front of [false, true]) {
          ctx.globalAlpha = front ? 0.75 : 0.25;
          ctx.beginPath();
          for (let i = 1; i < points.length; i++) {
            if (points[i].front !== front) continue;
            ctx.moveTo(points[i - 1].x, points[i - 1].y);
            ctx.lineTo(points[i].x, points[i].y);
          }
          ctx.stroke();
        }
      };
      const steps = Array.from({ length: 73 }, (_, i) => i * 5);
      for (let lon = 0; lon < 360; lon += 30) line(steps.slice(0, 37).map((a) => point(a - 90, lon, r)));
      for (const lat of [-60, -30, 0, 30, 60]) line(steps.map((a) => point(lat, a, r)));

      ctx.globalAlpha = 0.75;
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();

      for (const s of specks) {
        const p = point(s.lat, s.lon, r * s.far);
        ctx.globalAlpha = p.front ? 1 : 0.35;
        ctx.beginPath();
        ctx.arc(p.x, p.y, s.size * px, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const tick = (now: number) => {
      spin += Math.min(now - last, 50) * 0.008;
      last = now;
      draw();
      frame = requestAnimationFrame(tick);
    };

    const still = matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const run = () => {
      cancelAnimationFrame(frame);
      if (visible && !still.matches) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    };
    const size = new ResizeObserver(() => {
      canvas.width = canvas.height = Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2));
      if (canvas.width) draw();
    });
    const seen = new IntersectionObserver(([e]) => {
      visible = e.isIntersecting;
      run();
    });
    size.observe(canvas);
    seen.observe(canvas);
    still.addEventListener("change", run);
    return () => {
      cancelAnimationFrame(frame);
      size.disconnect();
      seen.disconnect();
      still.removeEventListener("change", run);
    };
  }, []);

  return <canvas ref={ref} aria-hidden className={`aspect-square ${className ?? ""}`} />;
}
