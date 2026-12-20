// Which demo plays at the top of the main page: HERO_DEMO from data.js, or, while SHOW_DRAFTS is on,
// whatever a reviewer picked with the preview switch under it. The project card of that demo then points up to it.
import { useSyncExternalStore } from 'react';
import { HERO_DEMO, SHOW_DRAFTS } from './data';

export const HERO_DEMOS = [
	['snake', 'Live Snake'],
	['cube', 'LED cube'],
];

const KEY = 'preview-hero-demo';
const listeners = new Set();
let picked = null;

function current() {
	if (!SHOW_DRAFTS) return HERO_DEMO;
	if (picked === null) {
		try {
			picked = localStorage.getItem(KEY) ?? HERO_DEMO;
		} catch {
			picked = HERO_DEMO;
		}
		if (!HERO_DEMOS.some(([id]) => id === picked)) picked = HERO_DEMO;
	}
	return picked;
}

export function setHeroDemo(id) {
	picked = id;
	try {
		localStorage.setItem(KEY, id);
	} catch {
		// Not remembered for the next visit, which is fine for a preview switch.
	}
	listeners.forEach((listener) => listener());
}

const subscribe = (listener) => {
	listeners.add(listener);
	return () => listeners.delete(listener);
};

// The prerendered copy (no JavaScript) always shows HERO_DEMO.
export const useHeroDemo = () => useSyncExternalStore(subscribe, current, () => HERO_DEMO);
