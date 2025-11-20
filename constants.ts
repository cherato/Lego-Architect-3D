import { BrickType, LegoColor } from './types';

export const AVAILABLE_BRICKS: BrickType[] = [
  // Bricks
  { id: '1x1', name: 'Bloco 1x1', width: 1, depth: 1, height: 1.2 },
  { id: '1x1_round', name: 'Bloco 1x1 Redondo', width: 1, depth: 1, height: 1.2, shape: 'round' },
  { id: '1x2', name: 'Bloco 1x2', width: 1, depth: 2, height: 1.2 },
  { id: '1x3', name: 'Bloco 1x3', width: 1, depth: 3, height: 1.2 },
  { id: '1x4', name: 'Bloco 1x4', width: 1, depth: 4, height: 1.2 },
  { id: '2x2', name: 'Bloco 2x2', width: 2, depth: 2, height: 1.2 },
  { id: '2x3', name: 'Bloco 2x3', width: 2, depth: 3, height: 1.2 },
  { id: '2x4', name: 'Bloco 2x4', width: 2, depth: 4, height: 1.2 },
  // Plates
  { id: 'plate_1x1', name: 'Placa 1x1', width: 1, depth: 1, height: 0.4 },
  { id: 'plate_1x1_round', name: 'Placa 1x1 Redonda', width: 1, depth: 1, height: 0.4, shape: 'round' },
  { id: 'plate_1x2', name: 'Placa 1x2', width: 1, depth: 2, height: 0.4 },
  { id: 'plate_1x3', name: 'Placa 1x3', width: 1, depth: 3, height: 0.4 },
  { id: 'plate_1x4', name: 'Placa 1x4', width: 1, depth: 4, height: 0.4 },
  { id: 'plate_2x2', name: 'Placa 2x2', width: 2, depth: 2, height: 0.4 },
  { id: 'plate_2x3', name: 'Placa 2x3', width: 2, depth: 3, height: 0.4 },
  { id: 'plate_2x4', name: 'Placa 2x4', width: 2, depth: 4, height: 0.4 },
];

export const PALETTE = [
  { name: 'Vermelho', value: LegoColor.RED, isTransparent: false },
  { name: 'Azul', value: LegoColor.BLUE, isTransparent: false },
  { name: 'Amarelo', value: LegoColor.YELLOW, isTransparent: false },
  { name: 'Verde', value: LegoColor.GREEN, isTransparent: false },
  { name: 'Preto', value: LegoColor.BLACK, isTransparent: false },
  { name: 'Branco', value: LegoColor.WHITE, isTransparent: false },
  { name: 'Cinza', value: LegoColor.GREY, isTransparent: false },
  { name: 'Laranja', value: LegoColor.ORANGE, isTransparent: false },
  { name: 'Roxo', value: LegoColor.PURPLE, isTransparent: false },
  { name: 'Rosa', value: LegoColor.PINK, isTransparent: false },
  // Transparent
  { name: 'Cristal', value: LegoColor.TR_CLEAR, isTransparent: true },
  { name: 'Trans-Amarelo', value: LegoColor.TR_YELLOW, isTransparent: true },
  { name: 'Trans-Vermelho', value: LegoColor.TR_RED, isTransparent: true },
];