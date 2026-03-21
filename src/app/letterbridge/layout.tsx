import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "LetterBridge — Stay Connected With the People Who Matter",
  description:
    "Send heartfelt handwritten letters and greeting cards to your loved ones in correctional facilities. We handle printing and mailing.",
};

export default function LetterBridgeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
