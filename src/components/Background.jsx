import { useEffect, useRef } from 'react';

const SPACING = 26; // px between dots
const FPS = 30;

// A fixed dot grid behind the page. Two slow waves move across it and interfere,
// so bands of dots brighten and fade; dots near the cursor glow too.
export default function Background({ theme }) {
	const canvasRef = useRef(null);

	useEffect(() => {
		const canvas = canvasRef.current;
		const ctx = canvas.getContext('2d');
		const color = theme === 'dark' ? '125 211 252' : '15 23 42'; // sky-300 or slate-900
		const [base, peak] = theme === 'dark' ? [0.07, 0.5] : [0.06, 0.28];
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
			ctx.clearRect(0, 0, width, height);
			for (let x = SPACING / 2; x < width; x += SPACING) {
				for (let y = SPACING / 2; y < height; y += SPACING) {
					const wave = (Math.sin(x * 0.011 + y * 0.007 - t * 0.5) + Math.sin(x * 0.006 - y * 0.012 + t * 0.35)) / 2;
					const glow = Math.exp(-((x - pointer.x) ** 2 + (y - pointer.y) ** 2) / 12000);
					const v = Math.min(1, Math.max(0, wave) ** 2 + glow);
					ctx.fillStyle = `rgb(${color} / ${base + (peak - base) * v})`;
					ctx.beginPath();
					ctx.arc(x, y, 1 + v * 0.9, 0, Math.PI * 2);
					ctx.fill();
				}
			}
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

		resize();
		window.addEventListener('resize', resize);
		if (!still) {
			window.addEventListener('pointermove', onMove);
			frame = requestAnimationFrame(loop);
		}

		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('resize', resize);
			window.removeEventListener('pointermove', onMove);
		};
	}, [theme]);

	return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 h-full w-full" />;
}
