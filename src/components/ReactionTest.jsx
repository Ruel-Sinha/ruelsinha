import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { IN_BROWSER } from '../browser';
import { TIMES } from '../reactionData';
import DemoFrame from './demos/Frame';
import { MUTED } from './Section';

// The reaction time project: the students' times as three dot plots, the same kind of test to try,
// and the t-test as a picture. A visitor's own times are kept in their browser and join the plots in orange.

const KEY = 'reaction-times';
const TRIES = 5; // how many of a visitor's times count, for each half of the day
const NONE = { morning: [], afternoon: [] };

// The visitor's times, shared by the test and the plots.
const listeners = new Set();
let saved = NONE;
if (IN_BROWSER) {
	try {
		const stored = JSON.parse(localStorage.getItem(KEY)) ?? {};
		const clean = (list) => (Array.isArray(list) ? list.filter((ms) => Number.isFinite(ms) && ms > 0).slice(0, TRIES) : []);
		saved = { morning: clean(stored.morning), afternoon: clean(stored.afternoon) };
	} catch {
		// Nothing saved, or the browser blocks storage.
	}
}
function keep(next) {
	saved = next;
	try {
		localStorage.setItem(KEY, JSON.stringify(next));
	} catch {
		// Storage is blocked: the times last for this visit only.
	}
	listeners.forEach((tell) => tell());
}
function subscribe(tell) {
	listeners.add(tell);
	return () => listeners.delete(tell);
}
const useSaved = () =>
	useSyncExternalStore(
		subscribe,
		() => saved,
		() => NONE,
	);

// Before noon counts as the morning.
const half = () => (new Date().getHours() < 12 ? 'morning' : 'afternoon');

// The visitor's tries that go on a plot: once all five are in, the fastest and the slowest are dropped.
const kept = (tries) => (tries.length < TRIES ? tries : [...tries].sort((a, b) => a - b).slice(1, -1));

const mean = (values) => values.reduce((sum, v) => sum + v, 0) / values.length;
const MORNING = TIMES.map(([morning]) => morning);
const AFTERNOON = TIMES.map(([, afternoon]) => afternoon);
// Each student's change from the morning to the afternoon: above zero is slower in the afternoon.
const CHANGES = TIMES.map(([morning, afternoon]) => afternoon - morning);
const N = CHANGES.length;
const MEAN = mean(CHANGES);
const SD = Math.sqrt(CHANGES.reduce((sum, ms) => sum + (ms - MEAN) ** 2, 0) / (N - 1));
const ERROR = SD / Math.sqrt(N); // the standard error of the mean

// The plots' drawing area, in its own units.
const [WIDTH, LEFT, RIGHT, BIN] = [320, 14, 306, 10];
const TEXT = 'fill-neutral-600 text-[10px] dark:fill-neutral-400';
const RULE = 'stroke-neutral-400 dark:stroke-neutral-500';

// A dot plot: the values are sorted into bins 10 ms wide, and each bin's dots are stacked up from the axis at height `axis`.
// `mine` are the visitor's own values, drawn in orange on top of their bins.
function DotPlot({ axis, title, values, from, to, ticks, signed, mine }) {
	const x = (ms) => LEFT + ((ms - from) / (to - from)) * (RIGHT - LEFT);
	const stacked = {};
	const dot = (ms) => {
		const bin = Math.floor(Math.min(to - 1, Math.max(from, ms)) / BIN);
		stacked[bin] = (stacked[bin] ?? 0) + 1;
		return { cx: x(bin * BIN + BIN / 2), cy: axis - 5 - (stacked[bin] - 1) * 7 };
	};
	const dots = [...values].sort((a, b) => a - b).map(dot);
	const own = [...mine].sort((a, b) => a - b).map(dot);
	const average = mean(values);
	const number = (ms) => (signed && ms > 0 ? `+${ms}` : `${ms}`);

	return (
		<g>
			<text x={LEFT} y={axis - 44} className={`${TEXT} font-semibold`}>
				{title}
			</text>
			<text x={RIGHT} y={axis - 44} textAnchor="end" className={TEXT}>
				mean {number(Number(average.toFixed(1)))} ms
			</text>
			<line x1={x(average)} y1={axis - 38} x2={x(average)} y2={axis} strokeWidth="1.5" className="stroke-emerald-600/70 dark:stroke-emerald-400/70" />
			{dots.map(({ cx, cy }, i) => (
				<circle key={i} cx={cx} cy={cy} r="3" className="fill-blue-700 dark:fill-blue-300" />
			))}
			{own.map(({ cx, cy }, i) => (
				<circle key={i} cx={cx} cy={cy} r="3.4" strokeWidth="1" className="fill-orange-500 stroke-white dark:stroke-neutral-900" />
			))}
			<line x1={LEFT} y1={axis} x2={RIGHT} y2={axis} className={RULE} />
			{ticks.map((ms) => (
				<g key={ms}>
					<line x1={x(ms)} y1={axis} x2={x(ms)} y2={axis + 3} className={RULE} />
					<text x={x(ms)} y={axis + 13} textAnchor="middle" className={TEXT}>
						{number(ms)}
					</text>
				</g>
			))}
		</g>
	);
}

// The students' morning times, afternoon times and the change between them, with the visitor's own times on top.
export function ReactionPlots() {
	const tries = useSaved();
	const mine = { morning: kept(tries.morning), afternoon: kept(tries.afternoon) };
	// A visitor with times from both halves of the day has a change of their own: between the means of the two.
	const change = mine.morning.length && mine.afternoon.length ? [mean(mine.afternoon) - mean(mine.morning)] : [];
	const times = { from: 200, to: 400, ticks: [200, 250, 300, 350, 400] };

	return (
		<DemoFrame
			caption={
				<>
					Each dot is one of the {N} students, in milliseconds.
					{mine.morning.length + mine.afternoon.length > 0 && (
						<span className="ml-2 inline-flex items-center gap-1.5 whitespace-nowrap">
							<span className="size-2 rounded-full bg-orange-500" />
							you
						</span>
					)}
				</>
			}
		>
			<svg viewBox={`0 0 ${WIDTH} 240`} role="img" aria-label={`Three dot plots of the ${N} students' reaction times: in the morning, in the afternoon, and the change between them, which is ${MEAN.toFixed(1)} milliseconds slower on average`} className="block w-full px-1 pt-2">
				<DotPlot axis={62} title="Morning" values={MORNING} mine={mine.morning} {...times} />
				<DotPlot axis={140} title="Afternoon" values={AFTERNOON} mine={mine.afternoon} {...times} />
				<DotPlot axis={218} title="Afternoon − morning" values={CHANGES} mine={change} from={-60} to={150} ticks={[-50, 0, 50, 100, 150]} signed />
			</svg>
		</DemoFrame>
	);
}

// Start, wait a random 0.75 to 2 seconds for green, then click as fast as possible.
const STATES = {
	ready: ['Start', 'bg-sky-600 hover:bg-sky-700'],
	waiting: ['Wait for green…', 'bg-red-600'],
	go: ['Click!', 'bg-emerald-600'],
};

// The test itself. Up to five tries count for each half of the day.
export function ReactionTest() {
	const tries = useSaved();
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
			setResult('Too soon.');
		} else {
			const ms = Math.round(performance.now() - shownAt.current);
			const now = half();
			const counted = saved[now].length < TRIES;
			if (counted) keep({ ...saved, [now]: [...saved[now], ms] });
			setResult(`${ms} ms. ${counted ? `Try ${saved[now].length} of ${TRIES} this ${now}.` : `Your ${TRIES} tries this ${now} are in.`}`);
			setState('ready');
		}
	};

	const clear = () => {
		keep(NONE);
		setResult(null);
	};

	const [label, colour] = STATES[state];
	const any = tries.morning.length + tries.afternoon.length > 0;

	return (
		<div className="mt-6 border-t border-neutral-900/10 pt-5 dark:border-white/10">
			<h4 className="font-semibold">Test your own reaction time</h4>
			<p className="mt-1 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
				Press Start, wait for green, then click. Your time joins the morning or afternoon plot in orange. Up to {TRIES} count for each, and of {TRIES} the fastest and the slowest are dropped.
			</p>
			<button
				type="button"
				onPointerDown={(e) => e.button === 0 && press()}
				onClick={(e) => e.detail === 0 && press()}
				className={`mt-3 h-16 w-full max-w-sm cursor-pointer touch-manipulation select-none text-lg font-semibold text-white transition-colors ${colour}`}
			>
				{label}
			</button>
			<p className="mt-2 flex min-h-5 flex-wrap items-center gap-x-3 text-sm">
				<span aria-live="polite" className="font-semibold tabular-nums">
					{result}
				</span>
				{any && state === 'ready' && (
					<button type="button" onClick={clear} className={`cursor-pointer underline underline-offset-2 ${MUTED}`}>
						Clear my times
					</button>
				)}
			</p>
		</div>
	);
}

// The paired t-test as a picture: where the mean of the 30 changes would fall if the time of day made no difference
// (a t-distribution with 29 degrees of freedom around zero, one standard error wide), and where it fell.
export function TTest() {
	const [TOP, AXIS] = [24, 104];
	const x = (ms) => LEFT + ((ms + 60) / 210) * (RIGHT - LEFT);
	const density = (ms) => (1 + (ms / ERROR) ** 2 / (N - 1)) ** (-N / 2);
	const curve = Array.from({ length: 121 }, (_, i) => -45 + i * 0.75)
		.map((ms, i) => `${i ? 'L' : 'M'}${x(ms).toFixed(1)},${(AXIS - density(ms) * (AXIS - TOP)).toFixed(1)}`)
		.join('');

	return (
		<>
			<p>
				A one-sided paired t-test. If the time of day made no difference, the mean of the {N} changes would fall under this curve. It fell at {MEAN.toFixed(1)} ms: t = {(MEAN / ERROR).toFixed(2)}, p = 0.00062.
			</p>
			<svg viewBox={`0 0 ${WIDTH} 124`} role="img" aria-label={`The curve of where the mean change would fall if the time of day made no difference, centred on zero. The mean that was measured, ${MEAN.toFixed(1)} milliseconds, lies far out in its tail.`} className="block w-full max-w-md">
				<path d={`${curve}L${x(45)},${AXIS}L${x(-45)},${AXIS}Z`} className="fill-sky-500/15 dark:fill-sky-300/15" />
				<path d={curve} fill="none" strokeWidth="1.5" className="stroke-sky-600/70 dark:stroke-sky-300/70" />
				<text x={x(0)} y={TOP - 8} textAnchor="middle" className={TEXT}>
					no difference
				</text>
				<line x1={x(MEAN)} y1={TOP} x2={x(MEAN)} y2={AXIS} strokeWidth="1.5" className="stroke-emerald-600 dark:stroke-emerald-400" />
				<text x={x(MEAN) + 4} y={TOP + 2} className="fill-emerald-700 text-[10px] font-semibold dark:fill-emerald-300">
					measured: +{MEAN.toFixed(1)} ms
				</text>
				<line x1={LEFT} y1={AXIS} x2={RIGHT} y2={AXIS} className={RULE} />
				{[-50, 0, 50, 100, 150].map((ms) => (
					<g key={ms}>
						<line x1={x(ms)} y1={AXIS} x2={x(ms)} y2={AXIS + 3} className={RULE} />
						<text x={x(ms)} y={AXIS + 13} textAnchor="middle" className={TEXT}>
							{ms > 0 ? `+${ms}` : ms}
						</text>
					</g>
				))}
			</svg>
		</>
	);
}
