"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

export interface SignalEvent {
  id: string;
  title: string;
  priority: string; // LOW | MEDIUM | HIGH | URGENT
  type: string;
  ago: string;
}

const AMP: Record<string, number> = { URGENT: 1, HIGH: 0.78, MEDIUM: 0.55, LOW: 0.36 };

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

function cssHsl(el: Element, name: string, alpha = 1) {
  const v = getComputedStyle(el).getPropertyValue(name).trim();
  if (!v) return `rgba(255,255,255,${alpha})`;
  const [h, s, l] = v.split(/\s+/);
  return `hsla(${h}, ${s}, ${l}, ${alpha})`;
}

/**
 * The ResQConnect signature: a live seismograph strip.
 * Each spike is a real active alert; a scan head sweeps across and
 * "excites" each event as it passes. Hover / focus a spike to read it.
 */
export function Seismograph({
  events,
  className,
}: {
  events: SignalEvent[];
  className?: string;
}) {
  const wrapRef = React.useRef<HTMLDivElement>(null);
  const canvasRef = React.useRef<HTMLCanvasElement>(null);
  const [active, setActive] = React.useState<number | null>(null);
  const activeRef = React.useRef<number | null>(null);
  activeRef.current = active;

  // Spread events across the strip with a little deterministic jitter
  const positions = React.useMemo(() => {
    const n = events.length;
    return events.map((e, i) => {
      const base = n === 1 ? 0.5 : 0.14 + (i / (n - 1)) * 0.72;
      return Math.min(0.9, Math.max(0.1, base + (hash(e.id) - 0.5) * 0.06));
    });
  }, [events]);

  React.useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    const start = performance.now();
    let colors = {
      line: "", lineDim: "", signal: "", signalSoft: "", grid: "",
    };

    const readColors = () => {
      colors = {
        line: cssHsl(wrap, "--ink-foreground", 0.55),
        lineDim: cssHsl(wrap, "--ink-foreground", 0.16),
        signal: cssHsl(wrap, "--primary", 1),
        signalSoft: cssHsl(wrap, "--primary", 0.22),
        grid: cssHsl(wrap, "--ink-foreground", 0.07),
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = wrap.clientWidth;
      h = wrap.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      readColors();
    };

    const yAt = (x: number, t: number, head: number) => {
      const mid = h * 0.56;
      // calm background tremor
      let y =
        Math.sin(x * 0.045 + t * 1.7) * 1.6 +
        Math.sin(x * 0.11 - t * 2.3) * 1.1 +
        Math.sin(x * 0.27 + t * 5.1) * 0.6;
      // event bursts
      for (let i = 0; i < positions.length; i++) {
        const ex = positions[i] * w;
        const d = x - ex;
        const width = 26 + AMP[events[i].priority] * 22;
        const env = Math.exp(-(d * d) / (2 * width * width));
        if (env < 0.002) continue;
        const near = Math.exp(-Math.pow((head - ex) / 90, 2)); // scan head excites the event
        const hover = activeRef.current === i ? 0.35 : 0;
        const amp = (AMP[events[i].priority] || 0.4) * h * 0.36 * (0.55 + near * 0.45 + hover);
        y += Math.sin(d * 0.42 + t * 9) * amp * env;
      }
      return mid + y;
    };

    const draw = (now: number) => {
      const t = reduce ? 0 : (now - start) / 1000;
      const period = Math.max(6, w / 140);
      const head = reduce ? w * 0.82 : ((t % period) / period) * (w + 160) - 80;
      ctx.clearRect(0, 0, w, h);

      // time grid
      ctx.strokeStyle = colors.grid;
      ctx.lineWidth = 1;
      for (let gx = 0; gx < w; gx += 48) {
        ctx.beginPath();
        ctx.moveTo(gx + 0.5, 0);
        ctx.lineTo(gx + 0.5, h);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.moveTo(0, h * 0.56 + 0.5);
      ctx.lineTo(w, h * 0.56 + 0.5);
      ctx.stroke();

      // dim full trace
      ctx.lineWidth = 1.25;
      ctx.strokeStyle = colors.lineDim;
      ctx.beginPath();
      for (let x = 0; x <= w; x += 2) {
        const y = yAt(x, t, head);
        x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();

      // bright trail behind the scan head
      const trail = Math.min(w * 0.45, 420);
      const grad = ctx.createLinearGradient(head - trail, 0, head, 0);
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(0.7, colors.line);
      grad.addColorStop(1, colors.signal);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.75;
      ctx.beginPath();
      const from = Math.max(0, Math.floor(head - trail));
      const to = Math.min(w, Math.ceil(head));
      for (let x = from; x <= to; x += 1.5) {
        const y = yAt(x, t, head);
        x === from ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
      }
      ctx.stroke();

      // scan head
      if (head > 0 && head < w) {
        ctx.fillStyle = colors.signalSoft;
        ctx.fillRect(head - 0.5, 0, 1, h);
        const hy = yAt(head, t, head);
        ctx.fillStyle = colors.signal;
        ctx.beginPath();
        ctx.arc(head, hy, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }

      // event markers
      positions.forEach((p, i) => {
        const ex = p * w;
        const isActive = activeRef.current === i;
        ctx.strokeStyle = isActive ? colors.signal : colors.lineDim;
        ctx.setLineDash([2, 4]);
        ctx.beginPath();
        ctx.moveTo(ex + 0.5, 22);
        ctx.lineTo(ex + 0.5, h);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = isActive || events[i].priority === "URGENT" ? colors.signal : colors.line;
        ctx.beginPath();
        ctx.arc(ex, 16, isActive ? 4.5 : 3, 0, Math.PI * 2);
        ctx.fill();
      });

      if (!reduce && visible) raf = requestAnimationFrame(draw);
    };

    resize();
    const ro = new ResizeObserver(() => {
      resize();
      if (reduce) draw(performance.now());
    });
    ro.observe(wrap);

    // only animate while on screen
    const io = new IntersectionObserver(([entry]) => {
      const was = visible;
      visible = entry.isIntersecting;
      if (visible && !was && !reduce) raf = requestAnimationFrame(draw);
    });
    io.observe(wrap);

    // theme changes
    const mo = new MutationObserver(readColors);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    raf = requestAnimationFrame(draw);
    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      mo.disconnect();
    };
  }, [events, positions]);

  const onMove = (e: React.PointerEvent) => {
    const rect = wrapRef.current!.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    let best: number | null = null;
    let bestD = 0.06;
    positions.forEach((p, i) => {
      const d = Math.abs(p - x);
      if (d < bestD) {
        bestD = d;
        best = i;
      }
    });
    setActive(best);
  };

  const current = active !== null ? events[active] : null;

  return (
    <div
      ref={wrapRef}
      className={cn("relative h-full w-full select-none", className)}
      onPointerMove={onMove}
      onPointerLeave={() => setActive(null)}
    >
      <canvas ref={canvasRef} aria-hidden="true" className="absolute inset-0" />

      {/* Accessible, focusable markers */}
      {events.map((e, i) => (
        <button
          key={e.id}
          type="button"
          onFocus={() => setActive(i)}
          onBlur={() => setActive(null)}
          aria-label={`${e.priority.toLowerCase()} priority alert: ${e.title}, ${e.ago}`}
          className="absolute top-0 h-8 w-8 -translate-x-1/2 rounded-full"
          style={{ left: `${positions[i] * 100}%` }}
        />
      ))}

      {current && active !== null && (
        <div
          role="status"
          className="pointer-events-none absolute top-9 z-10 w-64 rounded-2xl border border-ink-foreground/10 bg-ink/90 p-3.5 text-ink-foreground shadow-2xl backdrop-blur-md"
          style={{
            left: `clamp(0px, calc(${positions[active] * 100}% - 128px), calc(100% - 256px))`,
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="label-mono text-primary">
              {String(active + 1).padStart(2, "0")} · {current.priority}
            </span>
            <span className="label-mono text-ink-foreground/50">{current.ago}</span>
          </div>
          <p className="mt-1.5 text-sm font-medium leading-snug">{current.title}</p>
          <p className="label-mono mt-2 text-ink-foreground/50">{current.type.replace(/_/g, " ")}</p>
        </div>
      )}
    </div>
  );
}
