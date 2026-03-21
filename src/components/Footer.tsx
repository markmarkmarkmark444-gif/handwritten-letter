import Link from "next/link";
import { Brand } from "@/lib/brands";

export default function Footer({ brand }: { brand: Brand }) {
  const isLetterBridge = brand.key === "letterbridge";

  return (
    <footer
      className="border-t py-12"
      style={{
        borderColor: brand.colors.primary + "20",
        backgroundColor: brand.colors.bgAlt,
      }}
    >
      <div className="mx-auto max-w-6xl px-6">
        <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
          <div>
            <p
              className="text-lg font-bold"
              style={{ color: brand.colors.primary }}
            >
              {brand.name}
            </p>
            <p className="mt-1 text-sm" style={{ color: brand.colors.textMuted }}>
              {brand.tagline}
            </p>
          </div>

          <div className="flex gap-6 text-sm" style={{ color: brand.colors.textMuted }}>
            <Link href={brand.basePath} className="hover:underline">
              Home
            </Link>
            {isLetterBridge && (
              <Link href="/letterbridge/cards" className="hover:underline">
                Greeting Cards
              </Link>
            )}
            <Link href="#" className="hover:underline">
              Terms of Service
            </Link>
            <Link href="#" className="hover:underline">
              Privacy Policy
            </Link>
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between text-xs" style={{ color: brand.colors.textMuted }}>
          <p>&copy; {new Date().getFullYear()} {brand.name}. All rights reserved.</p>
          {!isLetterBridge && (
            <Link
              href="/letterbridge"
              className="hover:underline"
              style={{ color: brand.colors.primary }}
            >
              Looking to send letters to a loved one? Visit LetterBridge &rarr;
            </Link>
          )}
          {isLetterBridge && (
            <Link
              href="/"
              className="hover:underline"
              style={{ color: brand.colors.primary }}
            >
              Business solutions? Visit InkSent &rarr;
            </Link>
          )}
        </div>
      </div>
    </footer>
  );
}
