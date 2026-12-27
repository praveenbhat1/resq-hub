"use client";

import * as React from "react";

/** Counts up to `value` when scrolled into view. Respects reduced motion. */
export function CountUp({ value, duration = 1600 }: { value: number; duration?: number }) {
  const ref = React.useRef<HTMLSpanElement>(null);
  const [n, setN] = React.useState(value);

  React.useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setN(0);
    let raf = 0;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        io.disconnect();
        const start = performance.now();
        const step = (now: number) => {
          const p = Math.min(1, (now - start) / duration);
          const eased = 1 - Math.pow(1 - p, 4);
          setN(Math.round(value * eased));
          if (p < 1) raf = requestAnimationFrame(step);
        };
        raf = requestAnimationFrame(step);
      },
      { threshold: 0.4 }
    );
    io.observe(el);
    return () => {
      io.disconnect();
      cancelAnimationFrame(raf);
    };
  }, [value, duration]);

  return (
    <span ref={ref} className="tabular-nums">
      {n.toLocaleString("en-IN")}
    </span>
  );
}

/** Live IST clock — "live info" detail (playbook §6). */
export function LiveClock() {
  const [now, setNow] = React.useState<string>("");
  React.useEffect(() => {
    const fmt = () =>
      new Date().toLocaleTimeString("en-IN", {
        timeZone: "Asia/Kolkata",
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: false,
      });
    setNow(fmt());
    const id = setInterval(() => setNow(fmt()), 1000);
    return () => clearInterval(id);
  }, []);
  return (
    <span className="tabular-nums" suppressHydrationWarning>
      {now || "--:--:--"} IST
    </span>
  );
}

/**
 * Short intro moment (playbook §4): the mark draws, the curtain lifts.
 * Shown once per browser session; skipped for reduced motion. Click to skip.
 */
export function Intro() {
  const [phase, setPhase] = React.useState<"hidden" | "show" | "leave">("hidden");

  React.useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (sessionStorage.getItem("rq-intro")) return;
    sessionStorage.setItem("rq-intro", "1");
    setPhase("show");
    const a = setTimeout(() => setPhase("leave"), 1150);
    const b = setTimeout(() => setPhase("hidden"), 1950);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, []);

  if (phase === "hidden") return null;

  return (
    <div
      aria-hidden="true"
      onClick={() => setPhase("hidden")}
      className="surface-ink fixed inset-0 z-[150] flex cursor-pointer items-center justify-center"
      style={{ transform: phase === "leave" ? "translateY(-100%)" : "translateY(0)", transition: "transform 800ms cubic-bezier(.16,1,.3,1)" }}
    >
      <div
        className="flex items-center gap-4 transition-opacity duration-300"
        style={{ opacity: phase === "leave" ? 0 : 1 }}
      >
        <svg viewBox="0 0 32 32" className="h-12 w-12">
          <circle cx="16" cy="16" r="15" fill="hsl(var(--ink-foreground))" />
          <circle
            cx="16"
            cy="16"
            r="8.5"
            fill="none"
            stroke="hsl(var(--ink))"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeDasharray="54"
            strokeDashoffset="54"
            transform="rotate(-40 16 16)"
            style={{ animation: "rq-draw 0.9s cubic-bezier(.16,1,.3,1) forwards" }}
          />
          <circle cx="16" cy="16" r="3.4" fill="hsl(var(--primary))" />
        </svg>
        <span className="text-4xl font-semibold tracking-[-0.04em]">
          ResQ<span className="serif-accent text-[2.6rem] text-primary">Connect</span>
        </span>
      </div>
      <span className="label-mono absolute bottom-8 text-ink-foreground/40">
        Coordinated disaster response
      </span>
      <style>{`@keyframes rq-draw { to { stroke-dashoffset: 13.4; } }`}</style>
    </div>
  );
}
