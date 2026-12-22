import type { Metadata } from "next";
import PartsPriority from "@/components/parts-priority/PartsPriority";

export const metadata: Metadata = {
  title: "Prioritas Suku Cadang | MotorCare",
  description: "Analisis cakupan suku cadang dan gejala kerusakan berdasarkan Knowledge Graph MotorCare.",
};

export default function PartsPriorityPage() {
  return (
    <div className="min-h-screen bg-cream">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <PartsPriority />
      </div>
    </div>
  );
}
