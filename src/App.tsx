/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { GameState, TileData, GameStats, TileType } from './types';
import { 
  INITIAL_SPAWN_RATE, 
  MIN_SPAWN_RATE, 
  SPAWN_ACCELERATION, 
  INITIAL_LIFESPAN, 
  MIN_LIFESPAN, 
  LIFESPAN_DECAY, 
  MAX_LIVES,
  NEON_COLORS,
  GAME_BOUNDS_PADDING
} from './constants';
import { Tile } from './components/Tile';
import { HUD } from './components/HUD';
import { Menu } from './components/Menu';
import { GameOver } from './components/GameOver';
import { sounds } from './utils/sounds';

export default function App() {
  const [gameState, setGameState] = useState<GameState>(GameState.MENU);
  const [tiles, setTiles] = useState<TileData[]>([]);
  const [lives, setLives] = useState(MAX_LIVES);
  const [combo, setCombo] = useState(0);
  const [stats, setStats] = useState<GameStats>({
    score: 0,
    highScore: parseInt(localStorage.getItem('tapBeforeFade_highscore') || '0'),
    taps: 0,
    misses: 0,
    maxCombo: 0,
    accuracy: 100,
  });

  const nextTileId = useRef(0);
  const spawnTimer = useRef<NodeJS.Timeout | null>(null);
  const currentSpawnRate = useRef(INITIAL_SPAWN_RATE);
  const currentLifespan = useRef(INITIAL_LIFESPAN);
  const gameStartTime = useRef(0);

  const updateAccuracy = useCallback((taps: number, misses: number) => {
    const total = taps + misses;
    if (total === 0) return 100;
    return Math.round((taps / total) * 100);
  }, []);

  const spawnTile = useCallback(() => {
    const id = `tile-${nextTileId.current++}`;
    const x = GAME_BOUNDS_PADDING + Math.random() * (100 - GAME_BOUNDS_PADDING * 2);
    const y = GAME_BOUNDS_PADDING + Math.random() * (100 - GAME_BOUNDS_PADDING * 2);
    
    // Weighted random for special tiles
    const rand = Math.random();
    let type = TileType.NORMAL;
    if (rand > 0.95) type = TileType.BONUS;
    else if (rand > 0.90) type = TileType.DANGER;
    
    const newTile: TileData = {
      id,
      x,
      y,
      size: 60 + Math.random() * 40,
      color: NEON_COLORS[Math.floor(Math.random() * NEON_COLORS.length)],
      createdAt: Date.now(),
      lifespan: currentLifespan.current,
      isTapped: false,
      type,
    };

    setTiles(prev => [...prev, newTile]);

    // Accelerate game
    currentSpawnRate.current = Math.max(MIN_SPAWN_RATE, currentSpawnRate.current - SPAWN_ACCELERATION);
    currentLifespan.current = Math.max(MIN_LIFESPAN, currentLifespan.current - LIFESPAN_DECAY);

    spawnTimer.current = setTimeout(spawnTile, currentSpawnRate.current);
  }, []);

  const startGame = () => {
    sounds.playStart();
    setGameState(GameState.PLAYING);
    setTiles([]);
    setLives(MAX_LIVES);
    setCombo(0);
    setStats(prev => ({
      ...prev,
      score: 0,
      taps: 0,
      misses: 0,
      maxCombo: 0,
      accuracy: 100,
    }));
    currentSpawnRate.current = INITIAL_SPAWN_RATE;
    currentLifespan.current = INITIAL_LIFESPAN;
    gameStartTime.current = Date.now();
    
    // Start spawn loop
    spawnTimer.current = setTimeout(spawnTile, 500);
  };

  const endGame = useCallback(() => {
    setGameState(GameState.GAME_OVER);
    if (spawnTimer.current) clearTimeout(spawnTimer.current);
    
    setStats(prev => {
      const newHighScore = Math.max(prev.highScore, prev.score);
      localStorage.setItem('tapBeforeFade_highscore', newHighScore.toString());
      return { ...prev, highScore: newHighScore };
    });
  }, []);

  const handleTileTap = (id: string) => {
    const tile = tiles.find(t => t.id === id);
    if (!tile || tile.isTapped) return;

    if (tile.type === TileType.DANGER) {
      sounds.playDamage();
      setLives(prev => {
        const next = Math.max(0, prev - 1);
        if (next === 0) endGame();
        return next;
      });
      setCombo(0);
      setTiles(prev => prev.filter(t => t.id !== id));
      return;
    }

    setTiles(prev => prev.filter(t => t.id !== id));
    sounds.playTap();
    
    setCombo(prev => prev + 1);
    setStats(prev => {
      const multiplier = tile.type === TileType.BONUS ? 2 : 1;
      const basePoints = 100;
      const comboBonus = Math.floor((combo + 1) / 10) * 50;
      const newScore = prev.score + (basePoints + comboBonus) * multiplier;
      const newTaps = prev.taps + 1;
      
      return {
        ...prev,
        score: newScore,
        taps: newTaps,
        maxCombo: Math.max(prev.maxCombo, combo + 1),
        accuracy: updateAccuracy(newTaps, prev.misses)
      };
    });
  };

  const handleTileExpire = useCallback((id: string) => {
    const tile = tiles.find(t => t.id === id);
    if (!tile) return;

    setTiles(prev => prev.filter(t => t.id !== id));
    
    // Penalty only for normal/bonus tiles
    if (tile.type !== TileType.DANGER) {
      sounds.playDamage();
      setLives(prev => {
        const next = Math.max(0, prev - 1);
        if (next === 0) endGame();
        return next;
      });
      setCombo(0);
      setStats(prev => ({
        ...prev,
        misses: prev.misses + 1,
        accuracy: updateAccuracy(prev.taps, prev.misses + 1)
      }));
    }
  }, [tiles, endGame, updateAccuracy]);

  useEffect(() => {
    return () => {
      if (spawnTimer.current) clearTimeout(spawnTimer.current);
    };
  }, []);

  return (
    <div className={`relative w-full h-screen bg-[#050505] overflow-hidden font-sans select-none touch-none ${lives < 3 ? 'animate-pulse' : ''}`}>
      {/* Background Ambience */}
      <div className="absolute inset-0 z-0 pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-cyan-950/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-magenta-950/10 rounded-full blur-[120px]" />
        <div className="absolute inset-0 bg-[radial-gradient(#222_1px,transparent_1px)] bg-[size:40px_40px] opacity-20" />
      </div>

      <AnimatePresence mode="wait">
        {gameState === GameState.MENU && (
          <motion.div
            key="menu"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full relative z-10"
          >
            <Menu onStart={startGame} highScore={stats.highScore} />
          </motion.div>
        )}

        {gameState === GameState.PLAYING && (
          <motion.div
            key="playing"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="h-full relative z-10"
          >
            <HUD stats={stats} lives={lives} maxLives={MAX_LIVES} combo={combo} />
            <div className="relative w-full h-full">
              <AnimatePresence>
                {tiles.map(tile => (
                  <Tile 
                    key={tile.id} 
                    data={tile} 
                    onTap={handleTileTap} 
                    onExpire={handleTileExpire} 
                  />
                ))}
              </AnimatePresence>
            </div>
          </motion.div>
        )}

        {gameState === GameState.GAME_OVER && (
          <motion.div
            key="gameover"
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            className="h-full z-[100] relative"
          >
            <GameOver stats={stats} onRestart={startGame} onMenu={() => setGameState(GameState.MENU)} />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Screen Shake / Flash for Damage */}
      <AnimatePresence>
        {(lives < MAX_LIVES && lives > 0) && (
          <motion.div 
            key={`damage-${lives}-${Date.now()}`}
            initial={{ opacity: 0.5 }}
            animate={{ opacity: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4 }}
            className="absolute inset-0 pointer-events-none shadow-[inset_0_0_100px_rgba(255,0,0,0.4)] z-50 mix-blend-screen"
          />
        )}
      </AnimatePresence>

      {/* Critical Health Overlay */}
      {lives === 1 && (
        <motion.div 
          animate={{ opacity: [0.1, 0.3, 0.1] }}
          transition={{ duration: 1, repeat: Infinity }}
          className="absolute inset-0 pointer-events-none bg-red-900/10 z-0"
        />
      )}
    </div>
  );
}

