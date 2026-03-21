"use client";

import Link from "next/link";
import { Brand } from "@/lib/brands";

export default function Header({ brand }: { brand: Brand }) {
  const isLetterBridge = brand.key === "letterbridge";

  return (
    <header
      className="border-b"
      style={{ borderColor: brand.colors.primary + "20" }}
    >
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          href={brand.basePath}
          className="text-2xl font-bold tracking-tight"
          style={{
            color: brand.colors.primary,
            fontFamily: "system-ui, -apple-system, sans-serif",
          }}
        >
          {brand.name}
        </Link>

        <div className="flex items-center gap-6">
          {isLetterBridge && (
            <Link
              href="/letterbridge/cards"
              className="text-sm font-medium transition-colors hover:opacity-80"
              style={{ color: brand.colors.primary }}
            >
              Greeting Cards
            </Link>
          )}
          <Link
            href={isLetterBridge ? "/letterbridge#pricing" : "/#pricing"}
            className="text-sm font-medium transition-colors hover:opacity-80"
            style={{ color: brand.colors.textMuted }}
          >
            Pricing
          </Link>
          <Link
            href={isLetterBridge ? "/letterbridge#how-it-works" : "/#how-it-works"}
            className="text-sm font-medium transition-colors hover:opacity-80"
            style={{ color: brand.colors.textMuted }}
          >
            How It Works
          </Link>
          <button
            className="rounded-lg px-5 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
            style={{ backgroundColor: brand.colors.primary }}
          >
            Get Started
          </button>
        </div>
      </nav>
    </header>
  );
}
