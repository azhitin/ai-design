import { useAppStore } from '../../stores/useAppStore';
import { useCanvasStore } from '../../stores/useCanvasStore';
import { Button } from '../ui/Button';
import { downloadImage } from '../../utils/imageUtils';

export function StepResult() {
  const originalImage = useAppStore((s) => s.originalImage);
  const resultImage = useAppStore((s) => s.resultImage);
  const setStep = useAppStore((s) => s.setStep);
  const resetWorkflow = useAppStore((s) => s.resetWorkflow);
  const resetCanvas = useCanvasStore((s) => s.resetCanvas);

  const handleDownload = () => {
    if (!resultImage) return;
    downloadImage(resultImage, `design-ai-result-${Date.now()}.png`);
  };

  const handleTryAgain = () => {
    useAppStore.getState().setResultImage('');
    useAppStore.getState().setGenerationError(null);
    setStep(3);
  };

  const handleStartOver = () => {
    resetCanvas();
    resetWorkflow();
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      padding: '20px',
      gap: '16px',
      overflow: 'hidden',
      animation: 'fadeIn 0.5s var(--ease)',
    }}>
      {/* Title */}
      <div style={{ textAlign: 'center', flexShrink: 0 }}>
        <h2 style={{
          fontSize: '20px',
          fontWeight: 700,
          letterSpacing: '-0.3px',
          background: 'var(--gradient-accent)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          {'\u0420\u0435\u0437\u0443\u043b\u044c\u0442\u0430\u0442 \u0433\u0435\u043d\u0435\u0440\u0430\u0446\u0438\u0438'}
        </h2>
      </div>

      {/* Before / After */}
      <div style={{ flex: 1, display: 'flex', gap: '16px', overflow: 'hidden' }}>
        {/* Before */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          background: 'var(--bg-glass)',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border)',
          padding: '12px',
          overflow: 'hidden',
        }}>
          <span style={{
            fontSize: '10px',
            fontWeight: 700,
            color: 'var(--text-muted)',
            textTransform: 'uppercase',
            letterSpacing: '1.5px',
            textAlign: 'center',
          }}>
            {'\u0414\u043e'}
          </span>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {originalImage && (
              <img
                src={originalImage}
                alt="\u0414\u043e"
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  borderRadius: 'var(--radius)',
                  objectFit: 'contain',
                }}
              />
            )}
          </div>
        </div>

        {/* Arrow */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          flexShrink: 0,
        }}>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.6 }}>
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </svg>
        </div>

        {/* After */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexDirection: 'column',
          gap: '8px',
          background: 'var(--bg-glass)',
          borderRadius: 'var(--radius-xl)',
          border: '1px solid var(--border-accent)',
          padding: '12px',
          overflow: 'hidden',
          boxShadow: 'var(--shadow-glow)',
          animation: 'fadeInScale 0.6s var(--ease)',
        }}>
          <span style={{
            fontSize: '10px',
            fontWeight: 700,
            color: 'var(--text-accent)',
            textTransform: 'uppercase',
            letterSpacing: '1.5px',
            textAlign: 'center',
          }}>
            {'\u041f\u043e\u0441\u043b\u0435'}
          </span>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden' }}>
            {resultImage && (
              <img
                src={resultImage}
                alt="\u041f\u043e\u0441\u043b\u0435"
                style={{
                  maxWidth: '100%',
                  maxHeight: '100%',
                  borderRadius: 'var(--radius)',
                  objectFit: 'contain',
                }}
              />
            )}
          </div>
        </div>
      </div>

      {/* Actions */}
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        gap: '10px',
        flexShrink: 0,
      }}>
        <Button variant="ghost" onClick={handleStartOver}>
          {'\u041d\u0430\u0447\u0430\u0442\u044c \u0437\u0430\u043d\u043e\u0432\u043e'}
        </Button>
        <Button variant="secondary" onClick={handleTryAgain}>
          {'\u0414\u0440\u0443\u0433\u043e\u0439 \u043f\u0440\u043e\u043c\u043f\u0442'}
        </Button>
        <Button size="lg" onClick={handleDownload}>
          {'\u0421\u043a\u0430\u0447\u0430\u0442\u044c PNG'}
        </Button>
      </div>
    </div>
  );
}
