import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Caveat } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});
const caveat = Caveat({
  subsets: ["latin"],
  variable: "--font-caveat",
  display: "swap",
});

export const metadata: Metadata = {
  title: "MotorCare — Rawat motor, lebih pintar",
  description:
    "Diagnosis gejala motor lewat pertanyaan ya/tidak, lengkap dengan perbaikan, suku cadang, estimasi biaya, dan rekomendasi bengkel.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id" className={`${jakarta.variable} ${caveat.variable}`}>
      <body className="flex min-h-dvh flex-col bg-cream font-sans text-body antialiased">{children}</body>
    </html>
  );
}
