// Each section has its own URL hash: #projects points to the section with id "projects".
// Old links like /#/projects still work.

import { IN_BROWSER } from './browser';

export const hrefFor = (id) => `#${id}`;

// The URL shown while reading a section. The top of the page has no hash.
export const urlFor = (id) => (id === 'about' ? window.location.pathname : `#${id}`);

// Sections that were merged into another keep their old links working.
const MOVED = { 'design-team': 'experience' };

export function idFromLocation(ids) {
	if (!IN_BROWSER) return ids[0];
	const hash = window.location.hash.replace(/^#\/?/, '');
	const id = MOVED[hash] ?? hash;
	return ids.includes(id) ? id : ids[0];
}

// Follows the CSS scroll-behavior, so it is smooth unless the user prefers reduced motion.
export const scrollToSection = (id) => document.getElementById(id)?.scrollIntoView();
