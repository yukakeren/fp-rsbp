
import type { Metadata } from "next";

import MyMotorcycle from "@/components/my-motorcycle/MyMotorcycle";

export const metadata: Metadata = {
  title: "My Motorcycle | MotorCare",
  description:
    "Kelola profil motor, jadwal perawatan, dan riwayat servis kendaraan bersama MotorCare.",
};

export default function MyMotorcyclePage() {
  return (
    <main className="min-h-screen bg-cream">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-10">
        <MyMotorcycle />
      </div>
    </main>
  );
}
