import { CanvasToolbar } from '../canvas/CanvasToolbar';
import { MaskPreview } from '../canvas/MaskPreview';

interface SidebarProps {
  drawCanvasRef: React.RefObject<HTMLCanvasElement | null>;
}

export function Sidebar({ drawCanvasRef }: SidebarProps) {
  return (
    <aside style={{
      width: 230,
      background: 'var(--bg-glass)',
      backdropFilter: 'blur(16px)',
      borderRight: '1px solid var(--border)',
      padding: '20px 16px',
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
      flexShrink: 0,
      overflowY: 'auto',
    }}>
      <div style={{
        fontSize: '10px',
        fontWeight: 700,
        color: 'var(--text-muted)',
        textTransform: 'uppercase',
        letterSpacing: '1.5px',
      }}>
        {'\u0418\u043d\u0441\u0442\u0440\u0443\u043c\u0435\u043d\u0442\u044b'}
      </div>
      <CanvasToolbar />

      <div style={{
        marginTop: 'auto',
        paddingTop: '16px',
        borderTop: '1px solid var(--border)',
      }}>
        <div style={{
          fontSize: '10px',
          fontWeight: 700,
          color: 'var(--text-muted)',
          textTransform: 'uppercase',
          letterSpacing: '1.5px',
          marginBottom: '10px',
        }}>
          {'\u041f\u0440\u0435\u0432\u044c\u044e \u043c\u0430\u0441\u043a\u0438'}
        </div>
        <MaskPreview drawCanvasRef={drawCanvasRef} />
      </div>
    </aside>
  );
}
