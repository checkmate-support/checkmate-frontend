'use client';

import { motion } from 'framer-motion';

interface Player {
  id: string;
  username: string;
  avatar?: string;
  eloRating: number;
}

interface PlayerInfoProps {
  player: Player | null;
  color: 'white' | 'black';
  isCurrentTurn: boolean;
}

export function PlayerInfo({ player, color, isCurrentTurn }: PlayerInfoProps) {
  if (!player) {
    return (
      <div className="bg-white/5 backdrop-blur-sm rounded-xl border-2 border-white/20 p-4">
        <p className="text-gray-400 text-center">Waiting for opponent...</p>
      </div>
    );
  }

  return (
    <motion.div
      className={`
        bg-white/5 backdrop-blur-sm rounded-xl border-2 p-4
        ${isCurrentTurn ? 'border-purple-500 bg-purple-500/10' : 'border-white/20'}
      `}
      animate={{
        scale: isCurrentTurn ? 1.02 : 1,
      }}
      transition={{ duration: 0.2 }}
    >
      <div className="flex items-center gap-4">
        {/* Avatar */}
        <div className="relative">
          {player.avatar ? (
            <img
              src={player.avatar}
              alt={player.username}
              className="w-12 h-12 rounded-full object-cover"
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <span className="text-white font-bold text-lg">
                {player.username[0].toUpperCase()}
              </span>
            </div>
          )}

          {/* Turn indicator */}
          {isCurrentTurn && (
            <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-black animate-pulse" />
          )}
        </div>

        {/* Player Info */}
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <div
              className={`
                w-3 h-3 rounded-full
                ${color === 'white' ? 'bg-white' : 'bg-zinc-800'}
              `}
            />
            <h3 className="text-white font-semibold">{player.username}</h3>
          </div>
          <p className="text-gray-400 text-sm">ELO: {player.eloRating}</p>
        </div>

        {/* Turn badge */}
        {isCurrentTurn && (
          <div className="px-3 py-1 bg-purple-500 rounded-full">
            <span className="text-white text-xs font-semibold">Your Turn</span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
