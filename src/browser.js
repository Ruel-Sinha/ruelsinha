// False while the build renders the pages to HTML (scripts/prerender.js): Node has no window, document or localStorage.
export const IN_BROWSER = typeof window !== 'undefined';
