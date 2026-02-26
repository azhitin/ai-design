import { create } from 'zustand';
import type { Stroke } from '../types';

interface RefCanvasState {
  activeTool: 'brush' | 'eraser';
  setActiveTool: (tool: 'brush' | 'eraser') => void;
  brushSize: number;
  setBrushSize: (size: number) => void;

  strokes: Stroke[];
  undoneStrokes: Stroke[];
  addStroke: (stroke: Stroke) => void;
  undo: () => void;
  redo: () => void;
  clearAll: () => void;
  resetCanvas: () => void;
}

export const useRefCanvasStore = create<RefCanvasState>((set) => ({
  activeTool: 'brush',
  setActiveTool: (tool) => set({ activeTool: tool }),
  brushSize: 20,
  setBrushSize: (size) => set({ brushSize: size }),

  strokes: [],
  undoneStrokes: [],

  addStroke: (stroke) => set((s) => ({
    strokes: [...s.strokes, stroke],
    undoneStrokes: [],
  })),

  undo: () => set((s) => {
    if (s.strokes.length === 0) return s;
    const last = s.strokes[s.strokes.length - 1];
    return {
      strokes: s.strokes.slice(0, -1),
      undoneStrokes: [...s.undoneStrokes, last],
    };
  }),

  redo: () => set((s) => {
    if (s.undoneStrokes.length === 0) return s;
    const last = s.undoneStrokes[s.undoneStrokes.length - 1];
    return {
      strokes: [...s.strokes, last],
      undoneStrokes: s.undoneStrokes.slice(0, -1),
    };
  }),

  clearAll: () => set((s) => ({
    strokes: [],
    undoneStrokes: [...s.undoneStrokes, ...s.strokes],
  })),

  resetCanvas: () => set({
    strokes: [],
    undoneStrokes: [],
    activeTool: 'brush',
    brushSize: 20,
  }),
}));
