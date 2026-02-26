import { useEffect } from 'react';
import { useAppStore } from './stores/useAppStore';
import { useCanvasStore } from './stores/useCanvasStore';
import { Header } from './components/layout/Header';
import { ThemeToggle } from './components/ui/ThemeToggle';
import { StepLanding } from './components/steps/StepLanding';
import { StepUpload } from './components/steps/StepUpload';
import { StepMask } from './components/steps/StepMask';
import { StepPrompt } from './components/steps/StepPrompt';
import { StepResult } from './components/steps/StepResult';

function App() {
  const currentStep = useAppStore((s) => s.currentStep);
  const showLanding = useAppStore((s) => s.showLanding);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (currentStep !== 2) return;

      const { undo, redo, brushSize, setBrushSize } = useCanvasStore.getState();

      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key === 'z') {
        e.preventDefault();
        redo();
      } else if ((e.metaKey || e.ctrlKey) && e.key === 'z') {
        e.preventDefault();
        undo();
      } else if (e.key === '[') {
        setBrushSize(Math.max(5, brushSize - 5));
      } else if (e.key === ']') {
        setBrushSize(Math.min(100, brushSize + 5));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentStep]);

  const renderStep = () => {
    switch (currentStep) {
      case 1: return <StepUpload />;
      case 2: return <StepMask />;
      case 3: return <StepPrompt />;
      case 4: return <StepResult />;
      default: return <StepUpload />;
    }
  };

  // Landing page
  if (showLanding) {
    return (
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        height: '100%',
        background: 'var(--gradient-hero)',
      }}>
        <header style={{
          height: 64,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 28px',
          flexShrink: 0,
          position: 'relative',
          zIndex: 10,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div style={{
              width: 34,
              height: 34,
              borderRadius: 'var(--radius-sm)',
              background: 'var(--gradient-accent)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '13px',
              fontWeight: 800,
              color: 'white',
              boxShadow: 'var(--shadow-glow)',
              letterSpacing: '-0.5px',
            }}>
              DA
            </div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '0' }}>
              <span style={{
                fontSize: '17px',
                fontWeight: 700,
                letterSpacing: '-0.5px',
                background: 'var(--gradient-accent)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}>
                Design AI
              </span>
              <span style={{
                fontSize: '13px',
                color: 'var(--text-muted)',
                fontWeight: 400,
                marginLeft: '8px',
                fontFamily: "'Georgia', 'Times New Roman', serif",
                fontStyle: 'italic',
                letterSpacing: '0.3px',
              }}>
                by Zhitin
              </span>
            </div>
          </div>
          <ThemeToggle />
        </header>
        <main style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
          <div style={{ position: 'absolute', inset: 0 }}>
            <StepLanding />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100%',
      background: 'var(--gradient-hero)',
    }}>
      <Header />
      <main style={{
        flex: 1,
        overflow: 'hidden',
        position: 'relative',
      }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          animation: 'fadeInScale 0.3s var(--ease)',
        }}>
          {renderStep()}
        </div>
      </main>
    </div>
  );
}

export default App;
