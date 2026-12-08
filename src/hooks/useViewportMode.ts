import { useEffect, useState } from 'react';

export interface ViewportMode {
  /** True below desktop `lg` breakpoint (< 1024px): mobile & tablet layout */
  isCompact: boolean;
  /** True on narrow phones below `sm` breakpoint (< 640px) */
  isPhone: boolean;
}

function readViewportMode(): ViewportMode {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return { isCompact: false, isPhone: false };
  }
  return {
    isCompact: window.matchMedia('(max-width: 1023px)').matches,
    isPhone: window.matchMedia('(max-width: 639px)').matches,
  };
}

export function useViewportMode(): ViewportMode {
  const [mode, setMode] = useState<ViewportMode>(readViewportMode);

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const compactMq = window.matchMedia('(max-width: 1023px)');
    const phoneMq = window.matchMedia('(max-width: 639px)');

    const sync = () => {
      setMode((prev) => {
        const nextCompact = compactMq.matches;
        const nextPhone = phoneMq.matches;
        if (prev.isCompact === nextCompact && prev.isPhone === nextPhone) {
          return prev;
        }
        return { isCompact: nextCompact, isPhone: nextPhone };
      });
    };

    sync();
    compactMq.addEventListener('change', sync);
    phoneMq.addEventListener('change', sync);
    return () => {
      compactMq.removeEventListener('change', sync);
      phoneMq.removeEventListener('change', sync);
    };
  }, []);

  return mode;
}
