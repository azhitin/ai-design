import { useAppStore } from '../../stores/useAppStore';
import { StepIndicator } from '../ui/StepIndicator';
import { ThemeToggle } from '../ui/ThemeToggle';

export function Header() {
  const currentStep = useAppStore((s) => s.currentStep);

  return (
    <header style={{
      height: 64,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      padding: '0 28px',
      background: 'var(--bg-elevated)',
      backdropFilter: 'blur(24px) saturate(1.5)',
      WebkitBackdropFilter: 'blur(24px) saturate(1.5)',
      borderBottom: '1px solid var(--border)',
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

      <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
        <StepIndicator currentStep={currentStep} />
        <ThemeToggle />
      </div>
    </header>
  );
}
