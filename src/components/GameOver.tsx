/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { motion } from 'motion/react';
import { GameStats } from '../types';
import { RefreshCcw, Home, Trophy, Target, Zap } from 'lucide-react';

interface GameOverProps {
  stats: GameStats;
  onRestart: () => void;
  onMenu: () => void;
}

export const GameOver: React.FC<GameOverProps> = ({ stats, onRestart, onMenu }) => {
  const isNewHighScore = stats.score >= stats.highScore && stats.score > 0;

  return (
    <div className="flex flex-col items-center justify-center h-full text-white p-8 bg-black/60 backdrop-blur-xl">
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="text-center mb-8"
      >
        <h2 className="text-gray-500 font-mono text-sm uppercase tracking-[0.4em] mb-2">Session Ended</h2>
        <motion.div 
          animate={isNewHighScore ? { scale: [1, 1.1, 1] } : {}}
          transition={{ duration: 0.5, repeat: isNewHighScore ? Infinity : 0 }}
          className="text-7xl font-black tracking-tighter"
        >
          {stats.score.toLocaleString()}
        </motion.div>
        {isNewHighScore && (
          <p className="text-yellow-400 font-bold text-sm uppercase tracking-widest mt-2">New High Score!</p>
        )}
      </motion.div>

      <div className="grid grid-cols-2 gap-4 w-full max-w-sm mb-12">
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col items-center">
          <Target size={16} className="text-cyan-400 mb-1" />
          <span className="text-[10px] text-gray-500 uppercase font-mono">Accuracy</span>
          <span className="text-xl font-bold font-mono">{stats.accuracy}%</span>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col items-center">
          <Zap size={16} className="text-magenta-400 mb-1" />
          <span className="text-[10px] text-gray-500 uppercase font-mono">Max Combo</span>
          <span className="text-xl font-bold font-mono">{stats.maxCombo}</span>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col items-center">
          <Trophy size={16} className="text-yellow-500 mb-1" />
          <span className="text-[10px] text-gray-500 uppercase font-mono">Total Taps</span>
          <span className="text-xl font-bold font-mono">{stats.taps}</span>
        </div>
        <div className="bg-white/5 border border-white/10 rounded-2xl p-4 flex flex-col items-center">
          <RefreshCcw size={16} className="text-orange-500 mb-1" />
          <span className="text-[10px] text-gray-500 uppercase font-mono">Misses</span>
          <span className="text-xl font-bold font-mono">{stats.misses}</span>
        </div>
      </div>

      <div className="flex flex-col gap-4 w-full max-w-xs">
        <button
          onClick={onRestart}
          className="w-full bg-white text-black py-4 px-8 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-gray-200 transition-colors"
        >
          <RefreshCcw size={18} /> PLAY AGAIN
        </button>
        <button
          onClick={onMenu}
          className="w-full bg-white/10 text-white py-4 px-8 rounded-2xl font-bold flex items-center justify-center gap-2 hover:bg-white/20 transition-colors"
        >
          <Home size={18} /> MAIN MENU
        </button>
      </div>
    </div>
  );
};
