import Link from "next/link";
import { Logo } from "@/components/logo";
import { buttonVariants } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main id="main" className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <Link href="/" className="mb-16 rounded-full"><Logo /></Link>
      <p className="label-mono text-primary">Error 404 · signal lost</p>
      <h1 className="mt-6 font-serif text-[clamp(7rem,22vw,14rem)] italic leading-[0.8] tracking-[-0.04em]">
        Lost?
      </h1>
      <p className="mt-8 max-w-sm text-muted-foreground">
        This page doesn&apos;t exist or has moved. Let&apos;s get you back to safety.
      </p>
      <div className="mt-10 flex flex-col gap-3 sm:flex-row">
        <Link href="/" className={buttonVariants({ variant: "outline", size: "lg" })}>Back home</Link>
        <Link href="/dashboard" className={buttonVariants({ variant: "ink", size: "lg" })}>Go to dashboard</Link>
      </div>
    </main>
  );
}
