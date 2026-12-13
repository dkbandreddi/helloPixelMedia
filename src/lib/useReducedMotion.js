import { useSyncExternalStore } from 'react';

const mq = matchMedia('(prefers-reduced-motion: reduce)');
const sub = (fn) => { mq.addEventListener('change', fn); return () => mq.removeEventListener('change', fn); };
export const useReducedMotion = () => useSyncExternalStore(sub, () => mq.matches);
