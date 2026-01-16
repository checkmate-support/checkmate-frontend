'use client';

import { motion } from 'framer-motion';

export function AnimatedChessboard() {
  const tileSize = 120;
  const rows = 20;
  const cols = 20;
  const tiles = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      const isWhite = (row + col) % 2 === 0;
      tiles.push({ row, col, isWhite });
    }
  }

  return (
    <div className="absolute inset-0 overflow-hidden opacity-30">
      <div
        className="absolute flex flex-wrap"
        style={{
          width: `${cols * tileSize}px`,
          height: `${rows * tileSize}px`,
          left: '50%',
          top: '50%',
          transform: 'translate(-50%, -50%)',
        }}
      >
        {tiles.map((tile, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0.5 }}
            animate={{
              opacity: [0.5, 0.8, 0.5],
              scale: [1, 1.05, 1],
            }}
            transition={{
              duration: 3,
              delay: (tile.row * 0.1 + tile.col * 0.1) % 2,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{
              width: `${tileSize}px`,
              height: `${tileSize}px`,
            }}
            className={tile.isWhite ? 'bg-white' : 'bg-zinc-800'}
          />
        ))}
      </div>
    </div>
  );
}
