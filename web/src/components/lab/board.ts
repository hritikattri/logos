import type { ReflectionFrame, Vec2 } from './reflections';
export interface ReflectionBoardProps {
  input: Vec2;
  frame: ReflectionFrame;
  row: number;
  compare: boolean;
  onInput: (value: Vec2) => void;
}
export const colors = {
  input: '#70766e',
  current: '#166b68',
  first: '#9b6a23',
  reverse: '#a0446d',
};
