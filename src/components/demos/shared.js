import { useEffect, useRef, useState } from 'react';
import { IN_BROWSER } from '../../browser';

// What the project demos share: their colours, and a clock that only runs while a demo is on screen and not paused.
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
				greenSoft: 'rgb(110 231 183 / 0.25)',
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
				greenSoft: 'rgb(5 150 105 / 0.18)',
				amber: 'rgb(180 83 9)',
				amberSoft: 'rgb(180 83 9 / 0.18)',
			};
}

export const FONT = 'ui-sans-serif, system-ui, sans-serif';
export const MONO = 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace';

// Sizes a canvas to its box (sharp on high-density screens) and calls `draw(ctx, width, height, seconds)`
// about `fps` times a second while the demo is on screen, the tab is showing and it is not paused.
// `seconds` only counts running time, so a paused demo carries on from where it stopped.
// People who ask their system for less motion start paused, on a still first frame.
// Returns { paused, toggle, setPaused, redraw }.
export function useDemo(canvasRef, draw, { fps = 30 } = {}) {
	const [paused, setPaused] = useState(() => IN_BROWSER && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
	const drawRef = useRef(draw);
	const clock = useRef(0);
	const redrawRef = useRef(() => {});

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
		let onScreen = false;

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
			if (onScreen && !paused && !document.hidden) {
				last = performance.now();
				frame = requestAnimationFrame(loop);
			}
		};

		const sizes = new ResizeObserver(resize);
		sizes.observe(canvas);
		const seen = new IntersectionObserver(([entry]) => {
			onScreen = entry.isIntersecting;
			update();
		});
		seen.observe(canvas);
		// Repaint when the theme changes, since a paused demo would keep the old colours.
		const theme = new MutationObserver(paint);
		theme.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
		document.addEventListener('visibilitychange', update);
		resize();

		return () => {
			cancelAnimationFrame(frame);
			sizes.disconnect();
			seen.disconnect();
			theme.disconnect();
			document.removeEventListener('visibilitychange', update);
		};
	}, [canvasRef, fps, paused]);

	return { paused, toggle: () => setPaused((p) => !p), setPaused, redraw: () => redrawRef.current() };
}
