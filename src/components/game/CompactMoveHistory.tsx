'use client';

import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CompactMoveHistoryProps {
  moves: any[];
}

export function CompactMoveHistory({ moves }: CompactMoveHistoryProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  // Group moves into pairs (white, black)
  const movePairs: Array<{ white?: any; black?: any; number: number }> = [];
  for (let i = 0; i < moves.length; i += 2) {
    movePairs.push({
      white: moves[i],
      black: moves[i + 1],
      number: Math.floor(i / 2) + 1,
    });
  }

  if (moves.length === 0) {
    return (
      <div className="bg-zinc-900/50 border-t border-zinc-700 p-3 text-center text-gray-500 text-sm">
        No moves yet
      </div>
    );
  }

  return (
    <div className="bg-zinc-900/50 border-t border-zinc-700">
      {/* Header - Always Visible */}
      <button
        onClick={() => setIsExpanded(!isExpanded)}
        className="w-full px-4 py-2 flex items-center justify-between text-white hover:bg-zinc-800/50 transition-colors"
      >
        <span className="text-sm font-semibold">Move History ({moves.length})</span>
        <motion.svg
          animate={{ rotate: isExpanded ? 180 : 0 }}
          className="w-4 h-4"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
        </motion.svg>
      </button>

      {/* Expanded Content */}
      <AnimatePresence>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div className="max-h-32 overflow-y-auto px-4 pb-3">
              <div className="space-y-1">
                {movePairs.map((pair, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 text-sm font-mono text-gray-300"
                  >
                    <span className="text-gray-500 w-6">{pair.number}.</span>
                    <span className="flex-1">{pair.white?.san || '-'}</span>
                    {pair.black && <span className="flex-1">{pair.black.san}</span>}
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
