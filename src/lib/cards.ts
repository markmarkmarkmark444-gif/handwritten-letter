export interface GreetingCardFormat {
  id: string;
  occasion: string;
  description: string;
  emoji: string;
  width: string;
  height: string;
  defaultMessage: string;
  available: boolean;
}

export const greetingCards: GreetingCardFormat[] = [
  {
    id: "mothers-day",
    occasion: "Mother's Day",
    description:
      "Show Mom how much she means to you with a heartfelt handwritten card.",
    emoji: "💐",
    width: "5in",
    height: "7in",
    defaultMessage:
      "Dear Mom,\n\nThinking of you today and every day. Your love and strength inspire me more than you know.\n\nWith all my love",
    available: true,
  },
  {
    id: "fathers-day",
    occasion: "Father's Day",
    description:
      "Let Dad know you're thinking of him with a personal handwritten note.",
    emoji: "👔",
    width: "5in",
    height: "7in",
    defaultMessage:
      "Dear Dad,\n\nI carry your wisdom with me every day. Thank you for always being there.\n\nWith love",
    available: true,
  },
  {
    id: "birthday",
    occasion: "Birthday",
    description:
      "Celebrate their special day with a card that feels personal and real.",
    emoji: "🎂",
    width: "5in",
    height: "7in",
    defaultMessage:
      "Happy Birthday!\n\nWishing you a day filled with joy and a year ahead filled with blessings.\n\nThinking of you",
    available: true,
  },
  {
    id: "christmas",
    occasion: "Christmas",
    description:
      "Spread holiday warmth with a handwritten Christmas greeting.",
    emoji: "🎄",
    width: "5in",
    height: "7in",
    defaultMessage:
      "Merry Christmas!\n\nMay this season bring you peace, comfort, and the warmth of knowing you are loved.\n\nWith love",
    available: true,
  },
  {
    id: "easter",
    occasion: "Easter",
    description:
      "Share hope and renewal with a thoughtful Easter card.",
    emoji: "🐣",
    width: "5in",
    height: "7in",
    defaultMessage:
      "Happy Easter!\n\nWishing you a season of hope, renewal, and brighter days ahead.\n\nThinking of you",
    available: true,
  },
  {
    id: "thanksgiving",
    occasion: "Thanksgiving",
    description:
      "Express gratitude and connection during the season of thanks.",
    emoji: "🍂",
    width: "5in",
    height: "7in",
    defaultMessage:
      "Happy Thanksgiving!\n\nI'm grateful for you and the bond we share. You are always in my thoughts.\n\nWith gratitude",
    available: true,
  },
  {
    id: "thinking-of-you",
    occasion: "Thinking of You",
    description:
      "No special occasion needed — just let them know they're on your mind.",
    emoji: "💌",
    width: "5in",
    height: "7in",
    defaultMessage:
      "Just wanted you to know that I'm thinking of you today. You are never far from my heart.\n\nWith love always",
    available: true,
  },
];

export function getCardByOccasion(id: string): GreetingCardFormat | undefined {
  return greetingCards.find((card) => card.id === id);
}
