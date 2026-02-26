import { useEffect, useRef, useCallback } from 'react';
import { useRefCanvasStore } from '../../stores/useRefCanvasStore';
import { useCanvasDrawing } from '../../hooks/useCanvasDrawing';
import { loadImage } from '../../utils/imageUtils';
import { replayStrokes } from '../../utils/canvasUtils';

interface ReferenceCanvasEditorProps {
  drawCanvasRef: React.RefObject<HTMLCanvasElement | null>;
  imageSrc: string;
}

export function ReferenceCanvasEditor({ drawCanvasRef, imageSrc }: ReferenceCanvasEditorProps) {
  const bgCanvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const strokes = useRefCanvasStore((s) => s.strokes);
  const activeTool = useRefCanvasStore((s) => s.activeTool);
  const brushSize = useRefCanvasStore((s) => s.brushSize);

  const { onPointerDown, onPointerMove, onPointerUp, onPointerLeave } =
    useCanvasDrawing(drawCanvasRef, useRefCanvasStore);

  const setupCanvases = useCallback(async () => {
    if (!imageSrc || !containerRef.current) return;

    const img = await loadImage(imageSrc);
    const naturalW = img.naturalWidth;
    const naturalH = img.naturalHeight;

    const container = containerRef.current;
    const containerWidth = container.clientWidth;
    const containerHeight = container.clientHeight;

    const imgRatio = naturalW / naturalH;
    const containerRatio = containerWidth / containerHeight;

    let displayW: number, displayH: number;
    if (imgRatio > containerRatio) {
      displayW = containerWidth;
      displayH = containerWidth / imgRatio;
    } else {
      displayH = containerHeight;
      displayW = containerHeight * imgRatio;
    }

    const bgCanvas = bgCanvasRef.current;
    const drawCanvas = drawCanvasRef.current;
    if (!bgCanvas || !drawCanvas) return;

    bgCanvas.width = naturalW;
    bgCanvas.height = naturalH;
    bgCanvas.style.width = `${displayW}px`;
    bgCanvas.style.height = `${displayH}px`;

    drawCanvas.width = naturalW;
    drawCanvas.height = naturalH;
    drawCanvas.style.width = `${displayW}px`;
    drawCanvas.style.height = `${displayH}px`;

    const bgCtx = bgCanvas.getContext('2d')!;
    bgCtx.clearRect(0, 0, naturalW, naturalH);
    bgCtx.drawImage(img, 0, 0, naturalW, naturalH);
  }, [imageSrc, drawCanvasRef]);

  useEffect(() => {
    setupCanvases();
    const handleResize = () => setupCanvases();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [setupCanvases]);

  useEffect(() => {
    const drawCanvas = drawCanvasRef.current;
    if (!drawCanvas) return;
    const ctx = drawCanvas.getContext('2d');
    if (!ctx) return;
    replayStrokes(ctx, strokes, drawCanvas.width, drawCanvas.height);
  }, [strokes, drawCanvasRef]);

  const cursorSize = Math.max(4, brushSize * 0.4);

  return (
    <div
      ref={containerRef}
      style={{
        flex: 1,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        position: 'relative',
        overflow: 'hidden',
        background: 'var(--canvas-bg)',
      }}
    >
      {/* Subtle checkerboard pattern behind image */}
      <div style={{
        position: 'absolute',
        inset: 0,
        opacity: 0.02,
        backgroundImage: `linear-gradient(45deg, #fff 25%, transparent 25%),
          linear-gradient(-45deg, #fff 25%, transparent 25%),
          linear-gradient(45deg, transparent 75%, #fff 75%),
          linear-gradient(-45deg, transparent 75%, #fff 75%)`,
        backgroundSize: '20px 20px',
        backgroundPosition: '0 0, 0 10px, 10px -10px, -10px 0px',
        pointerEvents: 'none',
      }} />

      <div style={{ position: 'relative' }}>
        <canvas
          ref={bgCanvasRef}
          style={{
            display: 'block',
            borderRadius: 'var(--radius)',
            boxShadow: 'var(--shadow-lg)',
          }}
        />
        <canvas
          ref={drawCanvasRef}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerLeave={onPointerLeave}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            display: 'block',
            borderRadius: 'var(--radius)',
            cursor: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${cursorSize * 2}' height='${cursorSize * 2}'%3E%3Ccircle cx='${cursorSize}' cy='${cursorSize}' r='${cursorSize - 1}' fill='none' stroke='%23${activeTool === 'eraser' ? '666666' : 'a78bfa'}' stroke-width='1.5' stroke-dasharray='${activeTool === 'eraser' ? '3,2' : 'none'}'/%3E%3C/svg%3E") ${cursorSize} ${cursorSize}, crosshair`,
            touchAction: 'none',
          }}
        />
      </div>
    </div>
  );
}
