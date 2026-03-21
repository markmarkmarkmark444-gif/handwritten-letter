"use client";

import { Brand } from "@/lib/brands";
import { PricePlan } from "@/lib/plans";
import { getStripe } from "@/lib/stripe-client";
import { useState } from "react";

export default function PricingCard({
  plan,
  brand,
}: {
  plan: PricePlan;
  brand: Brand;
}) {
  const c = brand.colors;
  const [loading, setLoading] = useState(false);

  async function handleCheckout() {
    setLoading(true);
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId: plan.id }),
      });
      const data = await res.json();
      if (data.url) {
        const stripe = await getStripe();
        if (stripe) {
          window.location.href = data.url;
        }
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="relative rounded-2xl border p-8"
      style={{
        borderColor: plan.popular ? c.accent : c.primary + "20",
        backgroundColor: c.bg,
        boxShadow: plan.popular ? `0 0 0 2px ${c.accent}` : undefined,
      }}
    >
      {plan.popular && (
        <span
          className="absolute -top-3 left-1/2 -translate-x-1/2 rounded-full px-4 py-1 text-xs font-bold text-white"
          style={{ backgroundColor: c.accent }}
        >
          {brand.key === "letterbridge" ? "Best Value" : "Most Popular"}
        </span>
      )}
      <h3 className="text-xl font-bold" style={{ color: c.primary }}>
        {plan.name}
      </h3>
      <div className="mt-4 flex items-baseline gap-1">
        <span className="text-4xl font-bold" style={{ color: c.primary }}>
          {plan.priceLabel}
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
        onClick={handleCheckout}
        disabled={loading}
        className="mt-8 w-full rounded-lg py-3 text-sm font-semibold text-white transition-opacity hover:opacity-90 disabled:opacity-50"
        style={{
          backgroundColor: plan.popular ? c.accent : c.primary,
        }}
      >
        {loading ? "Redirecting..." : "Get Started"}
      </button>
    </div>
  );
}
