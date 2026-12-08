import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { AppShell } from "@/components/AppShell";

export const metadata: Metadata = {
  title: "Vector Lab — T-RexSim alpha workbench",
  description: "Write, simulate and compare T-RexSim alpha expressions against real market data.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-ink-950 text-mist-200 antialiased">
        <AppShell>{children}</AppShell>
      </body>
    </html>
  );
}
