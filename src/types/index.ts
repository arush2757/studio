export type BuildingType = 'solar' | 'park' | 'housing';

export type GridCell = BuildingType | null;

export type Grid = GridCell[]; // Changed from GridCell[][]

export interface Scores {
  energy: number;
  happiness: number;
  airQuality: number;
}

export interface GameData {
  grid: Grid;
  scores: Scores;
  housingCount: number;
  turn: number;
}
