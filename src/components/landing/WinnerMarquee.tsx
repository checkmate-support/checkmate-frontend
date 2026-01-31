"use client";

import { ScrollVelocityRow } from "@/components/ui/scroll-based-velocity";

const winnerAnnouncements = [
  { text: "+500 USDC", user: "CryptoKing99 just won!" },
  { text: "+500 USDC", user: "ChessNinja48 just won!" },
  { text: "New Match", user: "Magnus_x vs DeepBlue_06" },
  { text: "+500 USDC", user: "QueenSlayer77 just won!" },
  { text: "+250 USDC", user: "RookMaster just won!" },
];

export function WinnerMarquee() {
  return (
    <div className="w-full overflow-hidden bg-[#0a0a0a] border-y border-white-20 py-1.5 sm:py-2">
      <ScrollVelocityRow baseVelocity={1}>
        <div className="flex items-center gap-6 sm:gap-8">
          {winnerAnnouncements.map((announcement, index) => (
            <span
              key={index}
              className="font-mono text-sm sm:text-base font-normal whitespace-nowrap"
            >
              <span className="text-gold-accent">{announcement.text}</span>{" "}
              &nbsp;
              <span className="text-white-20"> {announcement.user}</span>
            </span>
          ))}
        </div>
      </ScrollVelocityRow>
    </div>
  );
}
