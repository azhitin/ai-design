import { useCallback, useRef, useState, type ReactNode } from 'react';

interface DropZoneProps {
  onFileSelected: (file: File) => void;
  accept?: string;
  children?: ReactNode;
  compact?: boolean;
}

export function DropZone({ onFileSelected, accept = '.png,.jpg,.jpeg,.webp', children, compact }: DropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file) onFileSelected(file);
  }, [onFileSelected]);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback(() => setIsDragOver(false), []);
  const handleClick = useCallback(() => inputRef.current?.click(), []);

  const handleChange = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) onFileSelected(file);
    e.target.value = '';
  }, [onFileSelected]);

  return (
    <div
      onClick={handleClick}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      style={{
        border: `1.5px dashed ${isDragOver ? 'var(--accent)' : 'var(--border-light)'}`,
        borderRadius: 'var(--radius-lg)',
        padding: compact ? '24px 20px' : '56px 40px',
        textAlign: 'center',
        cursor: 'pointer',
        transition: 'all var(--transition)',
        background: isDragOver ? 'var(--accent-glow)' : 'var(--bg-glass)',
        backdropFilter: 'blur(12px)',
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {isDragOver && (
        <div style={{
          position: 'absolute',
          inset: 0,
          background: 'radial-gradient(circle at center, var(--accent-glow-strong) 0%, transparent 70%)',
          pointerEvents: 'none',
        }} />
      )}
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        onChange={handleChange}
        style={{ display: 'none' }}
      />
      <div style={{ position: 'relative', zIndex: 1 }}>
        {children}
      </div>
    </div>
  );
}
