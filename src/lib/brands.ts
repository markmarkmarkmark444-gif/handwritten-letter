export type BrandKey = "inksent" | "letterbridge";

export interface Brand {
  key: BrandKey;
  name: string;
  tagline: string;
  description: string;
  colors: {
    primary: string;
    primaryDark: string;
    primaryLight: string;
    accent: string;
    accentLight: string;
    bg: string;
    bgAlt: string;
    text: string;
    textMuted: string;
  };
  basePath: string;
}

export const brands: Record<BrandKey, Brand> = {
  inksent: {
    key: "inksent",
    name: "InkSent",
    tagline: "Handwritten letters that close deals",
    description:
      "Send authentic handwritten letters to your clients at scale. Perfect for real estate agents, sales teams, and professionals who want to stand out.",
    colors: {
      primary: "#1e3a5f",      // navy
      primaryDark: "#0f2440",
      primaryLight: "#2d5a8e",
      accent: "#c9953c",       // warm gold
      accentLight: "#e8c878",
      bg: "#ffffff",
      bgAlt: "#f8f6f3",
      text: "#1a1a1a",
      textMuted: "#6b7280",
    },
    basePath: "/",
  },
  letterbridge: {
    key: "letterbridge",
    name: "LetterBridge",
    tagline: "Stay connected with the people who matter",
    description:
      "Send heartfelt handwritten letters and greeting cards to your loved ones in correctional facilities. We handle printing and mailing so you can focus on what to say.",
    colors: {
      primary: "#0d9488",      // teal
      primaryDark: "#0a7a70",
      primaryLight: "#14b8a6",
      accent: "#f59e0b",       // warm amber
      accentLight: "#fbbf24",
      bg: "#ffffff",
      bgAlt: "#f0fdfa",
      text: "#1a1a1a",
      textMuted: "#6b7280",
    },
    basePath: "/letterbridge",
  },
};

export function getBrand(path: string): Brand {
  if (path.startsWith("/letterbridge")) {
    return brands.letterbridge;
  }
  return brands.inksent;
}
