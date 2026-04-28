/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { GameStats } from '../types';
import { Heart } from 'lucide-react';

interface HUDProps {
  stats: GameStats;
  lives: number;
  maxLives: number;
  combo: number;
}

export const HUD: React.FC<HUDProps> = ({ stats, lives, maxLives, combo }) => {
  return (
    <div className="absolute top-0 left-0 w-full p-6 flex justify-between items-start pointer-events-none z-50">
      <div className="flex flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className="text-gray-400 font-mono text-xs uppercase tracking-widest">Score</span>
          <motion.span 
            key={stats.score}
            initial={{ scale: 1.2, color: '#fff' }}
            animate={{ scale: 1, color: '#fff' }}
            className="text-3xl font-bold font-mono tracking-tighter"
          >
            {stats.score.toLocaleString()}
          </motion.span>
        </div>
        
        <AnimatePresence>
          {combo > 1 && (
            <motion.div 
              initial={{ x: -20, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: -20, opacity: 0 }}
              className="flex items-center gap-2"
            >
              <span className="text-cyan-400 font-bold text-lg italic">x{combo} COMBO</span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="flex flex-col items-end gap-3">
        <div className="flex gap-2">
          {Array.from({ length: maxLives }).map((_, i) => (
            <motion.div
              key={i}
              initial={{ scale: 1 }}
              animate={{ 
                scale: i < lives ? 1 : 0.8,
                opacity: i < lives ? 1 : 0.2,
                filter: i < lives ? 'drop-shadow(0 0 8px #ff4444)' : 'none'
              }}
            >
              <Heart 
                size={24} 
                fill={i < lives ? "#ff4444" : "transparent"} 
                color={i < lives ? "#ff4444" : "#444"} 
              />
            </motion.div>
          ))}
        </div>

        <div className="flex flex-col items-end">
          <span className="text-gray-500 font-mono text-[10px] uppercase tracking-widest">Accuracy</span>
          <span className="text-white font-mono text-sm">{stats.accuracy}%</span>
        </div>
      </div>
    </div>
  );
};
