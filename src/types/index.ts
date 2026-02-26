export interface Point {
  x: number;
  y: number;
}

export interface Stroke {
  points: Point[];
  tool: 'brush' | 'eraser';
  size: number;
}

export interface FurnitureItem {
  name: string;
  location: string;
  style: string;
  suggestions: string[];
}

export interface FurnitureAnalysis {
  roomDescription: string;
  items: FurnitureItem[];
}

export interface ImageDimensions {
  width: number;
  height: number;
}
