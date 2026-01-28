'use client';

import { motion } from 'framer-motion';

interface Move {
  from: string;
  to: string;
  san: string;
  piece: string;
  timestamp: number;
}

interface MoveHistoryProps {
  moves: Move[];
}

export function MoveHistory({ moves }: MoveHistoryProps) {
  // Group moves into pairs (white, black)
  const movePairs: { white: Move; black?: Move }[] = [];

  for (let i = 0; i < moves.length; i += 2) {
    movePairs.push({
      white: moves[i],
      black: moves[i + 1],
    });
  }

  return (
    <div className="bg-white/5 backdrop-blur-sm rounded-xl border-2 border-white/20 p-4">
      <h3 className="text-white font-semibold mb-3 text-lg">Move History</h3>

      <div className="max-h-96 overflow-y-auto space-y-1">
        {movePairs.length === 0 ? (
          <p className="text-gray-400 text-sm text-center py-4">No moves yet</p>
        ) : (
          movePairs.map((pair, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.2 }}
              className="flex items-center gap-2 p-2 rounded-lg hover:bg-white/5 transition-colors"
            >
              <span className="text-gray-500 font-mono text-sm w-8">{index + 1}.</span>
              <span className="text-white font-mono flex-1">{pair.white.san}</span>
              {pair.black && <span className="text-white font-mono flex-1">{pair.black.san}</span>}
            </motion.div>
          ))
        )}
      </div>
    </div>
  );
}
