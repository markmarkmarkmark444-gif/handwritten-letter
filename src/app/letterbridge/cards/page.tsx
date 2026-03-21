import Link from "next/link";
import { brands } from "@/lib/brands";
import { greetingCards } from "@/lib/cards";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const brand = brands.letterbridge;
const c = brand.colors;

export default function GreetingCardsPage() {
  return (
    <div style={{ backgroundColor: c.bg }}>
      <Header brand={brand} />

      {/* Hero */}
      <section className="py-16 text-center" style={{ backgroundColor: c.bgAlt }}>
        <div className="mx-auto max-w-3xl px-6">
          <h1 className="text-4xl font-bold tracking-tight" style={{ color: c.primary }}>
            Greeting Cards
          </h1>
          <p className="mt-4 text-lg" style={{ color: c.textMuted }}>
            Choose an occasion, personalize your message, and we&apos;ll print a
            beautiful 5&times;7 handwritten greeting card and mail it for you.
          </p>
        </div>
      </section>

      {/* Card grid */}
      <section className="py-16">
        <div className="mx-auto max-w-5xl px-6">
          <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
            {greetingCards.map((card) => (
              <div
                key={card.id}
                id={card.id}
                className="group rounded-2xl border p-6 transition-shadow hover:shadow-lg"
                style={{ borderColor: c.primary + "20" }}
              >
                <div className="text-4xl">{card.emoji}</div>
                <h3
                  className="mt-4 text-xl font-bold"
                  style={{ color: c.primary }}
                >
                  {card.occasion}
                </h3>
                <p
                  className="mt-2 text-sm leading-relaxed"
                  style={{ color: c.textMuted }}
                >
                  {card.description}
                </p>

                {/* Card preview */}
                <div
                  className="mt-4 rounded-lg border p-4"
                  style={{
                    borderColor: c.primary + "15",
                    backgroundColor: c.bgAlt,
                    fontFamily: "Georgia, 'Times New Roman', serif",
                  }}
                >
                  <p
                    className="text-xs italic leading-relaxed whitespace-pre-line"
                    style={{ color: c.textMuted }}
                  >
                    {card.defaultMessage}
                  </p>
                </div>

                <div className="mt-4 flex items-center justify-between">
                  <span
                    className="text-xs font-medium"
                    style={{ color: c.textMuted }}
                  >
                    {card.width} &times; {card.height} card
                  </span>
                  <button
                    className="rounded-lg px-4 py-2 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                    style={{ backgroundColor: c.primary }}
                  >
                    Send This Card
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Custom message note */}
      <section className="py-12" style={{ backgroundColor: c.bgAlt }}>
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h3 className="text-lg font-semibold" style={{ color: c.primary }}>
            Every card is fully customizable
          </h3>
          <p className="mt-3 text-sm leading-relaxed" style={{ color: c.textMuted }}>
            The messages above are just starting points. Write your own message
            and we&apos;ll print it in beautiful handwriting on a 5&times;7 card.
            All cards are printed on facility-approved materials and mailed
            first-class via USPS.
          </p>
          <Link
            href="/letterbridge"
            className="mt-6 inline-block text-sm font-semibold hover:underline"
            style={{ color: c.primary }}
          >
            &larr; Back to LetterBridge
          </Link>
        </div>
      </section>

      <Footer brand={brand} />
    </div>
  );
}
