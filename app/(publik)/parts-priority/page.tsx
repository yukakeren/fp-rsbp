import type { Metadata } from "next";
import PartsPriority from "@/components/parts-priority/PartsPriority";

export const metadata: Metadata = {
  title: "Prioritas Suku Cadang | MotorCare",
  description: "Analisis cakupan suku cadang dan gejala kerusakan berdasarkan Knowledge Graph MotorCare.",
};

export default function PartsPriorityPage() {
  return (
    <div className="min-h-screen bg-cream">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8 lg:py-12">
        <PartsPriority />
      </div>
    </div>
  );
}
