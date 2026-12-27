import * as React from "react";
import { cn } from "@/lib/utils";
import { type LucideIcon } from "lucide-react";

export function PageHeader({
  title,
  description,
  action,
  eyebrow,
}: {
  title: string;
  description?: string;
  action?: React.ReactNode;
  eyebrow?: string;
}) {
  // Last word of the title is set in the italic display serif — the brand's signature accent.
  const words = title.trim().split(" ");
  const last = words.pop();
  return (
    <div className="mb-8 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <p className="label-mono text-primary">{eyebrow || "Workspace"}</p>
        <h1 className="mt-3 text-[clamp(2rem,3.6vw,2.75rem)] font-semibold leading-none tracking-[-0.035em]">
          {words.length ? `${words.join(" ")} ` : ""}
          <span className="serif-accent">{last}</span>
        </h1>
        {description && (
          <p className="mt-3 max-w-[60ch] text-muted-foreground">{description}</p>
        )}
      </div>
      {action && <div className="flex flex-wrap items-center gap-2">{action}</div>}
    </div>
  );
}

const INTENT_DOT: Record<string, string> = {
  primary: "bg-primary",
  success: "bg-success",
  warning: "bg-warning",
  destructive: "bg-destructive",
  accent: "bg-accent",
};

export function StatCard({
  label,
  value,
  icon: Icon,
  intent = "primary",
  sub,
}: {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
  intent?: keyof typeof INTENT_DOT;
  sub?: React.ReactNode;
}) {
  return (
    <div className="group relative overflow-hidden rounded-2xl border border-border bg-card p-5 transition-[border-color,transform] duration-short ease-brand hover:-translate-y-0.5 hover:border-foreground/25">
      <div className="flex items-center justify-between">
        <p className="label-mono inline-flex items-center gap-2 text-muted-foreground">
          <span className={cn("h-1.5 w-1.5 rounded-full", INTENT_DOT[intent])} />
          {label}
        </p>
        <Icon className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-foreground" />
      </div>
      <p className="mt-6 font-serif text-[2.75rem] leading-none tracking-[-0.02em] tabular-nums">{value}</p>
      {sub && <div className="mt-3 text-xs text-muted-foreground">{sub}</div>}
    </div>
  );
}

export function SectionCard({
  title,
  description,
  action,
  children,
  className,
}: {
  title?: string;
  description?: string;
  action?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("rounded-2xl border border-border bg-card", className)}>
      {(title || action) && (
        <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
          <div>
            {title && <h3 className="text-[1.05rem] font-semibold tracking-[-0.02em]">{title}</h3>}
            {description && (
              <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
            )}
          </div>
          {action}
        </div>
      )}
      <div className="p-5">{children}</div>
    </div>
  );
}
