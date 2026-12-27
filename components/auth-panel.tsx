import Link from "next/link";
import { Logo } from "@/components/logo";

/** Ink brand panel shared by the sign-in and sign-up pages. */
export function AuthPanel({
  eyebrow,
  title,
  accent,
  after,
  points,
}: {
  eyebrow: string;
  title: string;
  accent: string;
  after?: string;
  points: string[];
}) {
  return (
    <div className="hidden p-3 lg:block">
      <div className="surface-ink relative flex h-full min-h-[calc(100vh-1.5rem)] flex-col justify-between overflow-hidden rounded-4xl p-12">
        <div className="hairline-grid absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_left,black,transparent_70%)]" />
        <div className="absolute -bottom-40 -right-40 h-[480px] w-[480px] rounded-full bg-primary/25 blur-[140px]" />

        <Link href="/" className="relative w-fit rounded-full" aria-label="ResQConnect home">
          <Logo className="text-ink-foreground" />
        </Link>

        <div className="relative">
          <p className="label-mono text-ink-foreground/50">{eyebrow}</p>
          <h1 className="mt-5 max-w-[12ch] text-[clamp(2.75rem,4.6vw,4.5rem)] font-semibold leading-[0.95] tracking-[-0.04em]">
            {title} <span className="serif-accent text-primary">{accent}</span>
            {after}
          </h1>
          <ul className="mt-10 max-w-md border-t border-ink-foreground/10">
            {points.map((p, i) => (
              <li
                key={p}
                className="flex items-baseline gap-5 border-b border-ink-foreground/10 py-3.5 text-[0.95rem] text-ink-foreground/75"
              >
                <span className="label-mono text-primary">{String(i + 1).padStart(2, "0")}</span>
                {p}
              </li>
            ))}
          </ul>
        </div>

        <p className="label-mono relative text-ink-foreground/40">
          Emergency? Call 112 first · then report here
        </p>
      </div>
    </div>
  );
}
