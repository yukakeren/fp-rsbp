"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import {
  Menu,
  X,
  Search,
  UserRound,
  Network,
} from "lucide-react";

import Logo from "./Logo";

const links = [
  {
    href: "/beranda",
    label: "Beranda",
  },
  {
    href: "/diagnosis",
    label: "Diagnosis",
  },
  {
    href: "/cost-estimation",
    label: "Estimasi Biaya",
  },
  {
    href: "/bengkel",
    label: "Bengkel",
  },
  {
    href: "/parts-priority",
    label: "Suku Cadang",
  },
  {
    href: "/insights",
    label: "Insights",
    icon: Network,
  },
];

export default function Navbar() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  function isActive(href: string) {
    return (
      pathname === href ||
      pathname.startsWith(`${href}/`)
    );
  }

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-cream/95 backdrop-blur">

      {/* Desktop Navbar */}
      <div className="mx-auto flex h-20 w-full max-w-[1920px] items-center justify-between gap-5 px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <div className="shrink-0">
          <Logo />
        </div>

        {/* Desktop Navigation */}
        <nav
          className="hidden items-center gap-5 xl:flex 2xl:gap-7"
          aria-label="Navigasi utama"
        >
          {links.map((link) => {
            const active = isActive(link.href);
            const Icon = link.icon;

            return (
              <Link
                key={link.href}
                href={link.href}
                aria-current={
                  active ? "page" : undefined
                }
                className={`
                  inline-flex items-center gap-1.5
                  whitespace-nowrap border-b-2 py-2
                  text-sm font-medium transition-colors
                  ${
                    active
                      ? "border-brand text-ink"
                      : "border-transparent text-body hover:text-ink"
                  }
                `}
              >
                {Icon && (
                  <Icon size={16} strokeWidth={1.8} />
                )}

                {link.label}
              </Link>
            );
          })}
        </nav>

        {/* Desktop Right Actions */}
        <div className="hidden shrink-0 items-center gap-3 xl:flex">

          {/* Search */}
          <button
            type="button"
            disabled
            aria-label="Pencarian"
            title="Fitur pencarian belum tersedia"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card text-ink transition-colors disabled:cursor-not-allowed"
          >
            <Search size={19} strokeWidth={2.3} />
          </button>

          {/* My Motorcycle */}
          <Link
            href="/my-motorcycle"
            aria-label="Motor Saya"
            title="Motor Saya"
            aria-current={
              isActive("/my-motorcycle")
                ? "page"
                : undefined
            }
            className={`
              flex h-10 w-10 items-center
              justify-center rounded-full border
              transition-colors
              ${
                isActive("/my-motorcycle")
                  ? "border-brand bg-peach text-brand-dark"
                  : "border-line bg-card text-ink hover:bg-sand"
              }
            `}
          >
            <UserRound
              size={19}
              strokeWidth={2.3}
            />
          </Link>

          {/* Start Diagnosis */}
          <Link
            href="/diagnosis"
            className="inline-flex items-center justify-center whitespace-nowrap rounded-full bg-brand px-5 py-2.5 text-sm font-semibold text-ink transition-colors hover:bg-brand-dark 2xl:px-6"
          >
            Mulai Diagnosis
          </Link>

        </div>

        {/* Mobile Menu Button */}
        <button
          type="button"
          aria-label={
            open ? "Tutup menu" : "Buka menu"
          }
          aria-expanded={open}
          aria-controls="mobile-navigation"
          onClick={() =>
            setOpen((value) => !value)
          }
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line bg-card text-ink xl:hidden"
        >
          {open ? (
            <X size={21} />
          ) : (
            <Menu size={21} />
          )}
        </button>

      </div>

      {/* Mobile Navigation */}
      {open && (
        <div
          id="mobile-navigation"
          className="border-t border-line bg-cream xl:hidden"
        >
          <nav
            className="flex flex-col gap-1 px-4 py-4 sm:px-6"
            aria-label="Navigasi mobile"
          >
            {links.map((link) => {
              const active = isActive(link.href);
              const Icon = link.icon;

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  aria-current={
                    active ? "page" : undefined
                  }
                  onClick={() => setOpen(false)}
                  className={`
                    flex items-center gap-2
                    rounded-xl px-4 py-3
                    text-sm font-medium transition-colors
                    ${
                      active
                        ? "bg-peach text-brand-dark"
                        : "text-body hover:bg-sand"
                    }
                  `}
                >
                  {Icon && <Icon size={17} />}

                  {link.label}
                </Link>
              );
            })}

            {/* Mobile Right Actions */}
            <div className="mt-3 flex gap-3 border-t border-line pt-4">

              <Link
                href="/my-motorcycle"
                onClick={() => setOpen(false)}
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-brand px-4 py-3 text-sm font-semibold text-ink"
              >
                <UserRound size={17} />
                Motor Saya
              </Link>

              <Link
                href="/diagnosis"
                onClick={() => setOpen(false)}
                className="inline-flex flex-1 items-center justify-center rounded-full bg-brand px-4 py-3 text-sm font-semibold text-ink"
              >
                Mulai Diagnosis
              </Link>

            </div>
          </nav>
        </div>
      )}

    </header>
  );
}