import { useRefCanvasStore } from '../../stores/useRefCanvasStore';
import { Button } from '../ui/Button';
import { Slider } from '../ui/Slider';

export function ReferenceToolbar() {
  const activeTool = useRefCanvasStore((s) => s.activeTool);
  const setActiveTool = useRefCanvasStore((s) => s.setActiveTool);
  const brushSize = useRefCanvasStore((s) => s.brushSize);
  const setBrushSize = useRefCanvasStore((s) => s.setBrushSize);
  const strokes = useRefCanvasStore((s) => s.strokes);
  const undoneStrokes = useRefCanvasStore((s) => s.undoneStrokes);
  const undo = useRefCanvasStore((s) => s.undo);
  const redo = useRefCanvasStore((s) => s.redo);
  const clearAll = useRefCanvasStore((s) => s.clearAll);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
      {/* Brush / Eraser */}
      <div style={{
        display: 'flex',
        gap: '4px',
        background: 'var(--bg-glass)',
        borderRadius: 'var(--radius-sm)',
        padding: '3px',
      }}>
        <Button
          variant={activeTool === 'brush' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setActiveTool('brush')}
          style={{ flex: 1, fontSize: '11px' }}
        >
          Кисть
        </Button>
        <Button
          variant={activeTool === 'eraser' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setActiveTool('eraser')}
          style={{ flex: 1, fontSize: '11px' }}
        >
          Ластик
        </Button>
      </div>

      <Slider
        label="Размер"
        value={brushSize}
        min={5}
        max={80}
        onChange={setBrushSize}
      />

      {/* Brush preview */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '32px',
        background: 'var(--bg-glass)',
        borderRadius: 'var(--radius-sm)',
        border: '1px solid var(--border)',
      }}>
        <div style={{
          width: Math.min(brushSize, 28),
          height: Math.min(brushSize, 28),
          borderRadius: '50%',
          background: activeTool === 'brush'
            ? 'var(--mask-color)'
            : 'var(--bg-glass-active)',
          border: activeTool === 'eraser' ? '2px dashed var(--text-muted)' : 'none',
          transition: 'all 0.15s ease',
        }} />
      </div>

      <div style={{ display: 'flex', gap: '4px' }}>
        <Button
          variant="ghost"
          size="sm"
          onClick={undo}
          disabled={strokes.length === 0}
          style={{ flex: 1, fontSize: '10px' }}
        >
          Отмена
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={redo}
          disabled={undoneStrokes.length === 0}
          style={{ flex: 1, fontSize: '10px' }}
        >
          Вернуть
        </Button>
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={clearAll}
        disabled={strokes.length === 0}
        style={{ fontSize: '10px' }}
      >
        Очистить
      </Button>
    </div>
  );
}
