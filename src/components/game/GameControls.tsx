'use client';

import { motion } from 'framer-motion';
import { useState } from 'react';

interface GameControlsProps {
  onResign: () => void;
  onOfferDraw: () => void;
  onRespondDraw?: (accept: boolean) => void;
  showDrawOffer?: boolean;
  gameStatus: string;
}

export function GameControls({
  onResign,
  onOfferDraw,
  onRespondDraw,
  showDrawOffer = false,
  gameStatus,
}: GameControlsProps) {
  const [showResignConfirm, setShowResignConfirm] = useState(false);

  const isGameActive = gameStatus === 'IN_PROGRESS';

  return (
    <div className="space-y-3">
      {/* Draw Offer Response */}
      {showDrawOffer && onRespondDraw && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-blue-500/20 border-2 border-blue-500 rounded-xl p-4 backdrop-blur-sm"
        >
          <p className="text-white font-medium mb-3">Your opponent offered a draw</p>
          <div className="flex gap-2">
            <button
              onClick={() => onRespondDraw(true)}
              className="flex-1 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
            >
              Accept
            </button>
            <button
              onClick={() => onRespondDraw(false)}
              className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
            >
              Decline
            </button>
          </div>
        </motion.div>
      )}

      {/* Game Controls */}
      {isGameActive && (
        <div className="bg-white/5 backdrop-blur-sm rounded-xl border-2 border-white/20 p-4 space-y-3">
          <h3 className="text-white font-semibold mb-2">Game Controls</h3>

          {/* Offer Draw */}
          <button
            onClick={onOfferDraw}
            disabled={showDrawOffer}
            className="w-full px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-600 disabled:cursor-not-allowed text-white rounded-lg font-semibold transition-colors"
          >
            Offer Draw
          </button>

          {/* Resign */}
          {!showResignConfirm ? (
            <button
              onClick={() => setShowResignConfirm(true)}
              className="w-full px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
            >
              Resign
            </button>
          ) : (
            <div className="space-y-2">
              <p className="text-white text-sm">Are you sure you want to resign?</p>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    onResign();
                    setShowResignConfirm(false);
                  }}
                  className="flex-1 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
                >
                  Yes, Resign
                </button>
                <button
                  onClick={() => setShowResignConfirm(false)}
                  className="flex-1 px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-semibold transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Game Status */}
      {!isGameActive && (
        <div className="bg-white/5 backdrop-blur-sm rounded-xl border-2 border-white/20 p-4">
          <p className="text-white text-center font-medium">
            Game {gameStatus === 'COMPLETED' ? 'Completed' : gameStatus}
          </p>
        </div>
      )}
    </div>
  );
}
