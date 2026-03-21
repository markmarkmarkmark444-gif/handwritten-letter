import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "InkSent — Handwritten Letters That Close Deals",
  description:
    "Send authentic handwritten letters to your clients at scale. Perfect for real estate agents, sales teams, and professionals.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-white text-[#1a1a1a]">{children}</body>
    </html>
  );
}
