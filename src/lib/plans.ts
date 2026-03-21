import { BrandKey } from "./brands";

export interface PricePlan {
  id: string;
  brand: BrandKey;
  name: string;
  price: number;
  period: string;
  priceLabel: string;
  letters: string;
  features: string[];
  popular?: boolean;
  mode: "subscription" | "payment";
}

export const inksentPlans: PricePlan[] = [
  {
    id: "inksent-starter",
    brand: "inksent",
    name: "Starter",
    price: 9900,
    period: "/mo",
    priceLabel: "$99",
    letters: "Up to 50 letters",
    features: [
      "Handwritten on premium stationery",
      "Custom return address",
      "Mail tracking",
      "Basic templates",
    ],
    mode: "subscription",
  },
  {
    id: "inksent-growth",
    brand: "inksent",
    name: "Growth",
    price: 24900,
    period: "/mo",
    priceLabel: "$249",
    letters: "Up to 200 letters",
    features: [
      "Everything in Starter",
      "Custom handwriting styles",
      "CRM integration",
      "Priority support",
    ],
    popular: true,
    mode: "subscription",
  },
  {
    id: "inksent-pro",
    brand: "inksent",
    name: "Pro",
    price: 49900,
    period: "/mo",
    priceLabel: "$499",
    letters: "Up to 500 letters",
    features: [
      "Everything in Growth",
      "Dedicated account manager",
      "API access",
      "Custom stationery design",
    ],
    mode: "subscription",
  },
];

export const letterbridgePlans: PricePlan[] = [
  {
    id: "letterbridge-basic",
    brand: "letterbridge",
    name: "Basic",
    price: 2000,
    period: "/mo",
    priceLabel: "$20",
    letters: "Up to 4 letters",
    features: [
      "Handwritten on white stationery",
      "Facility-compliant formatting",
      "Mail tracking",
      "1 greeting card per month",
    ],
    mode: "subscription",
  },
  {
    id: "letterbridge-standard",
    brand: "letterbridge",
    name: "Standard",
    price: 4000,
    period: "/mo",
    priceLabel: "$40",
    letters: "Up to 10 letters",
    features: [
      "Everything in Basic",
      "All greeting card occasions",
      "Photo printing (where allowed)",
      "Priority mailing",
    ],
    popular: true,
    mode: "subscription",
  },
  {
    id: "letterbridge-paygo",
    brand: "letterbridge",
    name: "Pay As You Go",
    price: 500,
    period: "/letter",
    priceLabel: "$5",
    letters: "No commitment",
    features: [
      "Single letter at a time",
      "Facility-compliant formatting",
      "Mail tracking",
      "Greeting cards available",
    ],
    mode: "payment",
  },
];

export const allPlans = [...inksentPlans, ...letterbridgePlans];

export function getPlanById(id: string): PricePlan | undefined {
  return allPlans.find((p) => p.id === id);
}
