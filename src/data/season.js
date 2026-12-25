// Christmas edition of the header (components/season/). One switch, one date.
//   mode  'auto'  shown until `until`, then the normal header returns by itself (no upload needed)
//         'off'   normal header now
//         'on'    shown regardless of the date
// To extend, move `until`; to disable, set 'off'. Either change needs a rebuild and upload.
export const CHRISTMAS = { mode: 'auto', until: '2027-01-01T00:00:00+05:30' };

export const seasonLeft = ({ mode, until } = CHRISTMAS, now = Date.now()) =>
  (mode === 'off' ? 0 : mode === 'on' ? Infinity : Math.max(0, Date.parse(until) - now || 0));
