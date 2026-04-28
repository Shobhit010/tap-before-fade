/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TileData {
  id: string;
  x: number; // 0 to 100 (percentage)
  y: number; // 0 to 100 (percentage)
  size: number;
  color: string;
  createdAt: number;
  lifespan: number; // ms
  isTapped: boolean;
  type: TileType;
}

export enum TileType {
  NORMAL = 'normal',
  BONUS = 'bonus',
  DANGER = 'danger',
  RECOVERY = 'recovery'
}

export enum GameState {
  MENU = 'menu',
  PLAYING = 'playing',
  GAME_OVER = 'game_over'
}

export interface GameStats {
  score: number;
  highScore: number;
  taps: number;
  misses: number;
  maxCombo: number;
  accuracy: number;
}
