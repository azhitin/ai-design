interface SpinnerProps {
  size?: number;
  label?: string;
}

export function Spinner({ size = 36, label }: SpinnerProps) {
  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      gap: '16px',
    }}>
      <div style={{ position: 'relative', width: size, height: size }}>
        <div style={{
          position: 'absolute',
          inset: 0,
          border: '2px solid var(--border)',
          borderTopColor: 'var(--accent)',
          borderRadius: '50%',
          animation: 'spin 0.8s linear infinite',
        }} />
        <div style={{
          position: 'absolute',
          inset: '4px',
          border: '2px solid transparent',
          borderTopColor: 'rgba(217, 70, 239, 0.5)',
          borderRadius: '50%',
          animation: 'spin 1.2s linear infinite reverse',
        }} />
      </div>
      {label && (
        <p style={{
          fontSize: '13px',
          color: 'var(--text-secondary)',
          fontWeight: 500,
        }}>
          {label}
        </p>
      )}
    </div>
  );
}
