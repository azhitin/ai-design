const STEP_LABELS = ['Загрузка', 'Маска', 'Промпт', 'Результат'];

interface StepIndicatorProps {
  currentStep: number;
}

export function StepIndicator({ currentStep }: StepIndicatorProps) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '0' }}>
      {STEP_LABELS.map((label, i) => {
        const step = i + 1;
        const isActive = step === currentStep;
        const isComplete = step < currentStep;

        return (
          <div key={step} style={{ display: 'flex', alignItems: 'center' }}>
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '6px',
            }}>
              <div style={{
                width: 30,
                height: 30,
                borderRadius: '50%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '12px',
                fontWeight: 700,
                background: isActive || isComplete ? 'var(--gradient-accent)' : 'var(--bg-glass)',
                color: isActive || isComplete ? 'white' : 'var(--text-muted)',
                border: isActive ? 'none' : `1px solid ${isComplete ? 'transparent' : 'var(--border-light)'}`,
                transition: 'all var(--transition)',
                boxShadow: isActive ? 'var(--shadow-glow)' : 'none',
              }}>
                {isComplete ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                ) : step}
              </div>
              <span style={{
                fontSize: '10px',
                fontWeight: isActive ? 600 : 400,
                color: isActive ? 'var(--text-primary)' : 'var(--text-muted)',
                letterSpacing: '0.3px',
                transition: 'all var(--transition)',
              }}>
                {label}
              </span>
            </div>
            {i < STEP_LABELS.length - 1 && (
              <div style={{
                width: 32,
                height: '1.5px',
                background: isComplete ? 'var(--gradient-accent)' : 'var(--border)',
                margin: '0 6px',
                marginBottom: '22px',
                borderRadius: '1px',
                transition: 'all var(--transition-slow)',
              }} />
            )}
          </div>
        );
      })}
    </div>
  );
}
