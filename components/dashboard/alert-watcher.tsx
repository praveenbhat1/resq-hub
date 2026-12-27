"use client";

import * as React from "react";
import { toast } from "sonner";
import { humanize } from "@/lib/constants";

/**
 * Polls the active-alerts feed and surfaces NEW high/urgent alerts as toasts
 * and (if permitted) native browser notifications. Mounted once in the shell.
 */
export function AlertWatcher() {
  const seen = React.useRef<Set<string> | null>(null);

  React.useEffect(() => {
    let stop = false;

    // Ask for notification permission (best-effort).
    if ("Notification" in window && Notification.permission === "default") {
      Notification.requestPermission().catch(() => {});
    }

    async function poll() {
      try {
        const res = await fetch("/api/alerts?active=1", { cache: "no-store" });
        if (!res.ok) return;
        const alerts: any[] = await res.json();

        // First run: record existing alerts so we don't notify for old ones.
        if (seen.current === null) {
          seen.current = new Set(alerts.map((a) => a.id));
          return;
        }

        for (const a of alerts) {
          if (seen.current.has(a.id)) continue;
          seen.current.add(a.id);
          if (a.priority === "URGENT" || a.priority === "HIGH") {
            toast(a.title, {
              description: a.message,
              duration: 8000,
              className: a.priority === "URGENT" ? "!border-destructive" : undefined,
            });
            if ("Notification" in window && Notification.permission === "granted") {
              try {
                new Notification(`🚨 ${humanize(a.type)}: ${a.title}`, {
                  body: a.message,
                  tag: a.id,
                });
              } catch {
                /* noop */
              }
            }
          }
        }
      } catch {
        /* offline / transient — ignore */
      }
    }

    poll();
    const id = setInterval(() => {
      if (!stop) poll();
    }, 30000);
    return () => {
      stop = true;
      clearInterval(id);
    };
  }, []);

  return null;
}
