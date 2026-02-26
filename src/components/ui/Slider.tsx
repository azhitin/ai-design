interface SliderProps {
  label: string;
  value: number;
  min: number;
  max: number;
  unit?: string;
  onChange: (value: number) => void;
}

export function Slider({ label, value, min, max, unit = 'px', onChange }: SliderProps) {
  const pct = ((value - min) / (max - min)) * 100;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '11px',
        fontWeight: 500,
      }}>
        <span style={{ color: 'var(--text-secondary)' }}>{label}</span>
        <span style={{
          color: 'var(--text-accent)',
          fontWeight: 600,
          fontVariantNumeric: 'tabular-nums',
        }}>{value}{unit}</span>
      </div>
      <div style={{ position: 'relative', height: '20px', display: 'flex', alignItems: 'center' }}>
        <div style={{
          position: 'absolute',
          left: 0, right: 0,
          height: '4px',
          borderRadius: '2px',
          background: 'var(--bg-glass)',
        }} />
        <div style={{
          position: 'absolute',
          left: 0,
          width: `${pct}%`,
          height: '4px',
          borderRadius: '2px',
          background: 'var(--gradient-accent)',
          transition: 'width 0.1s ease',
        }} />
        <input
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          style={{
            width: '100%',
            height: '20px',
            appearance: 'none',
            WebkitAppearance: 'none',
            background: 'transparent',
            cursor: 'pointer',
            position: 'relative',
            zIndex: 2,
            margin: 0,
          }}
        />
      </div>
      <style>{`
        input[type="range"]::-webkit-slider-thumb {
          -webkit-appearance: none;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: white;
          box-shadow: 0 0 10px rgba(139, 92, 246, 0.4), 0 2px 4px rgba(0,0,0,0.3);
          cursor: pointer;
          transition: transform 0.15s ease;
          margin-top: -6px;
        }
        input[type="range"]::-webkit-slider-thumb:hover {
          transform: scale(1.2);
        }
        input[type="range"]::-webkit-slider-runnable-track {
          height: 4px;
          background: transparent;
        }
        input[type="range"]::-moz-range-thumb {
          width: 16px;
          height: 16px;
          border-radius: 50%;
          background: white;
          box-shadow: 0 0 10px rgba(139, 92, 246, 0.4), 0 2px 4px rgba(0,0,0,0.3);
          cursor: pointer;
          border: none;
        }
      `}</style>
    </div>
  );
}
