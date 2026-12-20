import { useRef, useState } from 'react';
import useGlassSpot from './useGlassSpot.js';

// State, ids and cursor-light wiring shared by the "Explore deliverables" cards. `uid` is the parent's useId(), `key` is the card's own number.
// Returns the button id (b), heading id (h) and panel id (p) that the card uses for aria-controls / aria-labelledby.
export default function useDisclosure(uid, key) {
  const panel = useRef(null), spot = useRef(null), [open, setOpen] = useState(false);
  useGlassSpot(panel, spot);
  return { panel, spot, open, toggle: () => setOpen(o => !o), b: `${uid}b${key}`, h: `${uid}h${key}`, p: `${uid}p${key}` };
}
