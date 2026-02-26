import { useEffect, useRef } from 'react';
import { useCanvasStore } from '../../stores/useCanvasStore';

interface MaskPreviewProps {
  drawCanvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export function MaskPreview({ drawCanvasRef }: MaskPreviewProps) {
  const previewRef = useRef<HTMLCanvasElement>(null);
  const strokes = useCanvasStore((s) => s.strokes);

  useEffect(() => {
    const drawCanvas = drawCanvasRef.current;
    const preview = previewRef.current;
    if (!drawCanvas || !preview) return;

    const ctx = preview.getContext('2d');
    if (!ctx) return;

    const w = preview.width;
    const h = preview.height;

    // Read CSS variable for background color
    const bgColor = getComputedStyle(document.documentElement).getPropertyValue('--mask-preview-bg').trim() || '#e2e2ec';
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = bgColor;
    ctx.fillRect(0, 0, w, h);

    const drawCtx = drawCanvas.getContext('2d');
    if (!drawCtx) return;
    const drawData = drawCtx.getImageData(0, 0, drawCanvas.width, drawCanvas.height);

    const previewData = ctx.getImageData(0, 0, w, h);
    const pd = previewData.data;

    const scaleX = drawCanvas.width / w;
    const scaleY = drawCanvas.height / h;

    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const srcX = Math.floor(x * scaleX);
        const srcY = Math.floor(y * scaleY);
        const srcIdx = (srcY * drawCanvas.width + srcX) * 4;
        const dstIdx = (y * w + x) * 4;

        if (drawData.data[srcIdx + 3] > 0) {
          pd[dstIdx] = 139;     // R
          pd[dstIdx + 1] = 92;  // G
          pd[dstIdx + 2] = 246; // B
          pd[dstIdx + 3] = 255;
        }
      }
    }

    ctx.putImageData(previewData, 0, 0);
  }, [strokes, drawCanvasRef]);

  return (
    <canvas
      ref={previewRef}
      width={180}
      height={120}
      style={{
        width: '100%',
        borderRadius: 'var(--radius)',
        border: '1px solid var(--border)',
        background: 'var(--mask-preview-bg)',
      }}
    />
  );
}
