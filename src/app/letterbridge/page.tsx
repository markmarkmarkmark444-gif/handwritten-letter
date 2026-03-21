import Link from "next/link";
import { brands } from "@/lib/brands";
import { greetingCards } from "@/lib/cards";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const brand = brands.letterbridge;
const c = brand.colors;

const plans = [
  {
    name: "Basic",
    price: "$20",
    period: "/mo",
    letters: "Up to 4 letters",
    features: [
      "Handwritten on white stationery",
      "Facility-compliant formatting",
      "Mail tracking",
      "1 greeting card per month",
    ],
  },
  {
    name: "Standard",
    price: "$40",
    period: "/mo",
    letters: "Up to 10 letters",
    features: [
      "Everything in Basic",
      "All greeting card occasions",
      "Photo printing (where allowed)",
      "Priority mailing",
    ],
    popular: true,
  },
  {
    name: "Pay As You Go",
    price: "$5",
    period: "/letter",
    letters: "No commitment",
    features: [
      "Single letter at a time",
      "Facility-compliant formatting",
      "Mail tracking",
      "Greeting cards available",
    ],
  },
];

const steps = [
  {
    step: "1",
    title: "Write your letter",
    description:
      "Type your message or pick a greeting card. We'll format it to meet facility requirements.",
  },
  {
    step: "2",
    title: "Enter the address",
    description:
      "Provide the facility name and your loved one's ID. We verify the address and mail rules.",
  },
  {
    step: "3",
    title: "We print & mail",
    description:
      "Your letter is printed in handwriting on approved white paper and sent via USPS first-class mail.",
  },
];

export default function LetterBridgeHome() {
  return (
    <div style={{ backgroundColor: c.bg }}>
      <Header brand={brand} />

      {/* Hero */}
      <section className="py-24 text-center" style={{ backgroundColor: c.bgAlt }}>
        <div className="mx-auto max-w-3xl px-6">
          <h1
            className="text-5xl font-bold leading-tight tracking-tight"
            style={{ color: c.primary }}
          >
            Stay connected with
            <br />
            <span style={{ color: c.accent }}>the people who matter</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed" style={{ color: c.textMuted }}>
            Distance doesn&apos;t have to mean silence. LetterBridge makes it easy to
            send heartfelt handwritten letters and greeting cards to your loved
            ones. We handle the printing, formatting, and mailing — you just
            write what&apos;s in your heart.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <button
              className="rounded-lg px-8 py-3 text-base font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: c.primary }}
            >
              Send a Letter
            </button>
            <Link
              href="/letterbridge/cards"
              className="rounded-lg border-2 px-8 py-3 text-base font-semibold transition-opacity hover:opacity-80"
              style={{ borderColor: c.primary, color: c.primary }}
            >
              Browse Greeting Cards
            </Link>
          </div>
        </div>
      </section>

      {/* Greeting cards preview */}
      <section className="border-y py-12" style={{ borderColor: c.primary + "10" }}>
        <div className="mx-auto max-w-5xl px-6">
          <h2 className="text-center text-xl font-semibold" style={{ color: c.primary }}>
            Greeting Cards for Every Occasion
          </h2>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            {greetingCards.map((card) => (
              <Link
                key={card.id}
                href={`/letterbridge/cards#${card.id}`}
                className="flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors hover:text-white"
                style={{
                  borderColor: c.primary + "30",
                  color: c.primary,
                }}
                onMouseEnter={undefined}
              >
                <span>{card.emoji}</span>
                {card.occasion}
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-20">
        <div className="mx-auto max-w-5xl px-6">
          <h2
            className="text-center text-3xl font-bold"
            style={{ color: c.primary }}
          >
            How It Works
          </h2>
          <div className="mt-14 grid gap-10 md:grid-cols-3">
            {steps.map((s) => (
              <div key={s.step} className="text-center">
                <div
                  className="mx-auto flex h-14 w-14 items-center justify-center rounded-full text-xl font-bold text-white"
                  style={{ backgroundColor: c.accent }}
                >
                  {s.step}
                </div>
                <h3 className="mt-5 text-xl font-semibold" style={{ color: c.primary }}>
                  {s.title}
                </h3>
                <p className="mt-3 leading-relaxed" style={{ color: c.textMuted }}>
                  {s.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Compliance note */}
      <section className="py-12" style={{ backgroundColor: c.bgAlt }}>
        <div className="mx-auto max-w-3xl px-6 text-center">
          <h3 className="text-lg font-semibold" style={{ color: c.primary }}>
            Facility-Compliant Mail
          </h3>
          <p className="mt-3 text-sm leading-relaxed" style={{ color: c.textMuted }}>
            Every letter is printed on plain white paper and formatted to meet
            correctional facility mail requirements. We verify mail rules for
            facilities across ME, NH, VT, and MA — and growing.
          </p>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20">
        <div className="mx-auto max-w-5xl px-6">
          <h2
            className="text-center text-3xl font-bold"
            style={{ color: c.primary }}
          >
            Affordable Plans
          </h2>
          <p className="mt-4 text-center" style={{ color: c.textMuted }}>
            Stay connected without breaking the bank.
          </p>
          <div className="mt-12 grid gap-8 md:grid-cols-3">
            {plans.map((plan) => (
              <div
                key={plan.name}
                className="relative rounded-2xl border p-8"
                style={{
                  borderColor: plan.popular ? c.accent : c.primary + "20",
                  backgroundColor: c.bg,
                  boxShadow: plan.popular
                    ? `0 0 0 2px ${c.accent}`
                    : undefined,
                }}
              >
                {plan.popular && (
                  <span
                    className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-4 py-1 text-xs font-bold text-white"
                    style={{ backgroundColor: c.accent }}
                  >
                    Best Value
                  </span>
                )}
                <h3 className="text-xl font-bold" style={{ color: c.primary }}>
                  {plan.name}
                </h3>
                <div className="mt-4 flex items-baseline gap-1">
                  <span
                    className="text-4xl font-bold"
                    style={{ color: c.primary }}
                  >
                    {plan.price}
                  </span>
                  <span style={{ color: c.textMuted }}>{plan.period}</span>
                </div>
                <p className="mt-2 text-sm" style={{ color: c.textMuted }}>
                  {plan.letters}
                </p>
                <ul className="mt-6 space-y-3">
                  {plan.features.map((f) => (
                    <li
                      key={f}
                      className="flex items-start gap-2 text-sm"
                      style={{ color: c.text }}
                    >
                      <span style={{ color: c.accent }}>&#10003;</span>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  className="mt-8 w-full rounded-lg py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: plan.popular ? c.accent : c.primary,
                  }}
                >
                  Get Started
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 text-center" style={{ backgroundColor: c.primary }}>
        <div className="mx-auto max-w-2xl px-6">
          <h2 className="text-3xl font-bold text-white">
            Your words matter more than you know
          </h2>
          <p className="mt-4 text-lg" style={{ color: c.accentLight }}>
            A handwritten letter can brighten someone&apos;s entire week. Start
            sending today.
          </p>
          <button
            className="mt-8 rounded-lg px-8 py-3 text-base font-semibold transition-opacity hover:opacity-90"
            style={{ backgroundColor: c.accent, color: c.primaryDark }}
          >
            Send Your First Letter Free
          </button>
        </div>
      </section>

      <Footer brand={brand} />
    </div>
  );
}
