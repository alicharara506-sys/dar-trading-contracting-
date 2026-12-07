// Icons for the /projects footer, all on a 24 × 24 grid and coloured with currentColor.
// Stage icons: the original SVG geometry from DAR's Visual Identity ("2 FINAL VISUAL IDENTITY HTML"),
// the same six drawings the owner picked on the concept board (blueprint, iron/steel, faucet,
// electricity, flooring, home).
export const stageIcons = {
  design: '<path d="M14 2H6C4.9 2 4 2.9 4 4V20C4 21.1 4.9 22 6 22H18C19.1 22 20 21.1 20 20V8L14 2ZM18 20H6V4H13V9H18V20ZM8 13H16V15H8V13ZM8 17H13V19H8V17ZM8 9H11V11H8V9Z"/>',
  structure: '<path d="M4 2H20V4L16 8V22H8V8L4 4V2ZM6 4V3.4L9.3 6.7L9.4 6.8V20H14.6V6.8L17.9 3.5V4H6Z"/>',
  plumbing: '<path d="M21 7H7V3H5V7H3V9H5V21H7V13H10V21H12V13H15V9H21V7ZM13 11H7V9H13V11Z"/>',
  electrical: '<path d="M13 2L4 14H11L9 22L20 10H13L15 2Z"/>',
  finishing: '<path d="M5 3H19V5H5V3ZM3 7H21V9H3V7ZM4 11H20V21H4V11ZM6 13V19H18V13H6ZM8 15H16V17H8V15Z"/>',
  delivered: '<path d="M12 3L2 12H5V21H10V15H14V21H19V12H22L12 3Z"/>',
};

// Contact icons, drawn for this footer in the same solid, square-cornered style.
const handset = 'M20 15.5c-1.25 0-2.45-.2-3.57-.57-.35-.11-.74-.03-1.02.24l-2.2 2.2c-2.83-1.44-5.15-3.75-6.59-6.59l2.2-2.21c.28-.26.36-.65.25-1C8.7 6.45 8.5 5.25 8.5 4c0-.55-.45-1-1-1H4c-.55 0-1 .45-1 1 0 9.39 7.61 17 17 17 .55 0 1-.45 1-1v-3.5c0-.55-.45-1-1-1z';
export const contactIcons = {
  // a speech bubble (ring with a tail) around a handset: reads as WhatsApp without copying its logo
  whatsapp: `<path fill-rule="evenodd" d="M12 2a10 10 0 0 0-8.66 15L2 22l5.13-1.32A10 10 0 1 0 12 2zm0 2a8 8 0 1 1-4.1 14.87l-.36-.21-2.7.7.72-2.62-.24-.38A8 8 0 0 1 12 4z"/><path transform="translate(6.6 6.6) scale(.45)" d="${handset}"/>`,
  phone: `<path d="${handset}"/>`,
  email: '<path d="M2 4h20v16H2V4zm2 2v.6l8 5 8-5V6H4zm16 2.95-8 5-8-5V18h16V8.95z"/>',
  location: '<path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5A2.5 2.5 0 1 1 12 6.5a2.5 2.5 0 0 1 0 5z"/>',
};
export const svgIcon = (inner, cls = 'pj-ic') => `<svg class="${cls}" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false">${inner}</svg>`;
