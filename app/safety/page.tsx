import Link from "next/link";
import {
  Phone, Shield, Waves, Flame, Mountain, Wind, Activity, Droplets, Heart, AlertTriangle, ArrowRight,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { buttonVariants } from "@/components/ui/button";
import { Reveal } from "@/components/reveal";
import { SmoothScroll } from "@/components/marketing/smooth-scroll";
import { SiteNav } from "@/components/marketing/site-nav";
import { SiteFooter } from "@/components/marketing/site-footer";
import { cn } from "@/lib/utils";

export const metadata = {
  title: "Safety & emergency helplines",
  description: "India emergency helplines and before / during / after preparedness guides for floods, earthquakes, cyclones, fires and landslides.",
};

const HELPLINES = [
  { name: "National Emergency", number: "112", desc: "Single emergency number (police, fire, medical)", icon: Shield, urgent: true },
  { name: "Police", number: "100", desc: "Crime, law & order, immediate danger", icon: Shield },
  { name: "Fire & Rescue", number: "101", desc: "Fire, building collapse, rescue", icon: Flame },
  { name: "Ambulance", number: "108", desc: "Medical emergency & ambulance", icon: Heart, urgent: true },
  { name: "Disaster Management", number: "1077", desc: "District disaster control room", icon: AlertTriangle },
  { name: "NDMA Helpline", number: "1078", desc: "National Disaster Management Authority", icon: Activity },
  { name: "Women Helpline", number: "1091", desc: "Women in distress", icon: Phone },
  { name: "Child Helpline", number: "1098", desc: "Children in need of care & protection", icon: Phone },
  { name: "Coast Guard", number: "1554", desc: "Maritime & coastal emergencies", icon: Waves },
  { name: "Flood / Relief Control", number: "1070", desc: "State emergency & relief commissioner", icon: Droplets },
];

const GUIDES = [
  {
    title: "Flood", icon: Waves, color: "text-accent",
    before: ["Keep an emergency kit: water, food, torch, documents in a waterproof bag", "Know your nearest high ground & shelter", "Charge phones and power banks fully"],
    during: ["Move to higher ground immediately — never walk or drive through floodwater", "Switch off electricity and gas at the mains", "Avoid bridges over fast-moving water"],
    after: ["Do not return home until authorities declare it safe", "Boil drinking water; avoid flood-contaminated food", "Watch for snakes and displaced animals"],
  },
  {
    title: "Earthquake", icon: Activity, color: "text-warning",
    before: ["Secure heavy furniture & shelves to walls", "Identify safe spots: under sturdy tables, against interior walls", "Keep shoes and a torch by your bed"],
    during: ["DROP, COVER and HOLD ON under sturdy furniture", "Stay indoors away from windows; if outside, move to open ground", "If driving, stop away from bridges and buildings"],
    after: ["Expect aftershocks — evacuate damaged buildings", "Check for gas leaks; don't use open flames", "Use stairs, never lifts"],
  },
  {
    title: "Cyclone", icon: Wind, color: "text-primary",
    before: ["Follow official cyclone warnings and evacuation orders", "Strengthen doors/windows; store loose outdoor items", "Stock drinking water, dry food and medicines"],
    during: ["Stay indoors, away from windows; shelter in the strongest room", "Do not venture out during the calm 'eye' of the storm", "Switch off electrical mains if flooding is likely"],
    after: ["Stay away from fallen power lines and damaged structures", "Drink only safe/boiled water", "Help neighbours, especially the elderly and children"],
  },
  {
    title: "Fire", icon: Flame, color: "text-destructive",
    before: ["Install smoke alarms; know two exit routes", "Keep a fire extinguisher accessible", "Never overload electrical sockets"],
    during: ["Get out fast, stay low under smoke, and call 101", "Feel doors before opening — if hot, use another route", "Stop, drop and roll if clothing catches fire"],
    after: ["Do not re-enter until cleared by fire services", "Ventilate the area before extended stays", "Get medical help for any smoke inhalation"],
  },
  {
    title: "Landslide", icon: Mountain, color: "text-warning",
    before: ["Be alert on hill slopes during heavy rain", "Watch for cracks, tilting trees or unusual water flow", "Plan evacuation routes away from slopes"],
    during: ["Move away from the path of the slide quickly", "Curl into a tight ball and protect your head if trapped", "Stay away from riverbanks and drainage channels"],
    after: ["Stay clear — more slides may follow", "Report broken utility lines to authorities", "Check for injured or trapped people without entering the slide zone"],
  },
];

export default async function SafetyPage() {
  const session = await getSession();
  return (
    <>
      <SmoothScroll />
      <SiteNav signedIn={!!session} />

      <main id="main" className="pt-32 sm:pt-40">
        {/* Header */}
        <section className="container">
          <p className="label-mono inline-flex items-center gap-2 text-primary">
            <AlertTriangle className="h-3.5 w-3.5" /> In immediate danger? Call 112 now
          </p>
          <h1 className="text-display mt-6 max-w-[12ch] font-semibold">
            Know the <span className="serif-accent text-primary">number</span>. Know the plan.
          </h1>
          <p className="measure mt-8 text-lg leading-relaxed text-muted-foreground">
            Save these numbers and learn what to do. In an emergency, act first: call for
            help, then report the incident on ResQConnect so responders can coordinate.
          </p>
        </section>

        {/* Helplines */}
        <section className="container py-24" aria-labelledby="helplines">
          <div className="flex items-end justify-between gap-6 border-b border-foreground/15 pb-5">
            <h2 id="helplines" className="text-2xl font-semibold tracking-[-0.02em]">Emergency numbers · India</h2>
            <p className="label-mono hidden text-muted-foreground sm:block">Tap to call</p>
          </div>
          <ul className="grid sm:grid-cols-2 lg:grid-cols-3">
            {HELPLINES.map((h, i) => (
              <Reveal as="li" key={h.name} delay={(i % 3) * 0.05}>
                <a
                  href={`tel:${h.number}`}
                  className={cn(
                    "group flex h-full flex-col justify-between gap-8 border-b border-foreground/15 p-6 transition-colors duration-short hover:bg-foreground/[0.03] sm:border-r",
                    h.urgent && "bg-primary/[0.06]"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className={cn("label-mono", h.urgent ? "text-primary" : "text-muted-foreground")}>
                      {h.urgent ? "Priority" : String(i + 1).padStart(2, "0")}
                    </span>
                    <h.icon className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary" />
                  </div>
                  <div>
                    <p className={cn("font-serif text-6xl leading-none tracking-[-0.02em] tabular-nums", h.urgent && "text-primary")}>
                      {h.number}
                    </p>
                    <p className="mt-4 font-medium">{h.name}</p>
                    <p className="mt-1 text-sm text-muted-foreground">{h.desc}</p>
                  </div>
                </a>
              </Reveal>
            ))}
          </ul>
        </section>

        {/* Preparedness guides */}
        <section className="border-y border-foreground/10 bg-secondary/50 py-24" aria-labelledby="guides">
          <div className="container">
            <p className="label-mono text-muted-foreground"><span className="text-primary">Guides</span> · before, during, after</p>
            <h2 id="guides" className="text-h2 mt-5 max-w-[16ch] font-semibold">
              What to do, <span className="serif-accent">step by step</span>.
            </h2>

            <div className="mt-14 space-y-4">
              {GUIDES.map((g, gi) => (
                <Reveal key={g.title} className="rounded-3xl border border-foreground/10 bg-card p-6 sm:p-8">
                  <div className="flex items-center justify-between">
                    <h3 className="font-serif text-4xl italic tracking-[-0.02em] sm:text-5xl">{g.title}</h3>
                    <span className="label-mono flex items-center gap-3 text-muted-foreground">
                      <g.icon className="h-4 w-4 text-primary" /> {String(gi + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <div className="mt-8 grid gap-8 border-t border-foreground/10 pt-6 md:grid-cols-3">
                    {([["Before", g.before], ["During", g.during], ["After", g.after]] as const).map(([label, items]) => (
                      <div key={label}>
                        <p className="label-mono mb-4 text-primary">{label}</p>
                        <ul className="space-y-3">
                          {items.map((it) => (
                            <li key={it} className="flex items-start gap-3 text-[0.95rem] leading-relaxed text-muted-foreground">
                              <span className="mt-2.5 h-1 w-3 shrink-0 rounded-full bg-foreground/30" />
                              {it}
                            </li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="container pt-28 text-center">
          <h2 className="text-h2 mx-auto max-w-[14ch] font-semibold">
            Safe now? <span className="serif-accent text-primary">Report</span> it.
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-muted-foreground">
            Your report helps responders locate and reach others in your area.
          </p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Link href={session ? "/dashboard/incidents" : "/register"} className={buttonVariants({ size: "lg" })}>
              Report an incident <ArrowRight className="group-hover/btn:translate-x-0.5" />
            </Link>
            {!session && (
              <Link href="/login" className={buttonVariants({ variant: "outline", size: "lg" })}>Sign in</Link>
            )}
          </div>
          <p className="label-mono mt-10 text-muted-foreground">
            Numbers are for India · always follow instructions from local authorities
          </p>
        </section>
      </main>

      <SiteFooter />
    </>
  );
}
