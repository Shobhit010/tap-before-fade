/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { motion, AnimatePresence } from 'motion/react';
import React, { useEffect, useState } from 'react';
import { TileData, TileType } from '../types';

interface TileProps {
  data: TileData;
  onTap: (id: string) => void;
  onExpire: (id: string) => void;
}

export const Tile: React.FC<TileProps> = ({ data, onTap, onExpire }) => {
  const [hasExpired, setHasExpired] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      if (!data.isTapped) {
        setHasExpired(true);
        onExpire(data.id);
      }
    }, data.lifespan);

    return () => clearTimeout(timer);
  }, [data.id, data.lifespan, data.isTapped, onExpire]);

  if (data.isTapped) return null;

  const getStyles = () => {
    switch (data.type) {
      case TileType.BONUS:
        return {
          boxShadow: `0 0 20px ${data.color}, 0 0 40px ${data.color}`,
          borderWidth: '2px',
        };
      case TileType.DANGER:
        return {
          boxShadow: `0 0 15px #ff0000`,
          borderWidth: '3px',
          borderColor: '#ff0000',
        };
      default:
        return {
          boxShadow: `0 0 10px ${data.color}`,
        };
    }
  };

  return (
    <motion.div
      initial={{ scale: 0, opacity: 1, rotate: -45 }}
      animate={{ 
        scale: 1, 
        opacity: [1, 1, 0.5, 0],
        rotate: 0,
      }}
      exit={{ scale: 1.5, opacity: 0 }}
      transition={{ 
        duration: data.lifespan / 1000,
        times: [0, 0.7, 0.9, 1],
        ease: "linear"
      }}
      className="absolute flex items-center justify-center cursor-pointer select-none touch-none"
      style={{
        left: `${data.x}%`,
        top: `${data.y}%`,
        transform: 'translate(-50%, -50%)',
        width: `${data.size}px`,
        height: `${data.size}px`,
      }}
      onPointerDown={(e) => {
        e.stopPropagation();
        onTap(data.id);
      }}
    >
      <div 
        className="w-full h-full rounded-2xl border-2 transition-transform active:scale-90"
        style={{
          borderColor: data.color,
          backgroundColor: `${data.color}15`,
          boxShadow: `0 0 15px ${data.color}44, inset 0 0 10px ${data.color}22`,
          ...getStyles()
        }}
      >
        {/* Inner glow pulse */}
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="w-full h-full rounded-2xl shadow-[inset_0_0_20px_rgba(255,255,255,0.1)]"
          style={{ backgroundColor: data.color, filter: 'blur(12px)', opacity: 0.1 }}
        />
      </div>

      {/* Symbol for special tiles */}
      {data.type === TileType.BONUS && (
        <div className="absolute flex flex-col items-center justify-center pointer-events-none">
          <span className="text-white font-black text-xl italic tracking-tighter shadow-lg shadow-black/50">2X</span>
        </div>
      )}
      {data.type === TileType.DANGER && (
        <div className="absolute flex items-center justify-center pointer-events-none">
          <div className="w-1.5 h-6 bg-red-500 rounded-full mb-1 shadow-lg shadow-red-500/50" />
          <div className="absolute top-8 w-1.5 h-1.5 bg-red-500 rounded-full shadow-lg shadow-red-500/50" />
        </div>
      )}
    </motion.div>
  );
};
