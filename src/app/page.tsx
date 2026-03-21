import { brands } from "@/lib/brands";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const brand = brands.inksent;
const c = brand.colors;

const plans = [
  {
    name: "Starter",
    price: "$99",
    period: "/mo",
    letters: "Up to 50 letters",
    features: [
      "Handwritten on premium stationery",
      "Custom return address",
      "Mail tracking",
      "Basic templates",
    ],
  },
  {
    name: "Growth",
    price: "$249",
    period: "/mo",
    letters: "Up to 200 letters",
    features: [
      "Everything in Starter",
      "Custom handwriting styles",
      "CRM integration",
      "Priority support",
    ],
    popular: true,
  },
  {
    name: "Pro",
    price: "$499",
    period: "/mo",
    letters: "Up to 500 letters",
    features: [
      "Everything in Growth",
      "Dedicated account manager",
      "API access",
      "Custom stationery design",
    ],
  },
];

const steps = [
  {
    step: "1",
    title: "Write your message",
    description:
      "Type your letter or choose from our professional templates designed for client outreach.",
  },
  {
    step: "2",
    title: "Upload your contacts",
    description:
      "Import your client list from a CSV or connect your CRM. We handle the addressing.",
  },
  {
    step: "3",
    title: "We print & mail",
    description:
      "Each letter is printed in realistic handwriting on premium stationery and mailed first-class.",
  },
];

export default function InkSentHome() {
  return (
    <div style={{ backgroundColor: c.bg }}>
      <Header brand={brand} />

      {/* Hero */}
      <section
        className="py-24 text-center"
        style={{ backgroundColor: c.bgAlt }}
      >
        <div className="mx-auto max-w-3xl px-6">
          <h1
            className="text-5xl font-bold leading-tight tracking-tight"
            style={{ color: c.primary }}
          >
            Handwritten letters
            <br />
            <span style={{ color: c.accent }}>that close deals</span>
          </h1>
          <p className="mt-6 text-lg leading-relaxed" style={{ color: c.textMuted }}>
            Your clients get dozens of emails a day. Stand out with a real
            handwritten letter. InkSent prints and mails authentic handwritten
            notes at scale — perfect for real estate agents, financial advisors,
            and sales teams.
          </p>
          <div className="mt-10 flex items-center justify-center gap-4">
            <button
              className="rounded-lg px-8 py-3 text-base font-semibold text-white transition-opacity hover:opacity-90"
              style={{ backgroundColor: c.primary }}
            >
              Start Sending Letters
            </button>
            <button
              className="rounded-lg border-2 px-8 py-3 text-base font-semibold transition-opacity hover:opacity-80"
              style={{ borderColor: c.primary, color: c.primary }}
            >
              See Samples
            </button>
          </div>
        </div>
      </section>

      {/* Social proof */}
      <section className="border-y py-8" style={{ borderColor: c.primary + "10" }}>
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-center gap-8 px-6 text-sm" style={{ color: c.textMuted }}>
          <span>Trusted by <strong style={{ color: c.primary }}>500+</strong> real estate professionals</span>
          <span className="hidden sm:inline">•</span>
          <span><strong style={{ color: c.primary }}>50,000+</strong> letters sent</span>
          <span className="hidden sm:inline">•</span>
          <span><strong style={{ color: c.primary }}>3x</strong> higher response rate than email</span>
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

      {/* Pricing */}
      <section
        id="pricing"
        className="py-20"
        style={{ backgroundColor: c.bgAlt }}
      >
        <div className="mx-auto max-w-5xl px-6">
          <h2
            className="text-center text-3xl font-bold"
            style={{ color: c.primary }}
          >
            Simple, Transparent Pricing
          </h2>
          <p className="mt-4 text-center" style={{ color: c.textMuted }}>
            No hidden fees. Cancel anytime.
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
                    Most Popular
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
            Ready to stand out from the inbox?
          </h2>
          <p className="mt-4 text-lg" style={{ color: c.accentLight }}>
            Join hundreds of professionals already using InkSent to build
            stronger client relationships.
          </p>
          <button
            className="mt-8 rounded-lg px-8 py-3 text-base font-semibold transition-opacity hover:opacity-90"
            style={{ backgroundColor: c.accent, color: c.primaryDark }}
          >
            Start Your Free Trial
          </button>
        </div>
      </section>

      <Footer brand={brand} />
    </div>
  );
}
