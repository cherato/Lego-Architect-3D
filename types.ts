import { Vector3 } from 'three';

export enum LegoColor {
  RED = '#ef4444',
  BLUE = '#3b82f6',
  YELLOW = '#eab308',
  GREEN = '#22c55e',
  BLACK = '#171717',
  WHITE = '#f5f5f5',
  GREY = '#9ca3af',
  ORANGE = '#f97316',
  PURPLE = '#a855f7',
  PINK = '#ec4899',
  // Transparent Colors
  TR_CLEAR = '#cce3de', // Crystal/Glass
  TR_RED = '#fca5a5',
  TR_YELLOW = '#fef08a'
}

export interface BrickType {
  id: string;
  name: string;
  width: number; // in studs
  depth: number; // in studs
  height: number; // relative units
  shape?: 'box' | 'round';
}

export interface PlacedBrick {
  id: string;
  typeId: string;
  position: [number, number, number];
  rotation: number; // 0 or Math.PI / 2
  color: string;
}

export interface InventoryItem {
  name: string;
  color: string;
  count: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
}