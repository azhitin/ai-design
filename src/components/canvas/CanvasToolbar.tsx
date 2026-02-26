import { useCanvasStore } from '../../stores/useCanvasStore';
import { Button } from '../ui/Button';
import { Slider } from '../ui/Slider';

export function CanvasToolbar() {
  const activeTool = useCanvasStore((s) => s.activeTool);
  const setActiveTool = useCanvasStore((s) => s.setActiveTool);
  const brushSize = useCanvasStore((s) => s.brushSize);
  const setBrushSize = useCanvasStore((s) => s.setBrushSize);
  const strokes = useCanvasStore((s) => s.strokes);
  const undoneStrokes = useCanvasStore((s) => s.undoneStrokes);
  const undo = useCanvasStore((s) => s.undo);
  const redo = useCanvasStore((s) => s.redo);
  const clearAll = useCanvasStore((s) => s.clearAll);

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
      {/* Brush / Eraser */}
      <div style={{
        display: 'flex',
        gap: '6px',
        background: 'var(--bg-glass)',
        borderRadius: 'var(--radius)',
        padding: '4px',
      }}>
        <Button
          variant={activeTool === 'brush' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setActiveTool('brush')}
          style={{ flex: 1 }}
        >
          {'\u041a\u0438\u0441\u0442\u044c'}
        </Button>
        <Button
          variant={activeTool === 'eraser' ? 'primary' : 'ghost'}
          size="sm"
          onClick={() => setActiveTool('eraser')}
          style={{ flex: 1 }}
        >
          {'\u041b\u0430\u0441\u0442\u0438\u043a'}
        </Button>
      </div>

      <Slider
        label={'\u0420\u0430\u0437\u043c\u0435\u0440 \u043a\u0438\u0441\u0442\u0438'}
        value={brushSize}
        min={5}
        max={100}
        onChange={setBrushSize}
      />

      {/* Brush preview */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        height: '40px',
        background: 'var(--bg-glass)',
        borderRadius: 'var(--radius)',
        border: '1px solid var(--border)',
      }}>
        <div style={{
          width: Math.min(brushSize, 36),
          height: Math.min(brushSize, 36),
          borderRadius: '50%',
          background: activeTool === 'brush'
            ? 'var(--mask-color)'
            : 'var(--bg-glass-active)',
          border: activeTool === 'eraser' ? '2px dashed var(--text-muted)' : 'none',
          transition: 'all 0.15s ease',
        }} />
      </div>

      <div style={{
        height: '1px',
        background: 'var(--border)',
        margin: '2px 0',
      }} />

      <div style={{ display: 'flex', gap: '6px' }}>
        <Button
          variant="ghost"
          size="sm"
          onClick={undo}
          disabled={strokes.length === 0}
          style={{ flex: 1, fontSize: '11px' }}
        >
          {'\u041e\u0442\u043c\u0435\u043d\u0430'}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={redo}
          disabled={undoneStrokes.length === 0}
          style={{ flex: 1, fontSize: '11px' }}
        >
          {'\u0412\u0435\u0440\u043d\u0443\u0442\u044c'}
        </Button>
      </div>

      <Button
        variant="ghost"
        size="sm"
        onClick={clearAll}
        disabled={strokes.length === 0}
        style={{ fontSize: '11px' }}
      >
        {'\u041e\u0447\u0438\u0441\u0442\u0438\u0442\u044c \u0432\u0441\u0451'}
      </Button>

      {/* Shortcuts hint */}
      <div style={{
        fontSize: '10px',
        color: 'var(--text-muted)',
        lineHeight: 1.6,
        padding: '8px 10px',
        background: 'var(--bg-glass)',
        borderRadius: 'var(--radius-sm)',
      }}>
        <div><kbd style={{ color: 'var(--text-secondary)' }}>Ctrl+Z</kbd> {'\u043e\u0442\u043c\u0435\u043d\u0430'}</div>
        <div><kbd style={{ color: 'var(--text-secondary)' }}>[ ]</kbd> {'\u0440\u0430\u0437\u043c\u0435\u0440 \u043a\u0438\u0441\u0442\u0438'}</div>
      </div>
    </div>
  );
}
