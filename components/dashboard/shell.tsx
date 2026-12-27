"use client";

import * as React from "react";
import { Sidebar } from "./sidebar";
import { Topbar } from "./topbar";
import { AlertWatcher } from "./alert-watcher";
import type { SessionUser } from "@/lib/auth";
import type { Role } from "@/lib/constants";

export function DashboardShell({
  user,
  children,
}: {
  user: SessionUser;
  children: React.ReactNode;
}) {
  const [open, setOpen] = React.useState(false);
  return (
    <div className="min-h-screen bg-background">
      <Sidebar role={user.role as Role} open={open} onClose={() => setOpen(false)} />
      <div className="lg:pl-[17.5rem]">
        <Topbar user={user} onMenu={() => setOpen(true)} />
        <main id="main" className="mx-auto w-full max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">{children}</main>
      </div>
      <AlertWatcher />
    </div>
  );
}
