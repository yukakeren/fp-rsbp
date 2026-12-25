
import type { Metadata } from "next";

import MyMotorcycle from "@/components/my-motorcycle/MyMotorcycle";

export const metadata: Metadata = {
  title: "My Motorcycle | MotorCare",
  description:
    "Kelola profil motor, jadwal perawatan, dan riwayat servis kendaraan bersama MotorCare.",
};

export default function MyMotorcyclePage() {
  return (
    <div className="bg-cream">
      <div className="mx-auto w-full max-w-[1200px] px-5 py-8 md:px-8 lg:py-12">
        <MyMotorcycle />
      </div>
    </div>
  );
}
