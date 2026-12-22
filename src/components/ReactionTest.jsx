import { useEffect, useRef, useState } from 'react';
import { TIMES } from '../reactionData';
import DemoFrame from './demos/Frame';
import { MUTED } from './Section';

// The project's result as a chart, and under it the same kind of test to try.

// Start, wait a random 0.75 to 2 seconds for green, then click as fast as possible.
const STATES = {
	ready: ['Start', 'bg-sky-600 hover:bg-sky-700'],
	waiting: ['Wait', 'bg-red-600'],
	go: ['Click!', 'bg-emerald-600'],
};

// Each student's change from the morning to the afternoon, in ms: above zero is slower in the afternoon.
const CHANGES = TIMES.map(([morning, afternoon]) => afternoon - morning);
const N = CHANGES.length;
const MEAN = CHANGES.reduce((sum, ms) => sum + ms, 0) / N;
const SD = Math.sqrt(CHANGES.reduce((sum, ms) => sum + (ms - MEAN) ** 2, 0) / (N - 1));
const ERROR = SD / Math.sqrt(N); // the standard error of the mean

// The chart's drawing area, in its own units: an axis from -60 to +150 ms, with the dots stacked on it.
const [WIDTH, LEFT, RIGHT, TOP, AXIS, HEIGHT] = [320, 12, 308, 24, 104, 138];
const [FROM, TO, BIN] = [-60, 150, 10];
const x = (ms) => LEFT + ((ms - FROM) / (TO - FROM)) * (RIGHT - LEFT);

// A dot plot: the changes are sorted into bins 10 ms wide, and each bin's dots are stacked up from the axis.
const DOTS = (() => {
	const stacked = {};
	return [...CHANGES]
		.sort((a, b) => a - b)
		.map((ms, key) => {
			const bin = Math.floor(ms / BIN);
			stacked[bin] = (stacked[bin] ?? 0) + 1;
			return { key, cx: x(bin * BIN + BIN / 2), cy: AXIS - 7 - (stacked[bin] - 1) * 11 };
		});
})();

// Where the mean of the 30 would fall if the time of day made no difference: a t-distribution (29 degrees of freedom)
// around zero, one standard error wide. It shares the dots' axis and is drawn as tall as the chart.
const density = (ms) => (1 + (ms / ERROR) ** 2 / (N - 1)) ** (-N / 2);
const CURVE = Array.from({ length: 121 }, (_, i) => -45 + i * 0.75)
	.map((ms, i) => `${i ? 'L' : 'M'}${x(ms).toFixed(1)},${(AXIS - density(ms) * (AXIS - TOP)).toFixed(1)}`)
	.join('');

function Results() {
	const label = 'fill-neutral-600 text-[10px] dark:fill-neutral-400';
	return (
		<svg
			viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
			role="img"
			aria-label={`Dot plot of how much each of the ${N} students' reaction time changed from the morning to the afternoon, over the curve of where their mean would fall if the time of day made no difference. The mean change, ${MEAN.toFixed(1)} milliseconds slower, lies far out in the curve's tail.`}
			className="block w-full"
		>
			<path d={`${CURVE}L${x(45)},${AXIS}L${x(-45)},${AXIS}Z`} className="fill-sky-500/15 dark:fill-sky-300/15" />
			<path d={CURVE} fill="none" strokeWidth="1.5" className="stroke-sky-600/70 dark:stroke-sky-300/70" />
			<text x={x(0)} y={TOP - 8} textAnchor="middle" className={label}>
				no difference
			</text>

			<line x1={x(MEAN)} y1={TOP} x2={x(MEAN)} y2={AXIS} strokeWidth="1.5" className="stroke-orange-600 dark:stroke-orange-400" />
			<text x={x(MEAN) + 4} y={TOP + 2} className="fill-orange-700 text-[10px] font-semibold dark:fill-orange-300">
				mean: {MEAN.toFixed(1)} ms slower
			</text>

			{DOTS.map(({ key, cx, cy }) => (
				<circle key={key} cx={cx} cy={cy} r="4.5" className="fill-blue-700 dark:fill-blue-300" />
			))}

			{/* The axis: the afternoon time minus the morning time. */}
			<line x1={LEFT} y1={AXIS} x2={RIGHT} y2={AXIS} className="stroke-neutral-400 dark:stroke-neutral-500" />
			{[-50, 0, 50, 100, 150].map((ms) => (
				<g key={ms}>
					<line x1={x(ms)} y1={AXIS} x2={x(ms)} y2={AXIS + 4} className="stroke-neutral-400 dark:stroke-neutral-500" />
					<text x={x(ms)} y={AXIS + 15} textAnchor="middle" className={label}>
						{ms > 0 ? `+${ms}` : ms}
					</text>
				</g>
			))}
			<text x={x(0) - 6} y={AXIS + 30} textAnchor="end" className={label}>
				← faster
			</text>
			<text x={x(0) + 6} y={AXIS + 30} className={label}>
				slower in the afternoon (ms) →
			</text>
		</svg>
	);
}

export default function ReactionTest() {
	const [state, setState] = useState('ready');
	const [result, setResult] = useState(null);
	const timer = useRef(null);
	const shownAt = useRef(0);

	// Time from when green is on screen, not from when it was asked for.
	useEffect(() => {
		if (state === 'go') shownAt.current = performance.now();
	}, [state]);

	useEffect(() => () => clearTimeout(timer.current), []);

	const press = () => {
		if (state === 'ready') {
			setResult(null);
			setState('waiting');
			timer.current = setTimeout(() => setState('go'), 750 + Math.random() * 1250);
		} else if (state === 'waiting') {
			clearTimeout(timer.current);
			setState('ready');
			setResult('Too soon');
		} else {
			setResult(`${Math.round(performance.now() - shownAt.current)} ms`);
			setState('ready');
		}
	};

	const [label, colour] = STATES[state];

	return (
		<DemoFrame label="Reaction time · the result">
			<div className="px-3 pb-3 pt-4">
				<Results />
				<p className="mt-3 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
					Each dot is one student: the afternoon time minus the morning time. The curve is where their mean would fall if the time of day made no difference. It fell at {MEAN.toFixed(1)} ms.
				</p>
			</div>
			<div className="flex flex-wrap items-center gap-x-3 gap-y-2 border-t border-neutral-900/5 px-3 py-3 dark:border-white/10">
				<button
					type="button"
					onPointerDown={(e) => e.button === 0 && press()}
					onClick={(e) => e.detail === 0 && press()}
					className={`w-20 cursor-pointer touch-manipulation select-none py-1 text-sm font-semibold text-white transition-colors ${colour}`}
				>
					{label}
				</button>
				<span aria-live="polite" className={`text-sm ${result ? 'font-semibold tabular-nums' : MUTED}`}>
					{result ?? 'Try it: wait for green, then click.'}
				</span>
			</div>
		</DemoFrame>
	);
}
