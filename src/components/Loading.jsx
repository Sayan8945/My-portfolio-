import { Html, useProgress } from '@react-three/drei';

const CanvasLoader = () => {
  const { progress } = useProgress();
  const pct = Math.round(progress);
  const filled = Math.round((pct / 100) * 10);
  const bar = '█'.repeat(filled) + '░'.repeat(10 - filled);

  return (
    <Html
      as="div"
      center
      style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        flexDirection: 'column',
      }}>
      <div
        style={{
          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace',
          fontSize: 12,
          color: '#D5D8EA',
          background: 'rgba(14, 14, 16, 0.92)',
          border: '1px solid #26262b',
          borderRadius: 8,
          padding: '8px 12px',
          whiteSpace: 'nowrap',
          boxShadow: '0 10px 30px rgba(0, 0, 0, 0.5)',
        }}>
        <span>[{bar}] </span>
        <span style={{ fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>
          {pct > 0 ? `${pct}%` : 'Loading'}
          <span className="cursor-blink">_</span>
        </span>
      </div>
    </Html>
  );
};

export default CanvasLoader;
