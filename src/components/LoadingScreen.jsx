import { useEffect, useRef, useState } from 'react';
import { useProgress } from '@react-three/drei';

const MIN_DISPLAY_MS = 3000;
const FADE_OUT_MS = 500;
const BAR_SEGMENTS = 16;

/**
 * Full-screen Terminal boot loading screen shown on all devices for at least
 * 3 seconds even if the 3D scene finishes rendering earlier.
 */
const LoadingScreen = () => {
  const { progress: threeProgress, active, total } = useProgress();
  const [displayProgress, setDisplayProgress] = useState(0);
  const [isFading, setIsFading] = useState(false);
  const [isHidden, setIsHidden] = useState(false);
  const startTimeRef = useRef(Date.now());
  const hasSeenAssetsRef = useRef(false);

  if (active || total > 0 || threeProgress > 0) {
    hasSeenAssetsRef.current = true;
  }

  // Lock body scroll while the loading screen is visible
  useEffect(() => {
    if (isHidden) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isHidden]);

  useEffect(() => {
    if (isHidden || isFading) return undefined;

    let rafId;
    let fadeTimer;
    let hideTimer;

    const tick = () => {
      const elapsed = Date.now() - startTimeRef.current;
      const timeFraction = Math.min(elapsed / MIN_DISPLAY_MS, 1);
      const timePct = timeFraction * 100;

      const assetsReady = hasSeenAssetsRef.current ? !active && threeProgress >= 100 : timeFraction >= 1;
      const targetPct = assetsReady ? Math.min(timePct, 100) : Math.min(timePct, Math.max(threeProgress, 10));

      setDisplayProgress((prev) => Math.max(prev, Math.round(targetPct)));

      if (elapsed >= MIN_DISPLAY_MS && assetsReady) {
        setDisplayProgress(100);
        fadeTimer = setTimeout(() => {
          setIsFading(true);
          hideTimer = setTimeout(() => setIsHidden(true), FADE_OUT_MS);
        }, 180);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(fadeTimer);
      clearTimeout(hideTimer);
    };
  }, [active, threeProgress, total, isFading, isHidden]);

  // Safety net: never block the site for more than 12s if an asset stalls
  useEffect(() => {
    const failSafe = setTimeout(() => {
      setIsFading(true);
      setTimeout(() => setIsHidden(true), FADE_OUT_MS);
    }, 12000);
    return () => clearTimeout(failSafe);
  }, []);

  if (isHidden) return null;

  const filled = Math.round((displayProgress / 100) * BAR_SEGMENTS);
  const progressBar = '█'.repeat(filled) + '░'.repeat(BAR_SEGMENTS - filled);

  const lines = [
    { at: 0, text: '$ boot sayan-portfolio --mode=3d', color: '#BEC1CF' },
    { at: 20, text: '✔ loading fonts & layout', color: '#4ade80' },
    { at: 48, text: '✔ compiling scene textures', color: '#4ade80' },
    {
      at: 78,
      text: displayProgress >= 100 ? '✔ workspace ready' : '◌ mounting 3D room...',
      color: displayProgress >= 100 ? '#4ade80' : '#fbbf24',
    },
  ];

  const visibleLines = lines.filter((line) => displayProgress >= line.at);

  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
      className={`fixed inset-0 z-[10000] flex items-center justify-center px-4 transition-opacity duration-500 ${
        isFading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      style={{
        background: 'radial-gradient(circle at 50% 42%, #0e1018 0%, #010103 78%)',
      }}>
      <div
        className="w-full max-w-sm rounded-lg border p-4 sm:p-5 font-mono text-xs sm:text-sm"
        style={{
          background: 'rgba(14, 14, 16, 0.94)',
          borderColor: '#26262b',
          boxShadow: '0 24px 60px rgba(0, 0, 0, 0.65)',
        }}>
        <div
          className="flex items-center gap-1.5 pb-2.5 mb-3 border-b"
          style={{ borderColor: '#26262b' }}>
          <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#eab308]" />
          <span className="w-2.5 h-2.5 rounded-full bg-[#22c55e]" />
          <span className="ml-2 text-xs text-[#71717a]">init.sh</span>
        </div>

        <div className="space-y-1.5 min-h-[88px] sm:min-h-[98px]">
          {visibleLines.map((line) => (
            <div key={line.text} style={{ color: line.color }}>
              {line.text}
            </div>
          ))}
        </div>

        <div
          className="mt-3 pt-2.5 border-t flex items-center justify-between gap-2 text-[#D5D8EA]"
          style={{ borderColor: '#26262b' }}>
          <span className="tracking-tight text-xs sm:text-sm">[{progressBar}]</span>
          <span className="tabular-nums font-semibold shrink-0">
            {displayProgress}%<span className="cursor-blink ml-0.5">_</span>
          </span>
        </div>
      </div>
    </div>
  );
};

export default LoadingScreen;
