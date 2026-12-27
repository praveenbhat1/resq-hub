import type { Metadata, Viewport } from "next";
import { Toaster } from "sonner";
import { ThemeProvider } from "@/components/theme-provider";

// Self-hosted fonts (playbook §2): grotesk + display serif + mono
import "@fontsource-variable/hanken-grotesk";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import "@fontsource/ibm-plex-mono/400.css";
import "@fontsource/ibm-plex-mono/500.css";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:4600"),
  title: {
    default: "ResQConnect — Coordinated disaster response",
    template: "%s · ResQConnect",
  },
  description:
    "ResQConnect connects citizens, rescue responders and administrators on one real-time platform for incident reporting, shelters, resources, rescue operations and emergency alerts.",
  manifest: "/manifest.webmanifest",
  icons: { icon: "/icon.svg", apple: "/icon.svg" },
  appleWebApp: { capable: true, title: "ResQConnect", statusBarStyle: "black-translucent" },
  openGraph: {
    title: "ResQConnect — Coordinated disaster response",
    description:
      "One real-time platform for citizens, responders and administrators — when seconds matter.",
    siteName: "ResQConnect",
    type: "website",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#141210" },
    { media: "(prefers-color-scheme: light)", color: "#f6f2ea" },
  ],
  width: "device-width",
  initialScale: 1,
};

const FONT_VARS = {
  "--font-sans": '"Hanken Grotesk Variable", "Hanken Grotesk"',
  "--font-serif": '"Instrument Serif"',
  "--font-mono": '"IBM Plex Mono"',
} as React.CSSProperties;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning style={FONT_VARS}>
      <body className="grain font-sans antialiased">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-full focus:bg-foreground focus:px-4 focus:py-2 focus:text-background"
        >
          Skip to content
        </a>
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem={false}
          disableTransitionOnChange
        >
          {children}
          <Toaster
            position="top-right"
            closeButton
            theme="system"
            toastOptions={{
              classNames: {
                toast:
                  "!rounded-2xl !border-border !bg-card !text-foreground !font-sans !shadow-xl",
              },
            }}
          />
        </ThemeProvider>
      </body>
    </html>
  );
}
