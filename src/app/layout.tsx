import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense, type ReactNode } from "react";
import { AppProviders } from "@/components/providers/app-providers";
import { getRuntimeConfig } from "@/lib/runtime-config";
import "./globals.css";

export const metadata: Metadata = {
  title: "LendLoop — Neighborhood Tool Lending",
  description:
    "Browse available neighborhood tools, coordinate conflict-free borrow dates, and stay on top of returns.",
};

async function DynamicAppProviders({ children }: { children: ReactNode }) {
  await connection();
  const validated = getRuntimeConfig();
  const publicConfig = validated.ok ? validated.publicConfig : null;

  return <AppProviders config={publicConfig}>{children}</AppProviders>;
}

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body className="bg-background text-foreground min-h-screen antialiased">
        <Suspense fallback={null}>
          <DynamicAppProviders>{children}</DynamicAppProviders>
        </Suspense>
      </body>
    </html>
  );
}
