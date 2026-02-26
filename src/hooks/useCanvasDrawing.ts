import { useCallback, useRef } from 'react';
import { useCanvasStore } from '../stores/useCanvasStore';
import type { Point, Stroke } from '../types';

interface CanvasStoreAccessor {
  getState: () => {
    activeTool: 'brush' | 'eraser';
    brushSize: number;
    addStroke: (stroke: Stroke) => void;
  };
}

export function useCanvasDrawing(
  canvasRef: React.RefObject<HTMLCanvasElement | null>,
  storeAccessor: CanvasStoreAccessor = useCanvasStore,
) {
  const isDrawing = useRef(false);
  const currentStroke = useRef<Stroke | null>(null);
  const lastPoint = useRef<Point | null>(null);

  const getCanvasPoint = useCallback((e: React.PointerEvent): Point | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (e.clientX - rect.left) * scaleX,
      y: (e.clientY - rect.top) * scaleY,
    };
  }, [canvasRef]);

  const drawSegment = useCallback((from: Point, to: Point, stroke: Stroke) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = stroke.size;

    if (stroke.tool === 'eraser') {
      ctx.globalCompositeOperation = 'destination-out';
      ctx.strokeStyle = 'rgba(0, 0, 0, 1)';
    } else {
      ctx.globalCompositeOperation = 'source-over';
      ctx.strokeStyle = 'rgba(217, 70, 239, 0.45)';
    }

    ctx.moveTo(from.x, from.y);
    ctx.lineTo(to.x, to.y);
    ctx.stroke();
    ctx.globalCompositeOperation = 'source-over';
  }, [canvasRef]);

  const onPointerDown = useCallback((e: React.PointerEvent) => {
    const point = getCanvasPoint(e);
    if (!point) return;

    const { activeTool, brushSize } = storeAccessor.getState();

    isDrawing.current = true;
    currentStroke.current = {
      points: [point],
      tool: activeTool,
      size: brushSize,
    };
    lastPoint.current = point;

    // Draw a dot for single-click
    drawSegment(point, { x: point.x + 0.1, y: point.y }, currentStroke.current);

    (e.target as HTMLElement).setPointerCapture(e.pointerId);
  }, [getCanvasPoint, drawSegment]);

  const onPointerMove = useCallback((e: React.PointerEvent) => {
    if (!isDrawing.current || !currentStroke.current || !lastPoint.current) return;

    const point = getCanvasPoint(e);
    if (!point) return;

    currentStroke.current.points.push(point);
    drawSegment(lastPoint.current, point, currentStroke.current);
    lastPoint.current = point;
  }, [getCanvasPoint, drawSegment]);

  const onPointerUp = useCallback(() => {
    if (!isDrawing.current || !currentStroke.current) return;

    isDrawing.current = false;
    storeAccessor.getState().addStroke(currentStroke.current);
    currentStroke.current = null;
    lastPoint.current = null;
  }, [storeAccessor]);

  return {
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onPointerLeave: onPointerUp,
  };
}
