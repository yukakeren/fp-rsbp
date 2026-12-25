"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { Menu, X } from "lucide-react";
import Logo from "./Logo";

const links = [
  { href: "/beranda", label: "Beranda" },
  { href: "/diagnosis", label: "Diagnosis" },
  { href: "/cost-estimation", label: "Estimasi Biaya" },
  { href: "/bengkel", label: "Bengkel" },
  { href: "/parts-priority", label: "Suku Cadang" },
  { href: "/my-motorcycle", label: "Motor Saya" },
  { href: "/insights", label: "Insights" },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function isActive(href: string) {
    return pathname === href || pathname.startsWith(`${href}/`) ||
      (pathname === "/" && href === "/diagnosis");
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-card">
      <div className="mx-auto flex h-16 max-w-[1200px] items-center justify-between gap-6 px-5 md:px-8">
        <Logo />
        <nav className="hidden h-full items-center gap-6 lg:flex" aria-label="Navigasi utama">
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              className={`flex h-full items-center whitespace-nowrap border-b-2 text-sm font-semibold transition-colors ${
                isActive(href) ? "border-brand text-brand-dark" : "border-transparent text-body hover:text-ink"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() => setOpen((value) => !value)}
          className="grid size-11 place-items-center rounded-lg border border-line text-ink hover:bg-sand lg:hidden"
        >
          {open ? <X size={21} /> : <Menu size={21} />}
        </button>
      </div>

      {open && (
        <nav
          id="mobile-navigation"
          aria-label="Navigasi mobile"
          className="max-h-[calc(100dvh-4rem)] space-y-1 overflow-y-auto border-t border-line px-5 py-3 lg:hidden"
        >
          {links.map(({ href, label }) => (
            <Link
              key={href}
              href={href}
              aria-current={isActive(href) ? "page" : undefined}
              onClick={() => setOpen(false)}
              className={`flex min-h-11 items-center rounded-lg px-3 text-sm font-semibold ${
                isActive(href) ? "bg-peach text-brand-dark" : "text-body hover:bg-sand"
              }`}
            >
              {label}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
