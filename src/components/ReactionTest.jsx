import { useEffect, useRef, useState } from 'react';
import { TIMES } from '../reactionData';
import DemoFrame from './demos/Frame';
import { MUTED } from './Section';

// The project's result as a chart, and under it the same kind of test for the reader to try.

// Start, wait a random 0.75 to 2 seconds for green, then click as fast as possible.
const STATES = {
	ready: ['Start', 'bg-sky-600 hover:bg-sky-700'],
	waiting: ['Wait', 'bg-red-600'],
	go: ['Click!', 'bg-emerald-600'],
};

// Each student's change from the morning to the afternoon, in ms: above zero is slower in the afternoon.
const CHANGES = TIMES.map(([morning, afternoon]) => afternoon - morning);
const MEAN = CHANGES.reduce((sum, ms) => sum + ms, 0) / CHANGES.length;
const SLOWER = CHANGES.filter((ms) => ms > 0).length;

// The chart's drawing area, in its own units: an axis from -60 to +150 ms, with the dots stacked on it.
const [WIDTH, LEFT, RIGHT, AXIS, HEIGHT] = [320, 12, 308, 96, 130];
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
			return { key, slower: ms > 0, cx: x(bin * BIN + BIN / 2), cy: AXIS - 7 - (stacked[bin] - 1) * 11 };
		});
})();

// The chart builds up once, the first time most of it is on screen: the students' dots from left to right, then the mean.
// (At once for people who ask for less motion. Readers without JavaScript get the finished chart: see index.css.)
function Results() {
	const ref = useRef(null);
	const [shown, setShown] = useState(false);
	const [still, setStill] = useState(false);

	useEffect(() => {
		if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
			setStill(true);
			setShown(true);
			return undefined;
		}
		const seen = new IntersectionObserver(
			([entry]) => {
				if (!entry.isIntersecting) return;
				setShown(true);
				seen.disconnect();
			},
			{ threshold: 0.6 },
		);
		seen.observe(ref.current);
		return () => seen.disconnect();
	}, []);

	// Fades a part in, `after` seconds from the start.
	const appear = (after) => ({ opacity: shown ? 1 : 0, transition: still ? 'none' : `opacity 0.35s ease-out ${after}s` });
	const label = 'fill-neutral-600 text-[10px] dark:fill-neutral-400';
	return (
		<svg
			ref={ref}
			viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
			role="img"
			aria-label={`Dot plot of how much each of the ${CHANGES.length} students' reaction time changed from the morning to the afternoon. ${SLOWER} were slower in the afternoon. The mean change is ${MEAN.toFixed(1)} milliseconds slower.`}
			className="block w-full"
		>
			{/* No change, and the mean change. */}
			<line x1={x(0)} y1={22} x2={x(0)} y2={AXIS} strokeDasharray="3 3" className="stroke-neutral-400 dark:stroke-neutral-500" />
			<text x={x(0) - 4} y={18} textAnchor="end" className={label}>
				no change
			</text>
			<g style={appear(0.5 + DOTS.length * 0.05)}>
				<line x1={x(MEAN)} y1={22} x2={x(MEAN)} y2={AXIS} strokeWidth="1.5" className="stroke-emerald-600 dark:stroke-emerald-300" />
				<text x={x(MEAN) + 4} y={18} className="fill-emerald-700 text-[10px] font-semibold dark:fill-emerald-300">
					mean: {MEAN.toFixed(1)} ms slower
				</text>
			</g>

			{DOTS.map(({ key, slower, cx, cy }) => (
				<circle key={key} cx={cx} cy={cy} r="4.5" style={appear(0.3 + key * 0.05)} className={slower ? 'fill-sky-600 dark:fill-sky-300' : 'fill-neutral-400 dark:fill-neutral-500'} />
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
					Each dot is one student: the afternoon time minus the morning time. {SLOWER} of the {CHANGES.length} were slower in the afternoon.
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
