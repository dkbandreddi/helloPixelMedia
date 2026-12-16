import { useLayoutEffect } from 'react';
import { useLocation } from 'react-router';

// A section that is a lazy chunk has no target when the browser first looks for /services/<slug>#<id>: jump to it once it exists (instant, once, on mount).
export function useHashScroll(ref, id) {
  const { hash } = useLocation();
  useLayoutEffect(() => { if (id && hash === `#${id}`) ref.current?.scrollIntoView({ behavior: 'instant' }); }, []); // eslint-disable-line react-hooks/exhaustive-deps
}
