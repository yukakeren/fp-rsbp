import Link from "next/link";
import Logo from "./Logo";
import Container from "@/components/ui/Container";

export default function Footer() {
  return (
    <footer className="border-t border-line bg-card">
      <Container className="flex flex-wrap items-center justify-between gap-5 py-7">
        <div className="space-y-2">
          <Logo />
          <p className="text-xs text-body">© 2026 MotorCare</p>
        </div>
        <nav className="flex flex-wrap gap-x-6 gap-y-3 text-sm font-medium text-body" aria-label="Navigasi footer">
          <Link href="/diagnosis" className="rounded-sm hover:text-brand-dark">Diagnosis</Link>
          <Link href="/my-motorcycle" className="rounded-sm hover:text-brand-dark">Motor Saya</Link>
          <Link href="/insights" className="rounded-sm hover:text-brand-dark">Insights</Link>
        </nav>
      </Container>
    </footer>
  );
}
