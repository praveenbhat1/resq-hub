import { cn } from "@/lib/utils";

/** The ResQConnect mark: a signal dot inside a ring — "someone is reaching you". */
export function LogoMark({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className={cn("h-8 w-8 shrink-0", className)}
    >
      <circle cx="16" cy="16" r="15" fill="currentColor" />
      <circle
        cx="16"
        cy="16"
        r="8.5"
        fill="none"
        stroke="hsl(var(--logo-ring, var(--background)))"
        strokeWidth="2.2"
        strokeDasharray="40 13.4"
        strokeLinecap="round"
        transform="rotate(-40 16 16)"
      />
      <circle cx="16" cy="16" r="3.4" fill="hsl(var(--primary))" />
    </svg>
  );
}

export function Logo({
  className,
  showText = true,
}: {
  className?: string;
  showText?: boolean;
}) {
  return (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <LogoMark />
      {showText && (
        <span className="text-[1.15rem] font-semibold leading-none tracking-[-0.03em]">
          ResQ<span className="serif-accent text-[1.3rem] text-primary">Connect</span>
        </span>
      )}
      <span className="sr-only">ResQConnect</span>
    </span>
  );
}
