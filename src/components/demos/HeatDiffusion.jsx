import { useRef, useState } from 'react';
import DemoFrame, { DemoButton } from './Frame';
import { FONT, palette, useDemo } from './shared';

// A plate of cells cooling down, stepped with the same five-point stencil as the benchmark submission
// (src/submission.hpp in the pull request): one contiguous row-major array, edges copied unchanged,
// and every inner cell set to 0.125 * (4 * itself + its four neighbours).
// The submission splits the rows between threads with OpenMP; a browser runs them on one, so the
// bands drawn here only show how the rows are shared out.

const COLS = 128;
const ROWS = 64;
const STEPS = 4; // stencil passes per drawn frame
const THREADS = 4; // bands drawn, when thread allocation is shown
const AUTO = 3.2; // seconds between heat spots when nobody is adding any
const TURN = 7; // seconds each half of the story is shown: the stencil, then how the rows are shared between threads

// Colour stops for a temperature from 0 (cold, see-through) to 1: [at, r, g, b, alpha].
const STOPS = {
	dark: [
		[0, 12, 74, 110, 0],
		[0.12, 14, 116, 170, 0.5],
		[0.4, 56, 189, 248, 0.9],
		[0.72, 251, 191, 36, 1],
		[1, 255, 247, 220, 1],
	],
	light: [
		[0, 224, 242, 254, 0],
		[0.12, 125, 211, 252, 0.55],
		[0.4, 2, 132, 199, 0.9],
		[0.72, 245, 158, 11, 1],
		[1, 185, 28, 28, 1],
	],
};

function ramp(stops) {
	const lut = new Uint8ClampedArray(256 * 4);
	for (let i = 0; i < 256; i++) {
		const v = i / 255;
		const k = Math.max(1, stops.findIndex((s) => s[0] >= v));
		const [a, b] = [stops[k - 1], stops[k]];
		const f = (v - a[0]) / (b[0] - a[0]);
		for (let c = 0; c < 3; c++) lut[i * 4 + c] = a[c + 1] + (b[c + 1] - a[c + 1]) * f;
		lut[i * 4 + 3] = 255 * (a[4] + (b[4] - a[4]) * f);
	}
	return lut;
}

function createPlate() {
	let old = new Float64Array(ROWS * COLS);
	let next = new Float64Array(ROWS * COLS);

	// The submission's apply_stencil, line for line (without the OpenMP pragma).
	const step = () => {
		const iRows = ROWS - 1;
		const iCols = COLS - 1;
		for (let k = 0; k < COLS; k++) {
			next[k] = old[k];
			next[iRows * COLS + k] = old[iRows * COLS + k];
		}
		for (let k = 1; k < iRows; k++) {
			next[k * COLS] = old[k * COLS];
			next[k * COLS + iCols] = old[k * COLS + iCols];
		}
		for (let i = 1; i < iRows; i++) {
			for (let j = 1; j < iCols; j++) {
				next[i * COLS + j] = 0.125 * (4 * old[i * COLS + j] + old[(i - 1) * COLS + j] + old[i * COLS + j - 1] + old[i * COLS + j + 1] + old[(i + 1) * COLS + j]);
			}
		}
		[old, next] = [next, old];
	};

	// A warm spot around (col, row), on the inner cells only.
	const heat = (col, row, radius = 5) => {
		const reach = Math.ceil(radius * 2);
		for (let i = Math.max(1, row - reach); i < Math.min(ROWS - 1, row + reach); i++) {
			for (let j = Math.max(1, col - reach); j < Math.min(COLS - 1, col + reach); j++) {
				const d2 = (i - row) ** 2 + (j - col) ** 2;
				old[i * COLS + j] = Math.min(1, old[i * COLS + j] + Math.exp(-d2 / (radius * radius)));
			}
		}
	};

	return { step, heat, cells: () => old };
}

// `benchmark` is { reference, mine } in ms, as timed by the evaluator: shown under the plate, apart from the live picture.
export default function HeatDiffusion({ benchmark }) {
	const canvasRef = useRef(null);
	const sim = useRef(null);
	const story = useRef(true); // the two halves take turns until the button is pressed
	const [bands, setBands] = useState(false);

	const { paused, toggle, redraw } = useDemo(canvasRef, (ctx, width, height, t) => {
		const s = (sim.current ??= { plate: createPlate(), image: null, buffer: null, luts: {}, last: -1, nextSpot: 0, touched: -10 });
		const p = palette();

		// The story: the plate alone, then the threads' bands over it, and round again.
		if (story.current) {
			const showBands = Math.floor(t / TURN) % 2 === 1;
			setBands((old) => (old === showBands ? old : showBands));
		}

		if (t !== s.last) {
			// Keep it alive with a new spot now and then, unless someone is adding their own.
			if (t >= s.nextSpot && t - s.touched > 6) {
				s.plate.heat(8 + Math.floor(Math.random() * (COLS - 16)), 8 + Math.floor(Math.random() * (ROWS - 16)), 4 + Math.random() * 3);
				s.nextSpot = t + AUTO;
			}
			for (let k = 0; k < STEPS; k++) s.plate.step();
			s.last = t;
		}

		if (!s.buffer) {
			s.buffer = document.createElement('canvas');
			s.buffer.width = COLS;
			s.buffer.height = ROWS;
			s.image = s.buffer.getContext('2d').createImageData(COLS, ROWS);
		}
		const lut = (s.luts[p.dark] ??= ramp(p.dark ? STOPS.dark : STOPS.light));
		const cells = s.plate.cells();
		const pixels = s.image.data;
		for (let i = 0; i < cells.length; i++) {
			const v = Math.min(255, Math.round(Math.sqrt(cells[i]) * 255)) * 4; // square root: faint warmth still shows
			pixels[i * 4] = lut[v];
			pixels[i * 4 + 1] = lut[v + 1];
			pixels[i * 4 + 2] = lut[v + 2];
			pixels[i * 4 + 3] = lut[v + 3];
		}
		s.buffer.getContext('2d').putImageData(s.image, 0, 0);

		ctx.clearRect(0, 0, width, height);
		ctx.imageSmoothingEnabled = true;
		ctx.drawImage(s.buffer, 0, 0, width, height);

		if (bands) {
			// Each thread's band of rows, with a line showing its pass down the band.
			const band = height / THREADS;
			const sweep = (t * 0.7) % 1;
			ctx.font = `600 10px ${FONT}`;
			ctx.textBaseline = 'top';
			for (let k = 0; k < THREADS; k++) {
				if (k) {
					ctx.strokeStyle = p.faint;
					ctx.setLineDash([3, 5]);
					ctx.beginPath();
					ctx.moveTo(0, k * band);
					ctx.lineTo(width, k * band);
					ctx.stroke();
					ctx.setLineDash([]);
				}
				ctx.fillStyle = p.muted;
				ctx.fillText(`thread ${k + 1}`, 6, k * band + 5);
				ctx.fillStyle = p.greenSoft;
				ctx.fillRect(0, k * band + sweep * band - 1, width, 2);
			}
		}
	});

	// Click, tap or drag on the plate to warm it.
	const warm = (e) => {
		const s = sim.current;
		if (!s || (e.type === 'pointermove' && !e.buttons && e.pointerType === 'mouse')) return;
		const box = e.currentTarget.getBoundingClientRect();
		s.plate.heat(Math.round(((e.clientX - box.left) / box.width) * COLS), Math.round(((e.clientY - box.top) / box.height) * ROWS));
		s.touched = s.last;
		if (paused) redraw();
	};

	return (
		<DemoFrame
			label="Heat diffusion · live"
			paused={paused}
			onToggle={toggle}
			controls={
				<DemoButton
					pressed={bands}
					onClick={() => {
						story.current = false;
						setBands(!bands);
					}}
				>
					Thread allocation
				</DemoButton>
			}
			caption={
				<span className="block min-h-[5em] @[21rem]:min-h-[3.4em]">
					{bands
						? 'On the benchmark, OpenMP gives each thread its own band of rows. Your browser runs them all on one.'
						: 'Each step, an inner cell becomes ½ itself plus ⅛ of each neighbour. Edges stay fixed. Click or drag to add heat.'}
				</span>
			}
		>
			<canvas
				ref={canvasRef}
				role="img"
				aria-label="A grid where warm spots spread out and fade"
				onPointerDown={warm}
				onPointerMove={warm}
				className="block aspect-[2/1] w-full cursor-crosshair touch-pan-y"
			/>
			{benchmark && <Timings {...benchmark} />}
		</DemoFrame>
	);
}

// The benchmark's two run times as bars. They are the evaluator's measurements, not the picture above.
function Timings({ reference, mine }) {
	const rows = [
		['Reference', reference, `about ${Math.round(reference)} ms`, 'bg-neutral-400/70 dark:bg-neutral-500/70'],
		['Mine', mine, `${mine.toFixed(1)} ms`, 'bg-linear-to-r from-sky-500 to-emerald-500'],
	];
	return (
		<div className="border-t border-neutral-900/5 px-3 py-2.5 dark:border-white/10">
			<p className="text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Benchmark run time, measured by the evaluator</p>
			<div className="mt-1.5 space-y-1">
				{rows.map(([label, ms, shown, colour]) => (
					<div key={label} className="grid grid-cols-[4.5rem_1fr] items-center gap-2 text-xs">
						<span>{label}</span>
						<span className="flex items-center gap-2">
							<span className={`h-2.5 ${colour}`} style={{ width: `${(ms / reference) * 62}%` }} />
							<span className="whitespace-nowrap font-semibold tabular-nums">{shown}</span>
						</span>
					</div>
				))}
			</div>
		</div>
	);
}

// The five-point stencil as a small picture: the weight of each cell in the new value.
export function Stencil() {
	const cell = 'flex h-9 w-9 items-center justify-center text-xs font-semibold ring-1';
	const edge = `${cell} bg-sky-500/10 text-sky-900 ring-sky-700/20 dark:bg-sky-300/10 dark:text-sky-100 dark:ring-sky-200/20`;
	const centre = `${cell} bg-emerald-500/20 text-emerald-950 ring-emerald-700/30 dark:bg-emerald-300/20 dark:text-emerald-50 dark:ring-emerald-200/30`;
	return (
		<div role="img" aria-label="The stencil: four eighths of the cell itself plus one eighth of each of its four neighbours" className="grid w-fit shrink-0 grid-cols-3 gap-1">
			<span />
			<span className={edge}>⅛</span>
			<span />
			<span className={edge}>⅛</span>
			<span className={centre}>⁴⁄₈</span>
			<span className={edge}>⅛</span>
			<span />
			<span className={edge}>⅛</span>
			<span />
		</div>
	);
}
