"use client";

import * as React from "react";
import Link from "next/link";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const LINKS = [
  { href: "/#platform", label: "Platform" },
  { href: "/#how", label: "How it works" },
  { href: "/#roles", label: "Roles" },
  { href: "/#live", label: "Live feed" },
  { href: "/safety", label: "Safety" },
];

/** Floating blurred pill navbar (playbook §5). */
export function SiteNav({ signedIn = false, overDark = false }: { signedIn?: boolean; overDark?: boolean }) {
  const [scrolled, setScrolled] = React.useState(false);
  const [open, setOpen] = React.useState(false);

  React.useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // At the very top of a page with a dark (ink) hero, the bare nav uses light text.
  const light = overDark && !scrolled && !open;

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50 flex justify-center px-3 pt-3 sm:pt-4">
      <nav
        aria-label="Primary"
        className={cn(
          "pointer-events-auto flex w-full max-w-[1180px] items-center justify-between gap-4 rounded-full border py-2 pl-4 pr-2 transition-[background-color,border-color,box-shadow,max-width] duration-long ease-brand",
          scrolled || open
            ? "glass border-foreground/10 shadow-[0_10px_40px_-20px_hsl(var(--foreground)/0.35)] md:max-w-[1040px]"
            : "border-transparent bg-transparent",
          light && "text-ink-foreground [--logo-ring:var(--ink)] [&_a]:text-ink-foreground/80 [&_a:hover]:text-ink-foreground [&_button]:text-ink-foreground"
        )}
      >
        <Link href="/" aria-label="ResQConnect home" className="rounded-full">
          <Logo />
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className="rounded-full px-3.5 py-2 text-sm text-foreground/70 transition-colors duration-short hover:bg-foreground/[0.05] hover:text-foreground"
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {signedIn ? (
            <Link
              href="/dashboard"
              className={cn(buttonVariants({ variant: light ? "default" : "ink" }), light && "!text-primary-foreground")}
            >
              Dashboard <ArrowUpRight className="group-hover/btn:-translate-y-0.5 group-hover/btn:translate-x-0.5" />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className={cn(buttonVariants({ variant: "ghost" }), "hidden sm:inline-flex")}
              >
                Sign in
              </Link>
              <Link
                href="/register"
                className={cn(
                  buttonVariants({ variant: light ? "default" : "ink" }),
                  "hidden sm:inline-flex",
                  light && "!text-primary-foreground"
                )}
              >
                Get started
              </Link>
            </>
          )}
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
            className="flex h-10 w-10 items-center justify-center rounded-full hover:bg-foreground/[0.05] lg:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {open && (
        <div className="pointer-events-auto glass fixed inset-x-3 top-[76px] rounded-3xl border border-foreground/10 p-3 shadow-2xl lg:hidden">
          <ul className="flex flex-col">
            {LINKS.map((l, i) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className="flex items-baseline justify-between rounded-2xl px-4 py-3 text-2xl font-medium tracking-tight hover:bg-foreground/[0.05]"
                >
                  {l.label}
                  <span className="label-mono text-muted-foreground">0{i + 1}</span>
                </Link>
              </li>
            ))}
          </ul>
          {!signedIn && (
            <div className="mt-2 grid grid-cols-2 gap-2 p-1">
              <Link href="/login" className={buttonVariants({ variant: "outline", size: "lg" })}>
                Sign in
              </Link>
              <Link href="/register" className={buttonVariants({ variant: "ink", size: "lg" })}>
                Get started
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}
