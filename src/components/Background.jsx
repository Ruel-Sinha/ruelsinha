import { useEffect, useRef } from 'react';
import { createDotSnake } from '../dotSnake';

const SPACING = 30; // px between dots
const FPS = 30;
const FADE = 7 * SPACING; // px past the highlighted area where its green fades to the normal colour

// A fixed dot grid behind the page. Two slow waves move across it and interfere,
// so bands of dots brighten and fade; dots near the cursor glow too.
// A few dots are "note dots": while a bright band passes over one, it grows into a small music note
// and shrinks back to a dot as the band moves on. `notes` sets how many (about one dot in that many),
// and more of them join in as an element marked `data-music-notes` (the Music section) scrolls into view.
// Dots behind an element marked `data-dot-highlight` (if the page has one) are green, fading out around it,
// and a snake wanders along the dots inside the element marked `data-dot-snake` (see dotSnake.js). It glows while that element has `data-glow`.
const NOTE_FROM = 0.45; // brightness (0 to 1) at which a note dot starts to grow
const NOTE_SIZE = 5; // px: the note head's width at full brightness
const NOTES_NEAR_MUSIC = 7; // about one dot in this many is a note dot once the Music section is on screen

// The same choice for a dot on every visit and every frame: a number from 0 to 1 from its column and row.
const pick = (col, row) => {
	const n = Math.sin(col * 127.1 + row * 311.7) * 43758.5453;
	return n - Math.floor(n);
};

// A music note with its head centred on (x, y): `kind` 0 is a quarter note, 1 an eighth note, 2 two beamed eighths.
function drawNote(ctx, x, y, size, kind) {
	const stem = size * 2.6;
	const head = (hx, hy) => {
		ctx.beginPath();
		ctx.ellipse(hx, hy, size * 0.62, size * 0.44, -0.35, 0, Math.PI * 2);
		ctx.fill();
	};
	ctx.lineWidth = Math.max(1, size * 0.22);
	ctx.lineCap = 'round';
	ctx.beginPath();
	head(x, y);
	ctx.beginPath();
	ctx.moveTo(x + size * 0.55, y - size * 0.1);
	ctx.lineTo(x + size * 0.55, y - stem);
	if (kind === 1) {
		// A flag.
		ctx.quadraticCurveTo(x + size * 1.5, y - stem * 0.75, x + size * 1.15, y - stem * 0.42);
	} else if (kind === 2) {
		// A second note, a little higher, and the beam joining the two stems.
		const [dx, dy] = [size * 1.9, -size * 0.5];
		ctx.lineTo(x + size * 0.55 + dx, y - stem + dy);
		ctx.lineTo(x + size * 0.55 + dx, y - size * 0.1 + dy);
		ctx.stroke();
		head(x + dx, y + dy);
		return;
	}
	ctx.stroke();
}

export default function Background({ theme, notes = 26 }) {
	const canvasRef = useRef(null);
	const snakeRef = useRef(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		const ctx = canvas.getContext('2d');
		const color = theme === 'dark' ? [125, 211, 252] : [15, 23, 42]; // sky-300 or slate-900
		const highlight = theme === 'dark' ? [110, 231, 183] : [5, 150, 105]; // emerald-300 or emerald-600
		const [base, peak] = theme === 'dark' ? [0.07, 0.5] : [0.06, 0.28];
		const areaBase = theme === 'dark' ? 0.32 : 0.22; // green dots never fade out completely
		const [snakeColor, eyeColor] = theme === 'dark' ? ['#382a91', '#999999'] : ['#a69be8', '#444444']; // light blue (sky-200) on the dark theme, so it shows
		const drawSnake = (snakeRef.current ??= createDotSnake(SPACING));
		const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		const pointer = { x: -1e4, y: -1e4 };
		let width, height, frame, last = 0;

		const resize = () => {
			const dpr = window.devicePixelRatio || 1;
			width = window.innerWidth;
			height = window.innerHeight;
			canvas.width = width * dpr;
			canvas.height = height * dpr;
			ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
			if (still) draw(0);
		};

		const draw = (ms) => {
			const t = ms / 1000;
			const area = document.querySelector('[data-dot-highlight]')?.getBoundingClientRect();
			// How far the Music section has come up the screen, from 0 (not yet) to 1 (well in view).
			const music = document.querySelector('[data-music-notes]')?.getBoundingClientRect();
			const near = music ? Math.min(1, Math.max(0, (height - music.top) / (height * 0.5))) : 0;
			const share = 1 / notes + (1 / Math.min(notes, NOTES_NEAR_MUSIC) - 1 / notes) * near;
			ctx.clearRect(0, 0, width, height);
			for (let x = SPACING / 2; x < width; x += SPACING) {
				for (let y = SPACING / 2; y < height; y += SPACING) {
					const wave = (Math.sin(x * 0.011 + y * 0.007 - t * 0.5) + Math.sin(x * 0.006 - y * 0.012 + t * 0.35)) / 2;
					const glow = Math.exp(-((x - pointer.x) ** 2 + (y - pointer.y) ** 2) / 12000);
					const v = Math.min(1, Math.max(0, wave) ** 2 + glow);
					// How green: 1 inside the area, fading to 0 over FADE px from it (rounded around the corners).
					const d = area ? Math.hypot(Math.max(area.left - x, 0, x - area.right), Math.max(area.top - y, 0, y - area.bottom)) : FADE;
					const g = Math.max(0, 1 - d / FADE);
					const rgb = color.map((c, i) => Math.round(c + (highlight[i] - c) * g)).join(' ');
					const low = base + (areaBase - base) * g;
					const alpha = low + (peak - low) * v;
					ctx.fillStyle = `rgb(${rgb} / ${alpha})`;
					// A note dot under a bright band is drawn as a note; every other dot is a dot.
					const [col, row] = [Math.round(x / SPACING), Math.round(y / SPACING)];
					const grown = pick(col, row) < share ? (v - NOTE_FROM) / (1 - NOTE_FROM) : 0;
					if (grown > 0) {
						ctx.strokeStyle = ctx.fillStyle = `rgb(${rgb} / ${Math.min(1, alpha + 0.25 * grown)})`;
						drawNote(ctx, x, y, 2 + (NOTE_SIZE - 2) * grown, Math.floor(pick(row + 7, col + 3) * 3));
						continue;
					}
					ctx.beginPath();
					ctx.arc(x, y, 1 + v * 0.9, 0, Math.PI * 2);
					ctx.fill();
				}
			}
			const snakeArea = document.querySelector('[data-dot-snake]');
			if (snakeArea) drawSnake(ctx, snakeArea.getBoundingClientRect(), ms, snakeColor, eyeColor, snakeArea.hasAttribute('data-glow'));
		};

		const loop = (ms) => {
			frame = requestAnimationFrame(loop);
			if (ms - last < 1000 / FPS) return;
			last = ms;
			draw(ms);
		};

		const onMove = (e) => {
			pointer.x = e.clientX;
			pointer.y = e.clientY;
		};

		// Without animation, redraw on scroll so the highlighted area (and the still snake) follow their elements.
		const onScroll = () => draw(0);

		resize();
		window.addEventListener('resize', resize);
		if (still) {
			window.addEventListener('scroll', onScroll, { passive: true });
		} else {
			window.addEventListener('pointermove', onMove);
			frame = requestAnimationFrame(loop);
		}

		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('resize', resize);
			window.removeEventListener('scroll', onScroll);
			window.removeEventListener('pointermove', onMove);
		};
	}, [theme, notes]);

	return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
