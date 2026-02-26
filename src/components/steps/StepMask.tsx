import { useCallback, useRef } from 'react';
import { useAppStore } from '../../stores/useAppStore';
import { useCanvasStore } from '../../stores/useCanvasStore';
import { DrawingCanvas } from '../canvas/DrawingCanvas';
import { Sidebar } from '../layout/Sidebar';
import { Button } from '../ui/Button';
import { generateMask } from '../../utils/maskUtils';
import { imageBlobToPng } from '../../utils/imageUtils';

export function StepMask() {
  const drawCanvasRef = useRef<HTMLCanvasElement>(null);
  const originalImageFile = useAppStore((s) => s.originalImageFile);
  const dimensions = useAppStore((s) => s.originalImageDimensions);
  const setMaskBlob = useAppStore((s) => s.setMaskBlob);
  const nextStep = useAppStore((s) => s.nextStep);
  const prevStep = useAppStore((s) => s.prevStep);
  const strokes = useCanvasStore((s) => s.strokes);

  const handleContinue = useCallback(async () => {
    if (!drawCanvasRef.current || !dimensions || !originalImageFile) return;

    const mask = await generateMask(drawCanvasRef.current, dimensions.width, dimensions.height);
    setMaskBlob(mask);

    if (originalImageFile.type !== 'image/png') {
      const pngBlob = await imageBlobToPng(originalImageFile);
      useAppStore.getState().setOriginalImage(
        useAppStore.getState().originalImage!,
        new File([pngBlob], 'image.png', { type: 'image/png' }),
        dimensions,
      );
    }

    nextStep();
  }, [dimensions, originalImageFile, setMaskBlob, nextStep]);

  return (
    <div style={{ display: 'flex', height: '100%', overflow: 'hidden' }}>
      <Sidebar drawCanvasRef={drawCanvasRef} />
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
        <DrawingCanvas drawCanvasRef={drawCanvasRef} />
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '12px 24px',
          background: 'var(--bg-elevated)',
          backdropFilter: 'blur(16px)',
          borderTop: '1px solid var(--border)',
        }}>
          <p style={{ fontSize: '12px', color: 'var(--text-muted)', fontWeight: 500 }}>
            {'\u0417\u0430\u043a\u0440\u0430\u0441\u044c\u0442\u0435 \u043e\u0431\u043b\u0430\u0441\u0442\u044c \u043c\u0435\u0431\u0435\u043b\u0438, \u043a\u043e\u0442\u043e\u0440\u0443\u044e \u043d\u0443\u0436\u043d\u043e \u0437\u0430\u043c\u0435\u043d\u0438\u0442\u044c'}
          </p>
          <div style={{ display: 'flex', gap: '10px' }}>
            <Button variant="secondary" onClick={prevStep}>{'\u041d\u0430\u0437\u0430\u0434'}</Button>
            <Button onClick={handleContinue} disabled={strokes.length === 0}>
              {'\u041f\u0435\u0440\u0435\u0439\u0442\u0438 \u043a \u043f\u0440\u043e\u043c\u043f\u0442\u0443'}
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
