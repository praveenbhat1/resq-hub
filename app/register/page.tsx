"use client";

import * as React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { ArrowLeft, User, LifeBuoy, Check } from "lucide-react";
import { Logo } from "@/components/logo";
import { AuthPanel } from "@/components/auth-panel";
import { Button } from "@/components/ui/button";
import { Input, Field } from "@/components/ui/input";
import { Spinner } from "@/components/ui/misc";
import { cn } from "@/lib/utils";
import { api } from "@/lib/client";

export default function RegisterPage() {
  const router = useRouter();
  const [form, setForm] = React.useState({ name: "", email: "", phone: "", password: "" });
  const [role, setRole] = React.useState<"PUBLIC" | "RESPONDER">("PUBLIC");
  const [loading, setLoading] = React.useState(false);

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm((f) => ({ ...f, [k]: e.target.value }));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await api<{ user?: any; error?: string }>("/api/auth/register", {
        method: "POST",
        body: JSON.stringify({ ...form, role }),
      });
      if (res.error) throw new Error(res.error);
      toast.success("Account created. Welcome to ResQConnect!");
      router.push("/dashboard");
      router.refresh();
    } catch (err: any) {
      toast.error(err.message || "Registration failed");
      setLoading(false);
    }
  }

  return (
    <div className="grid min-h-screen lg:grid-cols-[1fr_1.05fr]">
      <div className="flex items-center justify-center px-6 py-16">
        <div className="w-full max-w-[420px]">
          <Link href="/" className="label-mono mb-10 inline-flex items-center gap-2 text-muted-foreground transition-colors hover:text-foreground">
            <ArrowLeft className="h-3.5 w-3.5" /> Back home
          </Link>
          <div className="mb-10 lg:hidden"><Logo /></div>

          <p className="label-mono text-primary">Create account</p>
          <h2 className="mt-3 text-4xl font-semibold tracking-[-0.035em]">
            Join the <span className="serif-accent">network</span>.
          </h2>
          <p className="mt-2 text-muted-foreground">
            It takes under a minute. Choose how you will help.
          </p>

          <div className="mt-8 grid grid-cols-2 gap-3" role="radiogroup" aria-label="Account type">
            {[
              { value: "PUBLIC", label: "Citizen", desc: "Report & get alerts", icon: User },
              { value: "RESPONDER", label: "Responder", desc: "Volunteer for rescues", icon: LifeBuoy },
            ].map((r) => (
              <button
                key={r.value}
                type="button"
                role="radio"
                aria-checked={role === r.value}
                onClick={() => setRole(r.value as any)}
                className={cn(
                  "relative rounded-2xl border p-4 text-left transition-[border-color,background-color] duration-short ease-brand",
                  role === r.value
                    ? "border-foreground bg-foreground text-background"
                    : "border-border bg-card hover:border-foreground/40"
                )}
              >
                {role === r.value && (
                  <span className="absolute right-3 top-3 flex h-5 w-5 items-center justify-center rounded-full bg-primary text-primary-foreground">
                    <Check className="h-3 w-3" />
                  </span>
                )}
                <r.icon className={cn("h-4 w-4", role === r.value ? "text-primary" : "text-primary")} />
                <div className="mt-5 text-sm font-semibold">{r.label}</div>
                <div className={cn("text-xs", role === r.value ? "text-background/60" : "text-muted-foreground")}>{r.desc}</div>
              </button>
            ))}
          </div>

          <form onSubmit={submit} className="mt-6 space-y-5">
            <Field label="Full name">
              <Input required autoComplete="name" value={form.name} placeholder="Jane Doe" onChange={set("name")} />
            </Field>
            <Field label="Email">
              <Input type="email" required autoComplete="email" value={form.email} placeholder="you@example.com" onChange={set("email")} />
            </Field>
            <Field label="Phone (optional)">
              <Input type="tel" autoComplete="tel" value={form.phone} placeholder="+91 98450 00000" onChange={set("phone")} />
            </Field>
            <Field label="Password" hint="At least 6 characters.">
              <Input type="password" required autoComplete="new-password" value={form.password} placeholder="••••••••" onChange={set("password")} />
            </Field>
            <Button type="submit" size="lg" className="w-full" disabled={loading}>
              {loading ? <Spinner /> : "Create account"}
            </Button>
          </form>

          <p className="mt-8 text-sm text-muted-foreground">
            Already have an account?{" "}
            <Link href="/login" className="font-medium text-foreground underline decoration-primary decoration-2 underline-offset-4 hover:text-primary">Sign in</Link>
          </p>
        </div>
      </div>

      <AuthPanel
        eyebrow="One platform · faster response"
        title="Help arrives faster when we're"
        accent="connected."
        points={[
          "Report incidents with precise location & severity",
          "Real-time emergency alerts and shelter updates",
          "Volunteer for rescue operations that need your skills",
          "Transparent feedback, reviewed and resolved",
        ]}
      />
    </div>
  );
}
