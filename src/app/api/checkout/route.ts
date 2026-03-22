import { NextRequest, NextResponse } from "next/server";
import { getStripeServer } from "@/lib/stripe";
import { getPlanById } from "@/lib/plans";

export async function POST(req: NextRequest) {
  try {
    const { planId } = await req.json();

    const plan = getPlanById(planId);
    if (!plan) {
      return NextResponse.json({ error: "Invalid plan" }, { status: 400 });
    }

    const origin = req.headers.get("origin") || "http://localhost:3000";
    const successUrl =
      plan.brand === "letterbridge"
        ? `${origin}/letterbridge?checkout=success`
        : `${origin}/?checkout=success`;
    const cancelUrl =
      plan.brand === "letterbridge"
        ? `${origin}/letterbridge#pricing`
        : `${origin}/#pricing`;

    if (plan.mode === "subscription") {
      const session = await getStripeServer().checkout.sessions.create({
        mode: "subscription",
        line_items: [
          {
            price_data: {
              currency: "usd",
              recurring: { interval: "month" },
              product_data: {
                name: `${plan.brand === "letterbridge" ? "LetterBridge" : "InkSent"} — ${plan.name}`,
                description: plan.letters,
              },
              unit_amount: plan.price,
            },
            quantity: 1,
          },
        ],
        success_url: successUrl,
        cancel_url: cancelUrl,
      });

      return NextResponse.json({ url: session.url });
    }

    // One-time payment (Pay As You Go)
    const session = await getStripeServer().checkout.sessions.create({
      mode: "payment",
      line_items: [
        {
          price_data: {
            currency: "usd",
            product_data: {
              name: `${plan.brand === "letterbridge" ? "LetterBridge" : "InkSent"} — ${plan.name}`,
              description: plan.letters,
            },
            unit_amount: plan.price,
          },
          quantity: 1,
        },
      ],
      success_url: successUrl,
      cancel_url: cancelUrl,
    });

    return NextResponse.json({ url: session.url });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
