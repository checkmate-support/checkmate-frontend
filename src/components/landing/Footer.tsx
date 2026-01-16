'use client';

import { motion } from 'framer-motion';

export function Footer() {
  return (
    <footer className="py-8 px-6 bg-black border-t border-zinc-800">
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        className="max-w-4xl mx-auto"
      >
        <div className="text-center space-y-4">
          <p className="text-sm text-gray-500">
            &copy; 2025 Checkmate Arena. All rights reserved.
          </p>
        </div>
      </motion.div>
    </footer>
  );
}
