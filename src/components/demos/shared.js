import { useEffect, useRef, useState } from 'react';
import { IN_BROWSER } from '../../browser';

// What the project demos share: their colours, whose turn it is to move, and a clock that only runs during that turn.
// The frame around each demo is in Frame.jsx.

export const PANEL = 'bg-white/60 ring-1 ring-neutral-900/5 dark:bg-white/5 dark:ring-white/10';

const isDark = () => document.documentElement.classList.contains('dark');

// One set of colours for all the canvases, in the site's blue and green, for both themes.
export function palette() {
	return isDark()
		? {
				dark: true,
				ink: 'rgb(226 232 240)',
				muted: 'rgb(148 163 184)',
				faint: 'rgb(148 163 184 / 0.35)',
				line: 'rgb(255 255 255 / 0.1)',
				fill: 'rgb(255 255 255 / 0.05)',
				sky: 'rgb(125 211 252)',
				skySoft: 'rgb(125 211 252 / 0.25)',
				green: 'rgb(110 231 183)',
				amber: 'rgb(251 191 36)',
				amberSoft: 'rgb(251 191 36 / 0.25)',
			}
		: {
				dark: false,
				ink: 'rgb(15 23 42)',
				muted: 'rgb(100 116 139)',
				faint: 'rgb(100 116 139 / 0.4)',
				line: 'rgb(15 23 42 / 0.1)',
				fill: 'rgb(15 23 42 / 0.04)',
				sky: 'rgb(3 105 161)',
				skySoft: 'rgb(3 105 161 / 0.18)',
				green: 'rgb(5 150 105)',
				amber: 'rgb(180 83 9)',
				amberSoft: 'rgb(180 83 9 / 0.18)',
			};
}

export const FONT = 'ui-sans-serif, system-ui, sans-serif';

// Random numbers from 0 to 1. The same seed always gives the same ones.
export function random(seed) {
	let a = seed;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

// Only one demo moves at a time: of the demos on screen, the one nearest the middle of the screen.
// A demo the reader touches takes the turn, and keeps it for as long as it stays on screen.
const waiting = new Set(); // every demo on the page: { el, onTurn, onScreen }
let moving = null; // the one whose turn it is
let touched = null;
let asked = 0;

function chooseOne() {
	asked = 0;
	if (touched && !touched.onScreen) touched = null;
	let best = touched;
	if (!best) {
		const middle = window.innerHeight / 2;
		let nearest = Infinity;
		for (const demo of waiting) {
			if (!demo.onScreen) continue;
			const box = demo.el.getBoundingClientRect();
			// The one already moving keeps its turn until another is clearly nearer, so two never swap back and forth.
			const gap = Math.abs((box.top + box.bottom) / 2 - middle) - (demo === moving ? 60 : 0);
			if (gap < nearest) [best, nearest] = [demo, gap];
		}
	}
	if (best === moving) return;
	const old = moving;
	moving = best;
	old?.onTurn(false);
	best?.onTurn(true);
}

// At most once a frame, however many scroll events arrive.
const ask = () => {
	asked ||= requestAnimationFrame(chooseOne);
};

// Joins the demos that take turns. `el` is the part that moves; `onTurn(true)` is called when its turn starts
// and `onTurn(false)` when it ends. Returns a function that leaves again.
export function takeTurns(el, onTurn) {
	const demo = { el, onTurn, onScreen: false };
	if (!waiting.size) {
		window.addEventListener('scroll', ask, { passive: true });
		window.addEventListener('resize', ask);
	}
	waiting.add(demo);
	const seen = new IntersectionObserver(([entry]) => {
		demo.onScreen = entry.isIntersecting;
		ask();
	});
	seen.observe(el);
	const frame = el.closest('figure') ?? el;
	const touch = () => {
		touched = demo;
		ask();
	};
	frame.addEventListener('pointerdown', touch);

	return () => {
		seen.disconnect();
		frame.removeEventListener('pointerdown', touch);
		waiting.delete(demo);
		if (touched === demo) touched = null;
		if (moving === demo) moving = null;
		if (!waiting.size) {
			window.removeEventListener('scroll', ask);
			window.removeEventListener('resize', ask);
		}
		ask();
	};
}

// For a demo that is not a canvas: true while it is this element's turn to move.
export function useTurn(ref) {
	const [turn, setTurn] = useState(false);
	useEffect(() => takeTurns(ref.current, setTurn), [ref]);
	return turn;
}

// Sizes a canvas to its box (sharp on high-density screens) and calls `draw(ctx, width, height, seconds)`
// about `fps` times a second while it is the demo's turn (see above), the tab is showing and it is not paused.
// `seconds` only counts running time, so a paused demo carries on from where it stopped.
// People who ask their system for less motion start paused, on a still first frame.
// Returns { paused, toggle, setPaused, redraw }.
export function useDemo(canvasRef, draw, { fps = 30 } = {}) {
	const [paused, setPaused] = useState(() => IN_BROWSER && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
	const drawRef = useRef(draw);
	const pausedRef = useRef(paused);
	const clock = useRef(0);
	const redrawRef = useRef(() => {});
	const updateRef = useRef(() => {});

	useEffect(() => {
		drawRef.current = draw;
	});

	useEffect(() => {
		const canvas = canvasRef.current;
		const ctx = canvas.getContext('2d');
		let width = 0;
		let height = 0;
		let frame = 0;
		let last = 0;
		let turn = false;

		const paint = () => {
			if (width && height) drawRef.current(ctx, width, height, clock.current);
		};
		redrawRef.current = paint;

		const resize = () => {
			const dpr = Math.min(window.devicePixelRatio || 1, 2);
			width = canvas.clientWidth;
			height = canvas.clientHeight;
			canvas.width = Math.round(width * dpr);
			canvas.height = Math.round(height * dpr);
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			paint();
		};

		const loop = (ms) => {
			frame = requestAnimationFrame(loop);
			if (ms - last < 1000 / fps) return;
			clock.current += Math.min(0.1, (ms - last) / 1000);
			last = ms;
			paint();
		};

		const update = () => {
			cancelAnimationFrame(frame);
			frame = 0;
			if (turn && !pausedRef.current && !document.hidden) {
				last = performance.now();
				frame = requestAnimationFrame(loop);
			}
		};
		updateRef.current = update;

		const sizes = new ResizeObserver(resize);
		sizes.observe(canvas);
		const leave = takeTurns(canvas, (mine) => {
			turn = mine;
			update();
		});
		// Repaint when the theme changes, since a paused demo would keep the old colours.
		const theme = new MutationObserver(paint);
		theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
		document.addEventListener('visibilitychange', update);
		resize();

		return () => {
			cancelAnimationFrame(frame);
			sizes.disconnect();
			leave();
			theme.disconnect();
			document.removeEventListener('visibilitychange', update);
		};
	}, [canvasRef, fps]);

	// Pausing and playing start and stop the loop without giving up the turn.
	useEffect(() => {
		pausedRef.current = paused;
		updateRef.current();
	}, [paused]);

	return { paused, toggle: () => setPaused((p) => !p), setPaused, redraw: () => redrawRef.current() };
}
