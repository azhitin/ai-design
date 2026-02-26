import type { Stroke } from '../types';

export function replayStrokes(
  ctx: CanvasRenderingContext2D,
  strokes: Stroke[],
  width: number,
  height: number,
) {
  ctx.clearRect(0, 0, width, height);

  for (const stroke of strokes) {
    if (stroke.points.length === 0) continue;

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

    const [first, ...rest] = stroke.points;
    ctx.moveTo(first.x, first.y);

    if (rest.length === 0) {
      // Single dot
      ctx.lineTo(first.x + 0.1, first.y);
    } else {
      for (const point of rest) {
        ctx.lineTo(point.x, point.y);
      }
    }
    ctx.stroke();
  }

  ctx.globalCompositeOperation = 'source-over';
}
