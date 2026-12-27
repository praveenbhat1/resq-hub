"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { X } from "lucide-react";
import { Logo } from "@/components/logo";
import { NAV_ITEMS } from "./nav";
import { NAV_BY_ROLE, ROLE_LABELS, type Role } from "@/lib/constants";
import { cn } from "@/lib/utils";

export function Sidebar({
  role,
  open,
  onClose,
}: {
  role: Role;
  open: boolean;
  onClose: () => void;
}) {
  const pathname = usePathname();
  const items = NAV_BY_ROLE[role].map((k) => NAV_ITEMS[k]).filter(Boolean);

  const isActive = (href: string) =>
    href === "/dashboard" ? pathname === href : pathname.startsWith(href);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-background/70 backdrop-blur-sm lg:hidden"
          onClick={onClose}
        />
      )}
      <aside
        className={cn(
          "surface-ink fixed inset-y-0 left-0 z-40 flex w-64 flex-col transition-transform duration-long ease-brand lg:inset-y-3 lg:left-3 lg:rounded-3xl lg:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex h-16 items-center justify-between px-5">
          <Link href="/dashboard" className="rounded-full" aria-label="ResQConnect dashboard">
            <Logo className="text-ink-foreground" />
          </Link>
          <button onClick={onClose} className="lg:hidden" aria-label="Close menu">
            <X className="h-5 w-5 text-ink-foreground/60" />
          </button>
        </div>

        <div className="px-5 pb-4 pt-2">
          <p className="label-mono inline-flex items-center gap-2 text-ink-foreground/50">
            <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            {ROLE_LABELS[role]} workspace
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto scrollbar-thin px-3 pb-4">
          {items.map((item) => {
            const active = isActive(item.href);
            return (
              <Link
                key={item.key}
                href={item.href}
                onClick={onClose}
                className={cn(
                  "group flex items-center gap-3 rounded-full px-3.5 py-2.5 text-sm transition-colors duration-short",
                  active
                    ? "bg-ink-foreground text-ink font-medium"
                    : "text-ink-foreground/65 hover:bg-ink-foreground/[0.07] hover:text-ink-foreground"
                )}
              >
                <item.icon className={cn("h-4 w-4", active && "text-primary")} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-3">
          <a
            href="tel:112"
            className="block rounded-2xl bg-primary p-4 text-primary-foreground transition-transform duration-short ease-brand hover:-translate-y-0.5"
          >
            <p className="label-mono opacity-75">Emergency</p>
            <p className="mt-1 font-serif text-3xl leading-none">Call 112</p>
          </a>
        </div>
      </aside>
    </>
  );
}
