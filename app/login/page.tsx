"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, ShieldCheck, LifeBuoy, User } from "lucide-react";
import { Logo } from "@/components/logo";
import { AuthPanel } from "@/components/auth-panel";
import { Button } from "@/components/ui/button";
import { Input, Field } from "@/components/ui/input";
import { Spinner } from "@/components/ui/misc";
import { api } from "@/lib/client";

const DEMO = [
  { role: "Admin", email: "admin@resq.io", password: "admin123", icon: ShieldCheck },
  { role: "Responder", email: "responder@resq.io", password: "responder123", icon: LifeBuoy },
  { role: "Citizen", email: "citizen@resq.io", password: "citizen123", icon: User },
];

export default function LoginPage() {
  return (
    <React.Suspense fallback={null}>
      <LoginInner />
    </React.Suspense>
  );
}

function LoginInner() {
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);

  async function submit(e: React.FormEvent, creds?: { email: string; password: string }) {
    e.preventDefault();
    const payload = creds || { email, password };
    setLoading(true);
    try {
      const res = await api<{ user?: any; error?: string }>("/api/auth/login", {
        method: "POST",
        body: JSON.stringify(payload),
      });
      if (res.error) throw new Error(res.error);
      toast.success(`Welcome back, ${res.user.name.split(" ")[0]}!`);
      router.push(params.get("next") || "/dashboard");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Sign in failed");
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1.05fr_1fr]">
      <AuthPanel
        eyebrow="Command centre · sign in"
        title="Every second counts in a"
        accent="crisis."
        points={[
          "Coordinate reports, rescues and resources in one place",
          "Live alerts the moment they are broadcast",
          "Role-aware workspaces for citizens, responders and admins",
        ]}
      />

      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[400px]">
          <Link href="/" className="label-mono mb-10 inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" /> Back home
          </Link>
          <div className="mb-10 lg:hidden"><Logo /></div>

          <p className="label-mono text-primary">Sign in</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-[-0.035em]">
            Welcome <span className="serif-accent">back</span>.
          </h2>
          <p className="mt-2 text-muted-foreground">
            Enter your credentials to continue.
          </p>

          <form onSubmit={submit} className="mt-8 space-y-5">
            <Field label="Email">
              <Input type="email" required autoComplete="email" value={email} placeholder="you@example.com"
                onChange={(e) => setEmail(e.target.value)} />
            </Field>
            <Field label="Password">
              <Input type="password" required autoComplete="current-password" value={password} placeholder="••••••••"
                onChange={(e) => setPassword(e.target.value)} />
            </Field>
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? <Spinner /> : "Sign in"}
            </Button>
          </form>

          <div className="my-8 flex items-center gap-4">
            <div className="h-px flex-1 bg-border" />
            <span className="label-mono text-muted-foreground">Or try a demo account</span>
            <div className="h-px flex-1 bg-border" />
          </div>

          <div className="grid grid-cols-3 gap-2">
            {DEMO.map((d) => (
              <button
                key={d.role}
                disabled={loading}
                onClick={(e) => submit(e, { email: d.email, password: d.password })}
                className="group flex flex-col items-start gap-6 rounded-2xl border border-border bg-card p-4 text-left transition-[border-color,transform] duration-short ease-brand hover:-translate-y-0.5 hover:border-foreground/40 disabled:opacity-50"
              >
                <d.icon className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium">{d.role}</span>
              </button>
            ))}
          </div>

          <p className="mt-10 text-sm text-muted-foreground">
            Don&apos;t have an account?{" "}
            <Link href="/register" className="font-medium text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:text-primary">
              Create one
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
