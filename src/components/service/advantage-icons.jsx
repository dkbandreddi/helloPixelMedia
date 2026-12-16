// 24px line icons (same family as the campaign icons in ads-sculptures.jsx) for The HPM Advantage (six) and the Industry Spectrum (eight).
export const DIFF_ICON = {
  strategy: <path d="M4 7h10M18 7h2M4 17h2M10 17h10M14 4v6M8 14v6" />,                               // sliders: customised strategy
  data: <path d="M4 20V10M10 20V4M16 20v-8M22 20H2M3 8l6-3 6 5 5-5" />,                              // bars + trend: data-driven
  audience: <g><circle cx="12" cy="12" r="8" /><circle cx="12" cy="12" r="3.5" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3" /></g>, // target: audience-focused
  funnel: <path d="M3 5h18l-7 8v6l-4-2v-4z" />,                                                       // funnel: conversion-focused
  creative: <path d="M4 20l4-1 11-11-3-3L5 16zM14 7l3 3" />,                                          // pen: creative expertise
  report: <path d="M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5" />,                                       // document: transparent reporting
};
export const DIFF_KEYS = ['strategy', 'data', 'audience', 'funnel', 'creative', 'report'];

export const IND_ICON = {
  health: <path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.7A4.5 4.5 0 0 1 20 10c0 5.8-8 11-8 11zM12 9v5M9.5 11.5h5" />,
  property: <path d="M3 11l9-7 9 7M5 10v10h14V10M10 20v-6h4v6" />,
  jewel: <path d="M7 4h10l4 6-9 11L3 10zM3 10h18M9 4l-2 6 5 11M15 4l2 6-5 11" />,
  beauty: <g><circle cx="6" cy="6" r="2.6" /><circle cx="6" cy="18" r="2.6" /><path d="M8 7.6L20 18M8 16.4L20 6" /></g>,
  food: <path d="M6 3v8a2 2 0 0 0 2 2v8M10 3v8M6 7h4M17 21V3c-2.2 1.5-3 4-3 7 0 2 1 3 3 3" />,
  education: <path d="M2 9l10-5 10 5-10 5zM6 11.5V16c0 1.5 3 3 6 3s6-1.500 6-3v-4.500M22 9v6" />,
  business: <path d="M3 8h18v12H3zM8 8V5a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v3M3 13h18M11 13v2h2v-2" />,
  startup: <path d="M12 3c3 2 5 5 5 9l-2 3H9l-2-3c0-4 2-7 5-9zM9 15l-3 2 .5-3M15 15l3 2-.5-3M12 9.500v.01M10 21l2-3 2 3" />,
};
export const IND_KEYS = ['health', 'property', 'jewel', 'beauty', 'food', 'education', 'business', 'startup'];
