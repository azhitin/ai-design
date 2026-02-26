import type { ButtonHTMLAttributes, ReactNode } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  icon?: ReactNode;
  children: ReactNode;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  icon,
  disabled,
  children,
  style,
  ...props
}: ButtonProps) {
  const isDisabled = disabled || loading;

  const baseStyle: React.CSSProperties = {
    display: 'inline-flex',
    alignItems: 'center',
    justifyContent: 'center',
    gap: '8px',
    border: 'none',
    cursor: isDisabled ? 'not-allowed' : 'pointer',
    fontWeight: 600,
    transition: 'all var(--transition)',
    opacity: isDisabled ? 0.4 : 1,
    whiteSpace: 'nowrap',
    position: 'relative',
    overflow: 'hidden',
    letterSpacing: '-0.2px',
    ...style,
  };

  const sizeStyles: Record<string, React.CSSProperties> = {
    sm: { padding: '7px 14px', fontSize: '12px', borderRadius: 'var(--radius-sm)' },
    md: { padding: '10px 22px', fontSize: '13px', borderRadius: 'var(--radius)' },
    lg: { padding: '14px 32px', fontSize: '15px', borderRadius: 'var(--radius)' },
  };

  const variantStyles: Record<string, React.CSSProperties> = {
    primary: {
      background: 'var(--gradient-accent)',
      color: 'white',
      boxShadow: 'var(--shadow-glow)',
    },
    secondary: {
      background: 'var(--bg-glass)',
      color: 'var(--text-primary)',
      border: '1px solid var(--border-light)',
      backdropFilter: 'blur(8px)',
    },
    ghost: {
      background: 'transparent',
      color: 'var(--text-secondary)',
      border: '1px solid transparent',
    },
    danger: {
      background: 'rgba(244, 63, 94, 0.15)',
      color: 'var(--danger)',
      border: '1px solid rgba(244, 63, 94, 0.3)',
    },
  };

  return (
    <button
      disabled={isDisabled}
      style={{ ...baseStyle, ...sizeStyles[size], ...variantStyles[variant] }}
      onMouseEnter={(e) => {
        if (isDisabled) return;
        const el = e.currentTarget as HTMLElement;
        if (variant === 'primary') {
          el.style.transform = 'translateY(-1px)';
          el.style.boxShadow = 'var(--shadow-glow-strong)';
        } else if (variant === 'secondary') {
          el.style.background = 'var(--bg-glass-hover)';
          el.style.borderColor = 'var(--border-accent)';
        } else if (variant === 'ghost') {
          el.style.background = 'var(--bg-glass)';
        }
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLElement;
        el.style.transform = '';
        el.style.boxShadow = variant === 'primary' ? 'var(--shadow-glow)' : '';
        if (variant === 'secondary') {
          el.style.background = 'var(--bg-glass)';
          el.style.borderColor = 'var(--border-light)';
        } else if (variant === 'ghost') {
          el.style.background = 'transparent';
        }
      }}
      {...props}
    >
      {loading && (
        <span style={{
          width: 14,
          height: 14,
          border: '2px solid rgba(255,255,255,0.2)',
          borderTopColor: 'white',
          borderRadius: '50%',
          animation: 'spin 0.6s linear infinite',
          flexShrink: 0,
        }} />
      )}
      {!loading && icon}
      {children}
    </button>
  );
}
