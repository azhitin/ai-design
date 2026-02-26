import { useState, useEffect } from 'react';

const TIPS = [
  '✨ ИИ рисует мебель с нуля...',
  '🎨 Подбираем перспективу комнаты...',
  '💡 Настраиваем освещение и тени...',
  '🪄 Интегрируем в интерьер...',
  '🖌️ Финальные штрихи...',
];

export function GeneratingOverlay() {
  const [tipIdx, setTipIdx] = useState(0);
  const [elapsed, setElapsed] = useState(0);

  useEffect(() => {
    const tipInterval = setInterval(() => {
      setTipIdx((i) => (i + 1) % TIPS.length);
    }, 4000);
    const timeInterval = setInterval(() => {
      setElapsed((t) => t + 1);
    }, 1000);
    return () => {
      clearInterval(tipInterval);
      clearInterval(timeInterval);
    };
  }, []);

  return (
    <div style={{
      position: 'fixed',
      inset: 0,
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: 'rgba(0, 0, 0, 0.55)',
      backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)',
      animation: 'fadeIn 0.3s var(--ease)',
    }}>
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '28px',
        padding: '48px 56px',
        background: 'var(--bg-elevated)',
        borderRadius: 'var(--radius-xl)',
        border: '1px solid var(--border-accent)',
        boxShadow: '0 0 80px rgba(139, 92, 246, 0.2), var(--shadow-xl)',
        animation: 'fadeInScale 0.4s var(--ease)',
        maxWidth: 420,
        width: '90%',
      }}>
        {/* Анимированная иконка */}
        <div style={{
          position: 'relative',
          width: 80,
          height: 80,
        }}>
          {/* Внешнее кольцо */}
          <div style={{
            position: 'absolute',
            inset: 0,
            borderRadius: '50%',
            border: '3px solid transparent',
            borderTopColor: 'var(--accent)',
            borderRightColor: 'var(--accent-light)',
            animation: 'spin 1.5s linear infinite',
          }} />
          {/* Среднее кольцо */}
          <div style={{
            position: 'absolute',
            inset: 10,
            borderRadius: '50%',
            border: '2px solid transparent',
            borderBottomColor: 'var(--accent-light)',
            borderLeftColor: 'var(--accent)',
            animation: 'spin 2s linear infinite reverse',
          }} />
          {/* Центральная иконка */}
          <div style={{
            position: 'absolute',
            inset: 20,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            animation: 'generatingPulse 2s ease-in-out infinite',
          }}>
            <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--accent)" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
              <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" />
            </svg>
          </div>
        </div>

        {/* Текст */}
        <div style={{ textAlign: 'center' }}>
          <h3 style={{
            fontSize: '18px',
            fontWeight: 700,
            letterSpacing: '-0.3px',
            marginBottom: '8px',
            background: 'var(--gradient-accent)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            backgroundClip: 'text',
          }}>
            Генерация изображения
          </h3>
          <p style={{
            fontSize: '13px',
            color: 'var(--text-muted)',
            minHeight: '20px',
            transition: 'opacity 0.3s ease',
          }}>
            {TIPS[tipIdx]}
          </p>
        </div>

        {/* Прогресс-бар */}
        <div style={{
          width: '100%',
          height: 4,
          borderRadius: 2,
          background: 'var(--bg-glass)',
          overflow: 'hidden',
          position: 'relative',
        }}>
          <div style={{
            position: 'absolute',
            height: '100%',
            width: '25%',
            borderRadius: 2,
            background: 'var(--gradient-accent)',
            animation: 'progressIndeterminate 1.8s ease-in-out infinite',
          }} />
        </div>

        {/* Таймер */}
        <span style={{
          fontSize: '11px',
          color: 'var(--text-muted)',
          fontVariantNumeric: 'tabular-nums',
        }}>
          {elapsed < 60
            ? `${elapsed} сек`
            : `${Math.floor(elapsed / 60)}:${String(elapsed % 60).padStart(2, '0')}`
          }
          {' · '}Обычно 30–90 секунд
        </span>
      </div>
    </div>
  );
}
