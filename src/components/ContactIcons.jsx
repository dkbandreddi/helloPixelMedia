// Contact icons: stroke icons follow the Feather set (MIT); the WhatsApp and Instagram glyphs are simplified marks drawn here.
const S = { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: 1.8, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: 'false' };
export const IconPhone = (p) => <svg {...S} {...p}><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z" /></svg>;
export const IconMail = (p) => <svg {...S} {...p}><rect x="2.5" y="4.5" width="19" height="15" rx="3" /><path d="m3 7 9 6.5L21 7" /></svg>;
export const IconWhatsApp = (p) => <svg {...S} {...p}><path d="M12 2.8a9.2 9.2 0 0 0-7.9 13.9L2.8 21.2l4.6-1.2A9.2 9.2 0 1 0 12 2.8z" /><path fill="currentColor" stroke="none" d="M9.2 7.6c.3-.4.7-.4 1-.1l.9 1.5c.1.3.1.6-.2.8l-.5.5c.6 1.2 1.5 2 2.7 2.6l.6-.6c.2-.2.5-.3.8-.1l1.5.8c.3.2.4.6.2.9-.5 1-1.5 1.6-2.7 1.3-2.7-.7-4.8-2.8-5.5-5.4-.2-.9.1-1.5.2-1.7z" /></svg>;
export const IconInstagram = (p) => <svg {...S} {...p}><rect x="3" y="3" width="18" height="18" rx="5.2" /><circle cx="12" cy="12" r="4.1" /><circle cx="17.4" cy="6.6" r=".9" fill="currentColor" stroke="none" /></svg>;
export const IconArrow = (p) => <svg {...S} strokeWidth={2} {...p}><path d="M5 12h14M13 6l6 6-6 6" /></svg>;
// Small glyphs for the illustrative phone interfaces (decorative, inside an aria-hidden device).
export const IconBack = (p) => <svg {...S} strokeWidth={2.2} {...p}><path d="M15 5 8 12l7 7" /></svg>;
export const IconClose = (p) => <svg {...S} strokeWidth={2.2} {...p}><path d="M6 6l12 12M18 6 6 18" /></svg>;
export const IconSmile = (p) => <svg {...S} {...p}><circle cx="12" cy="12" r="9" /><path d="M8.5 14.3a4.2 4.2 0 0 0 7 0" /><circle cx="9" cy="9.7" r=".6" fill="currentColor" /><circle cx="15" cy="9.7" r=".6" fill="currentColor" /></svg>;
export const IconClip = (p) => <svg {...S} {...p}><path d="m20.5 11.5-8.2 8.2a5 5 0 0 1-7-7l8.6-8.6a3.4 3.4 0 0 1 4.8 4.8l-8.6 8.6a1.7 1.7 0 0 1-2.4-2.4l8-8" /></svg>;
export const IconSend = (p) => <svg {...S} {...p}><path d="M21.5 3 10.2 14M21.5 3l-7 18-4.3-7L3 9.7z" /></svg>;
export const IconDots = (p) => <svg {...S} fill="currentColor" stroke="none" {...p}><circle cx="12" cy="5" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="12" cy="19" r="1.7" /></svg>;
export const IconGrid = (p) => <svg {...S} strokeWidth={2} {...p}><rect x="3.5" y="3.5" width="17" height="17" rx="1.5" /><path d="M9.2 3.5v17M14.8 3.5v17M3.5 9.2h17M3.5 14.8h17" /></svg>;
export const IconFacebook = (p) => <svg {...S} {...p}><path d="M14 8.5h2.5V5H14a3.5 3.5 0 0 0-3.5 3.5V11H8v3.5h2.5V21H14v-6.5h2.4l.6-3.5H14V8.8c0-.2.1-.3.3-.3z" /></svg>;
export const IconLinkedIn = (p) => <svg {...S} {...p}><rect x="3" y="3" width="18" height="18" rx="3" /><path d="M8 10.5V16M8 7.8v.1M11.5 16v-3.2a2.3 2.3 0 0 1 4.6 0V16M11.5 10.5V16" /></svg>;
export const ICONS = { call: IconPhone, email: IconMail, whatsapp: IconWhatsApp, instagram: IconInstagram };
