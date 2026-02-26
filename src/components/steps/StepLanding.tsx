import { useAppStore } from '../../stores/useAppStore';
import { Button } from '../ui/Button';

export function StepLanding() {
  const startWorkflow = useAppStore((s) => s.startWorkflow);

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      padding: '40px 24px',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Декоративные орбы на фоне */}
      <div style={{
        position: 'absolute',
        top: '-15%',
        left: '-10%',
        width: 500,
        height: 500,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(139, 92, 246, 0.08) 0%, transparent 70%)',
        filter: 'blur(60px)',
        pointerEvents: 'none',
        animation: 'float 8s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-20%',
        right: '-5%',
        width: 600,
        height: 600,
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(217, 70, 239, 0.06) 0%, transparent 70%)',
        filter: 'blur(80px)',
        pointerEvents: 'none',
        animation: 'float 10s ease-in-out infinite reverse',
      }} />

      {/* Контент */}
      <div style={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        maxWidth: 640,
        textAlign: 'center',
        animation: 'fadeIn 0.8s var(--ease)',
        position: 'relative',
        zIndex: 1,
      }}>
        {/* Заголовок */}
        <h1 style={{
          fontSize: '48px',
          fontWeight: 800,
          lineHeight: 1.1,
          letterSpacing: '-2px',
          marginBottom: '20px',
          background: 'linear-gradient(135deg, var(--text-primary) 0%, var(--accent-light) 50%, #d946ef 100%)',
          backgroundSize: '200% auto',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
          backgroundClip: 'text',
          animation: 'gradientShift 6s ease infinite, fadeIn 0.6s var(--ease) 0.1s both',
        }}>
          Замените мебель на{'\u00A0'}рендерах за{'\u00A0'}минуту
        </h1>

        {/* Подзаголовок */}
        <p style={{
          fontSize: '17px',
          lineHeight: 1.7,
          color: 'var(--text-secondary)',
          maxWidth: 520,
          marginBottom: '44px',
          animation: 'fadeIn 0.6s var(--ease) 0.3s both',
        }}>
          Загрузите фото комнаты, выделите область кистью и опишите,
          какую мебель хотите видеть. ИИ сделает фотореалистичную замену
          за секунды.
        </p>

        {/* CTA кнопка */}
        <div style={{ animation: 'fadeIn 0.6s var(--ease) 0.4s both' }}>
          <Button size="lg" onClick={startWorkflow}>
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              Начать
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </span>
          </Button>
        </div>
      </div>
    </div>
  );
}
