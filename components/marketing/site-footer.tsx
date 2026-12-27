import Link from "next/link";
import { Logo } from "@/components/logo";

const COLS = [
  {
    title: "Platform",
    links: [
      { href: "/#platform", label: "Modules" },
      { href: "/#how", label: "How it works" },
      { href: "/#roles", label: "Roles" },
      { href: "/#live", label: "Live feed" },
    ],
  },
  {
    title: "Act now",
    links: [
      { href: "/register", label: "Report an emergency" },
      { href: "/register", label: "Volunteer as responder" },
      { href: "/safety", label: "Preparedness guides" },
      { href: "/login", label: "Sign in" },
    ],
  },
  {
    title: "Helplines · India",
    links: [
      { href: "tel:112", label: "112 · National emergency" },
      { href: "tel:1078", label: "1078 · NDMA disaster" },
      { href: "tel:108", label: "108 · Ambulance" },
      { href: "tel:101", label: "101 · Fire" },
    ],
  },
];

export function SiteFooter() {
  return (
    <footer className="gutter pb-6 pt-24">
      <div className="surface-ink relative overflow-hidden rounded-4xl px-6 pb-8 pt-14 sm:px-12">
        <div className="grid gap-12 md:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Logo className="text-ink-foreground" />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-ink-foreground/60">
              One real-time platform for citizens, rescue responders and administrators,
              from the first report to the all-clear.
            </p>
          </div>
          {COLS.map((c) => (
            <div key={c.title}>
              <p className="label-mono text-ink-foreground/45">{c.title}</p>
              <ul className="mt-4 space-y-2.5">
                {c.links.map((l) => (
                  <li key={l.label}>
                    <Link
                      href={l.href}
                      className="text-sm text-ink-foreground/80 transition-colors duration-short hover:text-primary"
                    >
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <p
          aria-hidden="true"
          className="pointer-events-none mt-16 select-none text-center text-[clamp(4rem,17vw,15rem)] font-semibold leading-[0.8] tracking-[-0.06em] text-ink-foreground/[0.07]"
        >
          ResQ<span className="serif-accent">Connect</span>
        </p>

        <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-ink-foreground/10 pt-6 text-ink-foreground/45 sm:flex-row">
          <p className="label-mono">© {new Date().getFullYear()} ResQConnect</p>
          <p className="label-mono">Disaster management system · Built in India</p>
        </div>
      </div>
    </footer>
  );
}
