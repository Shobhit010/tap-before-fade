/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { Play, Trophy, Settings } from 'lucide-react';

interface MenuProps {
  onStart: () => void;
  highScore: number;
}

export const Menu: React.FC<MenuProps> = ({ onStart, highScore }) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-white p-8">
      <motion.div
        initial={{ y: -50, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="text-center mb-16"
      >
        <h1 className="text-6xl md:text-8xl font-black italic tracking-tighter mb-2 bg-gradient-to-br from-cyan-400 via-white to-magenta-500 bg-clip-text text-transparent">
          TAP BEFORE FADE
        </h1>
        <p className="text-gray-400 font-mono tracking-widest uppercase text-sm">
          Reaction • Focus • Speed
        </p>
      </motion.div>

      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ delay: 0.3 }}
        className="flex flex-col items-center gap-6 w-full max-w-xs"
      >
        <button
          onClick={onStart}
          className="group relative w-full bg-white text-black py-4 px-8 rounded-full font-bold text-xl overflow-hidden transition-all hover:scale-105 active:scale-95"
        >
          <div className="absolute inset-0 bg-gradient-to-r from-cyan-400 to-magenta-500 opacity-0 group-hover:opacity-10 transition-opacity" />
          <span className="flex items-center justify-center gap-2">
            <Play fill="currentColor" size={20} /> START SESSION
          </span>
        </button>

        <div className="flex flex-col items-center gap-1 opacity-60">
          <span className="text-[10px] uppercase font-mono tracking-widest">Personal Best</span>
          <div className="flex items-center gap-2">
            <Trophy size={14} className="text-yellow-500" />
            <span className="text-xl font-mono">{highScore.toLocaleString()}</span>
          </div>
        </div>
      </motion.div>

      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1 }}
        className="absolute bottom-12 text-gray-600 text-[10px] uppercase tracking-[0.3em] font-mono"
      >
        Designed for High Performance
      </motion.div>
    </div>
  );
};
