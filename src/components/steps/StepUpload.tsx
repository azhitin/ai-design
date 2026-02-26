import { useState } from 'react';
import { useAppStore } from '../../stores/useAppStore';
import { useImageUpload } from '../../hooks/useImageUpload';
import { DropZone } from '../ui/DropZone';
import { Button } from '../ui/Button';

export function StepUpload() {
  const originalImage = useAppStore((s) => s.originalImage);
  const nextStep = useAppStore((s) => s.nextStep);
  const { handleFile } = useImageUpload();
  const [error, setError] = useState<string | null>(null);

  const onFile = async (file: File) => {
    try {
      setError(null);
      await handleFile(file);
    } catch (err) {
      setError(err instanceof Error ? err.message : '\u041d\u0435 \u0443\u0434\u0430\u043b\u043e\u0441\u044c \u0437\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044c \u0438\u0437\u043e\u0431\u0440\u0430\u0436\u0435\u043d\u0438\u0435');
    }
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      padding: '40px',
      gap: '28px',
      animation: 'fadeIn 0.5s var(--ease)',
    }}>
      {/* Hero text */}
      <div style={{ textAlign: 'center', maxWidth: 520 }}>
        <h1 style={{
          fontSize: '32px',
          fontWeight: 800,
          letterSpacing: '-1px',
          lineHeight: 1.2,
          marginBottom: '12px',
          background: 'linear-gradient(135deg, var(--text-primary) 0%, var(--text-accent) 100%)',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
        }}>
          {'\u0417\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u0435 \u0438\u0437\u043e\u0431\u0440\u0430\u0436\u0435\u043d\u0438\u0435 \u043a\u043e\u043c\u043d\u0430\u0442\u044b'}
        </h1>
        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '15px',
          lineHeight: 1.6,
        }}>
{'Загрузите рендер или фото интерьера. Выделите кистью мебель, которую хотите заменить.'}
        </p>
      </div>

      {!originalImage ? (
        <div style={{ width: '100%', maxWidth: 540 }}>
          <DropZone onFileSelected={onFile}>
            <div style={{ color: 'var(--text-secondary)', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
              {/* Upload icon with glow */}
              <div style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'var(--accent-glow)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                marginBottom: '4px',
                animation: 'float 3s ease-in-out infinite',
              }}>
                <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent-light)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" />
                  <polyline points="17 8 12 3 7 8" />
                  <line x1="12" y1="3" x2="12" y2="15" />
                </svg>
              </div>
              <p style={{ fontSize: '15px', fontWeight: 500 }}>{'\u041f\u0435\u0440\u0435\u0442\u0430\u0449\u0438\u0442\u0435 \u0438\u0437\u043e\u0431\u0440\u0430\u0436\u0435\u043d\u0438\u0435 \u0441\u044e\u0434\u0430'}</p>
              <p style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                {'\u0438\u043b\u0438 \u043d\u0430\u0436\u043c\u0438\u0442\u0435 \u0434\u043b\u044f \u0432\u044b\u0431\u043e\u0440\u0430 \u00b7 PNG, JPG, WebP \u0434\u043e 50MB'}
              </p>
            </div>
          </DropZone>
        </div>
      ) : (
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '20px',
          animation: 'fadeInScale 0.4s var(--ease)',
        }}>
          <div style={{
            position: 'relative',
            borderRadius: 'var(--radius-xl)',
            overflow: 'hidden',
            border: '1px solid var(--border-light)',
            boxShadow: 'var(--shadow-lg)',
          }}>
            <img
              src={originalImage}
              alt="\u0417\u0430\u0433\u0440\u0443\u0436\u0435\u043d\u043d\u0430\u044f \u043a\u043e\u043c\u043d\u0430\u0442\u0430"
              style={{
                maxWidth: 620,
                maxHeight: 380,
                display: 'block',
                objectFit: 'contain',
              }}
            />
            {/* Gradient overlay at bottom */}
            <div style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '60px',
              background: 'linear-gradient(to top, var(--bg-primary), transparent)',
              pointerEvents: 'none',
            }} />
          </div>
          <div style={{ display: 'flex', gap: '12px' }}>
            <Button variant="secondary" onClick={() => useAppStore.getState().setOriginalImage('', null as never, null as never)}>
              {'\u0417\u0430\u0433\u0440\u0443\u0437\u0438\u0442\u044c \u0434\u0440\u0443\u0433\u043e\u0435'}
            </Button>
            <Button size="lg" onClick={nextStep}>
              {'Выделить объект'}
            </Button>
          </div>
        </div>
      )}

      {error && (
        <p style={{ color: 'var(--danger)', fontSize: '13px', animation: 'fadeIn 0.3s var(--ease)' }}>{error}</p>
      )}
    </div>
  );
}
