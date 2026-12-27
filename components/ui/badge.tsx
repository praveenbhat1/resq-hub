import * as React from "react";
import { cn } from "@/lib/utils";
import { STATUS_INTENT, humanize } from "@/lib/constants";

const INTENT_CLASSES: Record<string, string> = {
  success:
    "bg-success/10 text-success border-success/20",
  warning:
    "bg-warning/10 text-warning border-warning/20",
  destructive:
    "bg-destructive/10 text-destructive border-destructive/20",
  info: "bg-accent/10 text-accent border-accent/20",
  muted: "bg-muted text-muted-foreground border-border",
  primary: "bg-primary/10 text-primary border-primary/20",
};

export function Badge({
  className,
  intent = "muted",
  children,
}: {
  className?: string;
  intent?: keyof typeof INTENT_CLASSES;
  children: React.ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 text-xs font-medium",
        INTENT_CLASSES[intent],
        className
      )}
    >
      {children}
    </span>
  );
}

/** Auto-colored badge for any status/severity/priority enum value. */
export function StatusBadge({
  value,
  className,
}: {
  value?: string | null;
  className?: string;
}) {
  if (!value) return <span className="text-muted-foreground">—</span>;
  const intent = (STATUS_INTENT[value] || "muted") as keyof typeof INTENT_CLASSES;
  return (
    <Badge intent={intent} className={className}>
      {intent === "destructive" && (
        <span className="h-1.5 w-1.5 rounded-full bg-destructive" />
      )}
      {humanize(value)}
    </Badge>
  );
}
