import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Siren,
  Activity,
  LifeBuoy,
  Home,
  Boxes,
  Radio,
  MessageSquare,
  MapPin,
  BarChart3,
  Phone,
} from "lucide-react";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/reveal";
import { SmoothScroll } from "@/components/marketing/smooth-scroll";
import { SiteNav } from "@/components/marketing/site-nav";
import { SiteFooter } from "@/components/marketing/site-footer";
import { Seismograph } from "@/components/marketing/seismograph";
import { CountUp, LiveClock, Intro } from "@/components/marketing/bits";
import { humanize } from "@/lib/constants";
import { timeAgo, cn } from "@/lib/utils";

export const dynamic = "force-dynamic";

async function getLandingData() {
  const [alerts, activeDisasters, rescued, shelters, resources, users, missions, openIncidents] =
    await Promise.all([
      db.alert.findMany({
        where: { isActive: true, target: { in: ["ALL", "PUBLIC"] } },
        orderBy: { createdAt: "desc" },
        take: 6,
      }),
      db.disaster.count({ where: { status: "ACTIVE" } }),
      db.rescueOperation.aggregate({ _sum: { peopleRescued: true } }),
      db.shelter.count({ where: { isActive: true } }),
      db.resource.count(),
      db.user.count(),
      db.rescueOperation.findMany({
        where: { status: { in: ["PLANNED", "IN_PROGRESS"] } },
        orderBy: { updatedAt: "desc" },
        take: 3,
        include: { location: { select: { name: true, address: true } } },
      }),
      db.incidentReport.count({ where: { status: { in: ["REPORTED", "INVESTIGATING", "IN_PROGRESS"] } } }),
    ]);
  return {
    alerts,
    missions,
    stats: {
      activeDisasters,
      openIncidents,
      rescued: rescued._sum.peopleRescued || 0,
      shelters,
      resources,
      users,
    },
  };
}

const MODULES = [
  { icon: Siren, title: "Incident reporting", desc: "Citizens report an emergency with type, severity, a short description and GPS location in under a minute." },
  { icon: Activity, title: "Disaster tracking", desc: "Every active, escalating and resolved event on a ten-point severity scale, linked to its reports." },
  { icon: LifeBuoy, title: "Rescue operations", desc: "Plan missions, assign teams with the right skills, set a meeting point and count every person brought to safety." },
  { icon: Home, title: "Shelters", desc: "Live occupancy, capacity and facilities for each relief camp, plus the nearest open shelter to you." },
  { icon: Boxes, title: "Resources", desc: "Food, water, medicine and equipment with low-stock thresholds and an audit trail of every allocation." },
  { icon: Radio, title: "Alerts & broadcasts", desc: "Targeted evacuation, weather and all-clear notices, pushed to citizens, responders or everyone." },
  { icon: MapPin, title: "Situation map", desc: "Incidents, shelters, disasters and supply hubs on one live map, with no API key required." },
  { icon: MessageSquare, title: "Feedback", desc: "A two-way channel for complaints, suggestions and praise, reviewed and closed by administrators." },
  { icon: BarChart3, title: "Analytics", desc: "Trends, KPIs and role-aware dashboards, so decisions are made on evidence, not guesswork." },
];

const STEPS = [
  { n: "01", title: "Report", desc: "A citizen taps Report, picks the emergency type and severity; their location is captured automatically.", tone: "card" },
  { n: "02", title: "Verify", desc: "Responders see it instantly, investigate, and link it to an active disaster so nothing is counted twice.", tone: "ink" },
  { n: "03", title: "Respond", desc: "A rescue operation is opened, volunteers with matching skills join, and resources are allocated to the team.", tone: "card" },
  { n: "04", title: "Recover", desc: "People move into shelters, supplies are restocked, and the all-clear alert closes the loop.", tone: "signal" },
] as const;

const ROLES = [
  {
    name: "Citizens",
    line: "Raise the alarm, then find safety.",
    points: ["Report incidents with GPS", "Receive live alerts", "Find the nearest open shelter", "Send feedback"],
    tilt: "-rotate-[1.6deg]",
  },
  {
    name: "Responders",
    line: "Turn reports into rescues.",
    points: ["Triage & update incidents", "Run rescue operations", "Allocate resources", "Coordinate volunteers"],
    tilt: "rotate-0 md:-translate-y-6",
  },
  {
    name: "Administrators",
    line: "See the whole picture, act on it.",
    points: ["Oversee every module", "Broadcast emergency alerts", "Manage users & roles", "Analytics & reports"],
    tilt: "rotate-[1.6deg]",
  },
];

function SectionLabel({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <p className="label-mono flex items-center gap-3 text-muted-foreground">
      <span className="text-primary">{n}</span>
      <span className="h-px w-8 bg-foreground/20" />
      {children}
    </p>
  );
}

export default async function LandingPage() {
  const { alerts, missions, stats } = await getLandingData();
  const session = await getSession();

  const signal = alerts.map((a) => ({
    id: a.id,
    title: a.title,
    priority: a.priority,
    type: a.type,
    ago: timeAgo(a.createdAt),
  }));

  const STATS = [
    { label: "People rescued", value: stats.rescued },
    { label: "Open incidents", value: stats.openIncidents },
    { label: "Active shelters", value: stats.shelters },
    { label: "People on the network", value: stats.users },
  ];

  return (
    <>
      <Intro />
      <SmoothScroll />
      <SiteNav signedIn={!!session} overDark />

      <main id="main">
        {/* ───────── Hero ───────── */}
        <section className="gutter pt-3 sm:pt-4" aria-labelledby="hero-title">
          <div className="surface-ink relative isolate flex min-h-[calc(100svh-2rem)] flex-col overflow-hidden rounded-4xl">
            <div className="hairline-grid absolute inset-0 -z-10 [mask-image:radial-gradient(ellipse_80%_70%_at_50%_30%,black,transparent)]" />
            <div className="absolute -right-40 -top-40 -z-10 h-[520px] w-[520px] rounded-full bg-primary/25 blur-[140px]" />

            <div className="flex flex-1 flex-col px-6 pt-28 sm:px-12 sm:pt-32 lg:px-16">
              <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-ink-foreground/55">
                <span className="label-mono inline-flex items-center gap-2 text-ink-foreground">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-primary" />
                  </span>
                  Live · {stats.activeDisasters} active {stats.activeDisasters === 1 ? "event" : "events"}
                </span>
                <span className="label-mono">Disaster response platform</span>
                <span className="label-mono hidden sm:inline"><LiveClock /></span>
              </div>

              <h1
                id="hero-title"
                className="text-display mt-8 max-w-[14ch] font-semibold animate-fade-in"
              >
                Calm, coordinated response when{" "}
                <span className="serif-accent text-primary">seconds</span> matter.
              </h1>

              <div className="mt-10 flex flex-col gap-8 lg:mt-auto lg:flex-row lg:pt-12 lg:items-end lg:justify-between lg:pb-4">
                <p className="max-w-[46ch] text-lg leading-relaxed text-ink-foreground/70 animate-fade-in [animation-delay:120ms]">
                  ResQConnect puts citizens, rescue responders and administrators on one
                  real-time platform, so reports become rescues faster and every shelter,
                  supply and alert is accounted for.
                </p>
                <div className="flex flex-col gap-3 sm:flex-row animate-fade-in [animation-delay:200ms]">
                  <Link
                    href={session ? "/dashboard/incidents" : "/register"}
                    className={buttonVariants({ size: "lg" })}
                  >
                    Report an emergency
                    <ArrowRight className="group-hover/btn:translate-x-0.5" />
                  </Link>
                  <Link
                    href={session ? "/dashboard" : "/login"}
                    className={cn(
                      buttonVariants({ variant: "outline", size: "lg" }),
                      "border-ink-foreground/20 text-ink-foreground hover:border-ink-foreground/50 hover:bg-ink-foreground/5"
                    )}
                  >
                    {session ? "Open command centre" : "Responder sign in"}
                  </Link>
                </div>
              </div>
            </div>

            {/* Signature: live seismograph of active alerts */}
            <div className="relative mt-10 border-t border-ink-foreground/10">
              <div className="flex items-center justify-between px-6 pt-4 text-ink-foreground/45 sm:px-12 lg:px-16">
                <span className="label-mono">Signal · public alert feed</span>
                <span className="label-mono hidden sm:inline">
                  {signal.length ? "Hover a spike to read it" : "All quiet"}
                </span>
              </div>
              <div className="h-[150px] sm:h-[180px]">
                <Seismograph events={signal} />
              </div>
            </div>
          </div>
        </section>

        {/* ───────── Ticker ───────── */}
        {alerts.length > 0 && (
          <div className="marquee mt-4 overflow-hidden border-y border-foreground/10 py-3" aria-label="Live alert ticker">
            <div className="marquee-track flex w-max gap-10 whitespace-nowrap">
              {[...alerts, ...alerts].map((a, i) => (
                <span key={`${a.id}-${i}`} className="label-mono inline-flex items-center gap-3 text-foreground/70" aria-hidden={i >= alerts.length}>
                  <span className={cn("h-1.5 w-1.5 rounded-full", a.priority === "URGENT" || a.priority === "HIGH" ? "bg-primary" : "bg-foreground/40")} />
                  <span className="text-foreground">{humanize(a.type)}</span>
                  {a.title}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* ───────── Numbers ───────── */}
        <section className="container py-24 sm:py-32" aria-label="Live numbers">
          <div className="grid grid-cols-2 border-t border-foreground/15 lg:grid-cols-4">
            {STATS.map((s, i) => (
              <Reveal
                key={s.label}
                delay={i * 0.06}
                className={cn(
                  "border-b border-foreground/15 py-8 pr-6 lg:border-b-0",
                  i > 0 && "lg:border-l lg:pl-8",
                  i % 2 === 1 && "border-l pl-6 lg:pl-8"
                )}
              >
                <p className="label-mono text-muted-foreground">No. {String(i + 1).padStart(2, "0")}</p>
                <p className="mt-6 font-serif text-[clamp(3.5rem,7vw,6rem)] leading-none tracking-[-0.03em]">
                  <CountUp value={s.value} />
                </p>
                <p className="mt-3 text-sm text-muted-foreground">{s.label}</p>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ───────── Platform / modules ───────── */}
        <section id="platform" className="container scroll-mt-24 pb-24 sm:pb-32">
          <div className="grid gap-14 lg:grid-cols-[0.9fr_1.1fr]">
            <div className="lg:sticky lg:top-28 lg:self-start">
              <SectionLabel n="01">The platform</SectionLabel>
              <h2 className="text-h2 mt-6 font-semibold">
                Nine modules. <span className="serif-accent">One</span> source of truth.
              </h2>
              <p className="measure mt-6 text-lg leading-relaxed text-muted-foreground">
                Every stage of the disaster lifecycle is connected and traceable, so a
                report filed at midnight is the same record a rescue team closes at dawn.
              </p>
              <Link
                href={session ? "/dashboard" : "/register"}
                className={cn(buttonVariants({ variant: "ink", size: "lg" }), "mt-8")}
              >
                {session ? "Go to your dashboard" : "Create a free account"}
                <ArrowUpRight className="group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
              </Link>
            </div>

            <ol className="border-t border-foreground/15">
              {MODULES.map((m, i) => (
                <Reveal
                  as="li"
                  key={m.title}
                  delay={(i % 3) * 0.05}
                  className="group grid grid-cols-[3rem_1fr_auto] items-start gap-4 border-b border-foreground/15 py-6 transition-colors duration-short hover:bg-foreground/[0.025] sm:grid-cols-[4rem_1fr_auto] sm:py-7"
                >
                  <span className="label-mono pt-2 text-muted-foreground">{String(i + 1).padStart(2, "0")}</span>
                  <div className="transition-transform duration-long ease-brand group-hover:translate-x-1.5">
                    <h3 className="text-xl font-medium tracking-[-0.02em] sm:text-2xl">{m.title}</h3>
                    <p className="mt-2 max-w-[52ch] text-[0.95rem] leading-relaxed text-muted-foreground">{m.desc}</p>
                  </div>
                  <span className="mt-1 flex h-10 w-10 items-center justify-center rounded-full border border-foreground/15 text-foreground/60 transition-colors duration-short group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground">
                    <m.icon className="h-4 w-4" />
                  </span>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* ───────── How it works ───────── */}
        <section id="how" className="container scroll-mt-24 pb-24 sm:pb-32">
          <SectionLabel n="02">How it works</SectionLabel>
          <div className="mt-6 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <h2 className="text-h2 max-w-[16ch] font-semibold">
              From the first report to the <span className="serif-accent">all-clear</span>.
            </h2>
            <p className="max-w-[40ch] text-muted-foreground">
              Four steps, one shared record. Nobody re-enters data, and nobody is left
              waiting for a phone call.
            </p>
          </div>

          <div className="mt-14 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {STEPS.map((s, i) => (
              <Reveal
                key={s.n}
                delay={i * 0.08}
                className={cn(
                  "flex min-h-[340px] flex-col justify-between rounded-3xl p-7 transition-transform duration-long ease-brand hover:-translate-y-1.5",
                  s.tone === "card" && "border border-foreground/10 bg-card",
                  s.tone === "ink" && "surface-ink",
                  s.tone === "signal" && "bg-primary text-primary-foreground"
                )}
              >
                <span className="label-mono opacity-60">Step {s.n}</span>
                <div>
                  <h3 className="font-serif text-5xl italic tracking-[-0.02em]">{s.title}</h3>
                  <p className="mt-4 text-[0.95rem] leading-relaxed opacity-75">{s.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </section>

        {/* ───────── Roles ───────── */}
        <section id="roles" className="scroll-mt-24 border-y border-foreground/10 bg-secondary/50 py-24 sm:py-32">
          <div className="container">
            <div className="mx-auto max-w-3xl text-center">
              <div className="flex justify-center"><SectionLabel n="03">Who it&apos;s for</SectionLabel></div>
              <h2 className="text-h2 mt-6 font-semibold">
                Built for everyone in the <span className="serif-accent">chain</span> of response.
              </h2>
            </div>

            <div className="mt-20 grid gap-6 md:grid-cols-3">
              {ROLES.map((r, i) => (
                <Reveal key={r.name} delay={i * 0.08}>
                  <article
                    className={cn(
                      "rounded-3xl border border-foreground/10 bg-card p-8 shadow-[0_30px_60px_-40px_hsl(var(--foreground)/0.45)] transition-transform duration-long ease-brand hover:rotate-0 hover:scale-[1.015]",
                      r.tilt
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <p className="label-mono text-primary">0{i + 1}</p>
                      <p className="label-mono text-muted-foreground">Role</p>
                    </div>
                    <h3 className="mt-10 text-3xl font-semibold tracking-[-0.03em]">{r.name}</h3>
                    <p className="mt-2 font-serif text-2xl italic leading-snug text-muted-foreground">{r.line}</p>
                    <ul className="mt-8 space-y-0 border-t border-foreground/10">
                      {r.points.map((p) => (
                        <li key={p} className="flex items-center justify-between border-b border-foreground/10 py-3 text-sm">
                          {p}
                          <span className="h-1.5 w-1.5 rounded-full bg-primary" />
                        </li>
                      ))}
                    </ul>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* ───────── Open missions (volunteer call) ───────── */}
        {missions.length > 0 && (
          <section id="missions" className="container scroll-mt-24 py-24 sm:py-32">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div>
                <SectionLabel n="04">Answer the call</SectionLabel>
                <h2 className="text-h2 mt-6 max-w-[14ch] font-semibold">
                  Missions that need <span className="serif-accent">hands</span> today.
                </h2>
              </div>
              <Link href="/register" className={buttonVariants({ variant: "outline", size: "lg" })}>
                Volunteer as a responder <ArrowRight className="group-hover/btn:translate-x-0.5" />
              </Link>
            </div>

            <div className={cn("mt-14 grid gap-4", missions.length >= 3 ? "lg:grid-cols-3" : "md:grid-cols-2")}>
              {missions.map((m, i) => (
                <Reveal key={m.id} delay={i * 0.08} className="group flex flex-col rounded-3xl border border-foreground/10 bg-card p-7">
                  <div className="flex items-center justify-between">
                    <span className={cn("label-mono inline-flex items-center gap-2", m.status === "IN_PROGRESS" ? "text-primary" : "text-muted-foreground")}>
                      <span className={cn("h-1.5 w-1.5 rounded-full", m.status === "IN_PROGRESS" ? "bg-primary" : "bg-foreground/40")} />
                      {humanize(m.status)}
                    </span>
                    <span className="label-mono text-muted-foreground">Op. {String(i + 1).padStart(2, "0")}</span>
                  </div>
                  <h3 className="mt-8 text-2xl font-medium leading-tight tracking-[-0.02em]">{m.name}</h3>
                  {m.description && (
                    <p className="mt-3 line-clamp-3 text-[0.95rem] leading-relaxed text-muted-foreground">{m.description}</p>
                  )}
                  <dl className="mt-auto grid grid-cols-2 gap-4 border-t border-foreground/10 pt-5 text-sm">
                    <div>
                      <dt className="label-mono text-muted-foreground">Meeting point</dt>
                      <dd className="mt-1.5 line-clamp-1">{m.location?.name || m.location?.address || "TBA"}</dd>
                    </div>
                    <div>
                      <dt className="label-mono text-muted-foreground">Team</dt>
                      <dd className="mt-1.5 line-clamp-1">{m.teamName || "Open"} · {m.teamSize}</dd>
                    </div>
                  </dl>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        {/* ───────── Live alerts ───────── */}
        <section id="live" className={cn("container scroll-mt-24 pb-24 sm:pb-32", missions.length === 0 && "pt-24 sm:pt-32")}>
          <div className="grid gap-14 lg:grid-cols-[0.8fr_1.2fr]">
            <div>
              <SectionLabel n={missions.length ? "05" : "04"}>Live feed</SectionLabel>
              <h2 className="text-h2 mt-6 font-semibold">
                What&apos;s happening <span className="serif-accent">right now</span>.
              </h2>
              <p className="measure mt-6 text-muted-foreground">
                The public broadcast feed. Sign in to receive alerts as browser
                notifications the moment they are issued.
              </p>
            </div>

            {alerts.length ? (
              <ul className="border-t border-foreground/15">
                {alerts.map((a, i) => (
                  <Reveal as="li" key={a.id} delay={i * 0.04} className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 border-b border-foreground/15 py-6 sm:grid-cols-[7rem_1fr_auto]">
                    <span className={cn("label-mono pt-1", a.priority === "URGENT" || a.priority === "HIGH" ? "text-primary" : "text-muted-foreground")}>
                      {a.priority}
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-lg font-medium leading-snug tracking-[-0.01em]">{a.title}</h3>
                      <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-muted-foreground">{a.message}</p>
                    </div>
                    <div className="col-start-2 flex gap-3 sm:col-start-auto sm:block sm:text-right">
                      <p className="label-mono text-muted-foreground">{timeAgo(a.createdAt)}</p>
                      <p className="label-mono mt-0 text-foreground/70 sm:mt-1.5">{humanize(a.type)}</p>
                    </div>
                  </Reveal>
                ))}
              </ul>
            ) : (
              <div className="rounded-3xl border border-dashed border-foreground/20 p-10 text-center text-muted-foreground">
                No public alerts right now. All quiet.
              </div>
            )}
          </div>
        </section>

        {/* ───────── Emergency band ───────── */}
        <section className="gutter" aria-labelledby="sos-title">
          <div className="relative overflow-hidden rounded-4xl bg-primary px-6 py-16 text-primary-foreground sm:px-12 lg:px-16">
            <div className="grid items-end gap-10 lg:grid-cols-[1fr_auto]">
              <div>
                <p className="label-mono opacity-70">In an emergency, call first</p>
                <h2 id="sos-title" className="mt-4 font-serif text-[clamp(6rem,20vw,16rem)] leading-[0.8] tracking-[-0.04em]">
                  112
                </h2>
                <p className="mt-6 max-w-[48ch] text-lg opacity-85">
                  India&apos;s single emergency number. Once you are safe, report the incident
                  on ResQConnect so responders can coordinate.
                </p>
              </div>
              <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
                <a href="tel:112" className={cn(buttonVariants({ variant: "ink", size: "lg" }))}>
                  <Phone /> Call 112
                </a>
                <Link
                  href="/safety"
                  className={cn(
                    buttonVariants({ variant: "outline", size: "lg" }),
                    "border-primary-foreground/30 text-primary-foreground hover:border-primary-foreground/70 hover:bg-primary-foreground/10"
                  )}
                >
                  All helplines & guides <ArrowUpRight />
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* ───────── Final CTA ───────── */}
        <section className="container pt-28 text-center sm:pt-36">
          <Reveal>
            <h2 className="text-display mx-auto max-w-[13ch] font-semibold">
              Be ready <span className="serif-accent text-primary">before</span> the next emergency.
            </h2>
            <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link href={session ? "/dashboard" : "/register"} className={buttonVariants({ size: "lg" })}>
                {session ? "Open dashboard" : "Create free account"}
                <ArrowRight className="group-hover/btn:translate-x-0.5" />
              </Link>
              {!session && (
                <Link href="/login" className={buttonVariants({ variant: "outline", size: "lg" })}>
                  Try a demo account
                </Link>
              )}
            </div>
          </Reveal>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
