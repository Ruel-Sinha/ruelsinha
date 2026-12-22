// Each section has its own URL hash: #projects points to the section with id "projects".
// So does each project card: #snake points to the card with id "snake".
// Old links like /#/projects still work.

import { IN_BROWSER } from './browser';

export const hrefFor = (id) => `#${id}`;

// The URL shown while reading a section or a project card. The top of the page has no hash.
export const urlFor = (id) => (id === 'about' ? window.location.pathname : `#${id}`);

// Sections that were merged into another keep their old links working.
const MOVED = { 'design-team': 'experience' };

// The id the URL's hash points to: a section (#projects), a project card (#snake) or a group of awards. '' when there is none.
export function idFromLocation() {
	if (!IN_BROWSER) return '';
	const hash = window.location.hash.replace(/^#\/?/, '');
	return MOVED[hash] ?? hash;
}

// Where the page must be for an element to sit under the header (its scroll-margin-top says how far under).
// Worked out from the layout, not from where the element is drawn: a section that has not faded in yet is drawn a little low.
function scrollTopFor(el) {
	let top = -parseFloat(getComputedStyle(el).scrollMarginTop);
	for (let node = el; node; node = node.offsetParent) top += node.offsetTop;
	return top;
}

// Scrolls to a section or a card. Without `behavior` it follows the CSS scroll-behavior,
// so it is smooth unless the user prefers reduced motion.
export function scrollToSection(id, behavior) {
	const el = document.getElementById(id);
	if (el) window.scrollTo({ top: scrollTopFor(el), behavior });
}
