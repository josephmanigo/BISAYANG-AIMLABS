"use client";

import dynamic from "next/dynamic";
import { Watermark } from "@/components/watermark";

const AimTrainerApp = dynamic(
  () =>
    import("@/components/aim-trainer/aim-trainer-app").then(
      (mod) => mod.AimTrainerApp
    ),
  { ssr: false }
);

export default function HomePage() {
  return (
    <main className="min-h-screen bg-background">
      <AimTrainerApp />
      <Watermark />
    </main>
  );
}
