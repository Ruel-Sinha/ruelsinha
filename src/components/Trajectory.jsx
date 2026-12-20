import { useEffect, useId, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { TRACKED } from '../trajectoryData';
import { useTurn } from './demos/shared';

// The trajectory paper's model, with the constants from its fit to the tracked ball (metres and seconds).
// Drag k_D and Magnus lift k_L act on a ball of mass m; α, β, C_x and C_y come from the launch.
const kD = 0.00707718;
const kL = 0.00125148;
const m = 0.0027;
const g = 9.81;
const [alpha, beta, Cx, Cy] = [13.22732, 5.71286, 5.27268, 1.23873];

const p = kD / m;
const q = kL / m;
const s = p * p + q * q;
const real = (t) => {
	const e = Math.exp(-p * t) / s;
	return [
		e * ((q * alpha - p * beta) * Math.sin(q * t) - (p * alpha + q * beta) * Math.cos(q * t)) - (g * q * t) / s + Cx,
		e * ((p * alpha + q * beta) * Math.sin(q * t) + (q * alpha - p * beta) * Math.cos(q * t)) - (g * p * t) / s + Cy,
	];
};

// The paper's drag-free model of the same launch: a parabola (shown in the legend as written there).
const parabola = (x) => -0.03888872258 * x * x + 0.1721152838 * x - 0.0008807043;

// The plot covers the tracked distance. END is when the modelled ball gets there.
const X_MAX = 2.8;
const [Y_MIN, Y_MAX] = [-0.2, 0.22];
let END = 1;
for (let lo = 0, i = 0; i < 40; i++) {
	if (real((lo + END) / 2)[0] < X_MAX) lo = (lo + END) / 2;
	else END = (lo + END) / 2;
}

const [W, H, PAD] = [300, 150, 8];
const sx = (x) => PAD + (x / X_MAX) * (W - 2 * PAD);
const sy = (y) => PAD + ((Y_MAX - y) / (Y_MAX - Y_MIN)) * (H - 2 * PAD);
const path = (points) => points.map(([x, y], i) => `${i ? 'L' : 'M'}${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join('');
const steps = Array.from({ length: 81 }, (_, i) => i / 80);
const REAL_PATH = path(steps.map((f) => real(f * END)));
const PARABOLA_PATH = path(steps.map((f) => [f * X_MAX, parabola(f * X_MAX)]));

// Where each ball is on screen at time f * END. Without drag the paper has x = 11.23072174t,
// so that ball reaches the end of the plot sooner and leaves it (null).
const realAt = (f) => [sx(real(f * END)[0]), sy(real(f * END)[1])];
const parabolaAt = (f) => {
	const x = 11.23072174 * f * END;
	return x <= X_MAX ? [sx(x), sy(parabola(x) + 0.01)] : null;
};

// Force arrows: all the same short length, starting at the ball's edge.
const [ARROW, HEAD, BALL] = [14, 3.5, 4.5];
const DOWN = [0, 1];

// The tracked ball's points inside the plot.
const POINTS = TRACKED.filter(([x]) => x <= X_MAX);

// The plot tells the paper's story a stage at a time while it is its turn to move (see demos/shared.js):
// first the plain parabola, then the tracked ball's points, then the model with drag and spin, which runs through them.
// Each stage lasts [seconds]; its name in the key under the plot lights up as it starts.
const STAGES = [
	{ seconds: 2.4, name: 'plain parabola', line: 'border-dashed border-neutral-400 dark:border-neutral-500' },
	{ seconds: 3, name: 'the tracked ball', dot: true },
	{ seconds: 8, name: 'with drag and spin', line: 'border-sky-600 dark:border-sky-400' },
];
const LOOP = STAGES.reduce((sum, stage) => sum + stage.seconds, 0);
const [DRAW, FLIGHT, GAP] = [1.3, 1.5, 0.6]; // seconds to draw a line in, for the ball to fly the path, and between flights

// When it is not the plot's turn, and for people who ask for less motion, everything is shown and nothing moves.
export default function TrajectoryPlot() {
	const ref = useRef(null);
	const clip = useId();
	const turn = useTurn(ref);
	const reduceMotion = useReducedMotion();
	const [time, setTime] = useState(null); // seconds into the story, or null when it is not playing

	useEffect(() => {
		if (!turn || reduceMotion) return undefined;
		let frame = 0;
		const start = performance.now();
		const tick = (ms) => {
			setTime((Math.max(0, ms - start) / 1000) % LOOP); // a frame's time can be a moment before `start`
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => {
			cancelAnimationFrame(frame);
			setTime(null);
		};
	}, [turn, reduceMotion]);

	// Which stage the story is in, and how long it has been there.
	const playing = time !== null;
	let stage = STAGES.length - 1;
	let into = Infinity;
	if (playing) {
		into = time;
		stage = 0;
		while (into >= STAGES[stage].seconds) into -= STAGES[stage++].seconds;
	}
	const drawn = (at) => (stage > at ? 1 : stage < at ? 0 : Math.min(1, into / DRAW)); // how much of stage `at`'s line is drawn
	const points = stage > 1 ? POINTS.length : stage < 1 ? 0 : Math.ceil(Math.min(1, into / (STAGES[1].seconds * 0.6)) * POINTS.length);

	// The ball flies the modelled path once the line is drawn. The direction of travel on screen comes from a point slightly further along.
	const flying = playing && stage === 2 && into > DRAW ? ((into - DRAW) % (FLIGHT + GAP)) / FLIGHT : null;
	const f = flying !== null && flying <= 1 ? flying : null;
	const ball = f !== null && realAt(f);
	const next = f !== null && realAt(Math.min(1, f + 0.01));
	const prev = f !== null && realAt(f - 0.01);
	const d = ball && Math.hypot(next[0] - prev[0], next[1] - prev[1]);
	const along = ball && [(next[0] - prev[0]) / d, (next[1] - prev[1]) / d];

	return (
		<figure ref={ref}>
			<svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" role="img" aria-label="The ball's path with drag and spin, beside the drag-free parabola">
				<defs>
					{[0, 2].map((at) => (
						<clipPath key={at} id={`${clip}-${at}`}>
							<rect x="0" y="-20" width={W * drawn(at)} height={H + 40} />
						</clipPath>
					))}
				</defs>
				<line x1={sx(0)} x2={sx(X_MAX)} y1={sy(0)} y2={sy(0)} className="stroke-neutral-500/30" strokeDasharray="2 4" />
				<path d={PARABOLA_PATH} clipPath={`url(#${clip}-0)`} fill="none" strokeWidth="1.5" strokeDasharray="5 4" className="stroke-neutral-400 dark:stroke-neutral-500" />
				<path d={REAL_PATH} clipPath={`url(#${clip}-2)`} fill="none" strokeWidth="2" className="stroke-sky-600 dark:stroke-sky-400" />
				{POINTS.slice(0, points).map(([x, y]) => (
					<circle key={x} cx={sx(x)} cy={sy(y)} r="1.4" className="fill-rose-600 dark:fill-rose-400" />
				))}

				{ball && (
					<>
						<circle cx={ball[0]} cy={ball[1]} r={BALL} className="fill-sky-500 dark:fill-sky-600" />
						<g fill="none" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="stroke-neutral-500/70 dark:stroke-neutral-300/50">
							<Arrow at={ball} dir={DOWN} />
							<Arrow at={ball} dir={[-along[0], -along[1]]} />
							<Arrow at={ball} dir={[-along[1], along[0]]} />
							{parabolaAt(f) && <Arrow at={parabolaAt(f)} dir={DOWN} />}
						</g>
					</>
				)}
			</svg>

			{/* The key, in the order of the story. */}
			<figcaption className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-700 dark:text-neutral-300">
				{STAGES.map(({ name, line, dot }, at) => (
					<span key={name} className={`inline-flex items-center gap-2 transition-opacity duration-300 ${stage >= at ? '' : 'opacity-35'} ${playing && stage === at ? 'font-semibold text-neutral-900 dark:text-white' : ''}`}>
						{dot ? <span className="size-1.5 rounded-full bg-rose-600 dark:bg-rose-400" /> : <span className={`w-5 border-t-2 ${line}`} />}
						{at + 1}. {name}
					</span>
				))}
			</figcaption>
		</figure>
	);
}

// A short arrow from the edge of a ball at `at`, pointing along the unit vector `dir`.
function Arrow({ at: [x, y], dir: [ux, uy] }) {
	const [x0, y0] = [x + ux * BALL, y + uy * BALL];
	const [x1, y1] = [x0 + ux * ARROW, y0 + uy * ARROW];
	const [bx, by] = [x1 - ux * HEAD, y1 - uy * HEAD];
	const [wx, wy] = [-uy * HEAD * 0.8, ux * HEAD * 0.8];
	return <path d={`M${x0},${y0}L${x1},${y1}M${bx + wx},${by + wy}L${x1},${y1}L${bx - wx},${by - wy}`} />;
}

// Both models' solutions in small print, as in the paper.
export function Solutions() {
	return (
		<div className="space-y-3 text-[10px] leading-snug text-neutral-600 sm:text-[11px] dark:text-neutral-400">
			<Legend line="border-solid border-sky-600 dark:border-sky-400" label="With drag and spin">
				<RealSolution />
			</Legend>
			<Legend line="border-dashed border-neutral-400 dark:border-neutral-500" label="Without drag or spin">
				<math display="block">
					<mi>y</mi>
					<mrow>
						<mo>(</mo>
						<mi>x</mi>
						<mo>)</mo>
					</mrow>
					<mo>=</mo>
					<mo>−</mo>
					<mn>0.0389</mn>
					<msup>
						<mi>x</mi>
						<mn>2</mn>
					</msup>
					<mo>+</mo>
					<mn>0.172</mn>
					<mi>x</mi>
					<mo>−</mo>
					<mn>0.000881</mn>
				</math>
			</Legend>
		</div>
	);
}

// A line sample and label, with the equations below, small enough to fit the width.
function Legend({ line, label, children }) {
	return (
		<div className="space-y-1.5">
			<p className="flex items-center gap-3 font-semibold text-neutral-800 dark:text-neutral-200">
				<span className={`w-6 shrink-0 border-t-2 ${line}`} />
				{label}
			</p>
			<div className="flex flex-col items-start gap-1.5 overflow-x-auto overflow-y-hidden text-[clamp(7px,calc((100vw-2rem)/40),10px)]">{children}</div>
		</div>
	);
}

// The paper's final x(t) and y(t), written with its shorter constants p = k_D/m and q = k_L/m.
function RealSolution() {
	// (qt), in its own row so the brackets stay small.
	const qt = (
		<mrow>
			<mo>(</mo>
			<mi>q</mi>
			<mi>t</mi>
			<mo>)</mo>
		</mrow>
	);
	// A term such as qα sin(qt).
	const term = (a, b, fn) => (
		<>
			<mi>{a}</mi>
			<mi>{b}</mi>
			<mi>{fn}</mi>
			<mo>{'⁡'}</mo>
			{qt}
		</>
	);
	const equation = (v, terms, k) => (
		<math display="block">
			<mi>{v}</mi>
			<mrow>
				<mo>(</mo>
				<mi>t</mi>
				<mo>)</mo>
			</mrow>
			<mo>=</mo>
			<mfrac>
				<msup>
					<mi>e</mi>
					<mrow>
						<mo>−</mo>
						<mi>p</mi>
						<mi>t</mi>
					</mrow>
				</msup>
				<mrow>
					<msup>
						<mi>q</mi>
						<mn>2</mn>
					</msup>
					<mo>+</mo>
					<msup>
						<mi>p</mi>
						<mn>2</mn>
					</msup>
				</mrow>
			</mfrac>
			<mrow>
				<mo>(</mo>
				{terms}
				<mo>−</mo>
				<mi>g</mi>
				<mi>{k}</mi>
				<mi>t</mi>
				<msup>
					<mi>e</mi>
					<mrow>
						<mi>p</mi>
						<mi>t</mi>
					</mrow>
				</msup>
				<mo>)</mo>
			</mrow>
			<mo>+</mo>
			<msub>
				<mi>C</mi>
				<mi>{v}</mi>
			</msub>
		</math>
	);

	return (
		<>
			{equation(
				'x',
				<>
					{term('q', 'α', 'sin')}
					<mo>−</mo>
					{term('p', 'α', 'cos')}
					<mo>−</mo>
					{term('q', 'β', 'cos')}
					<mo>−</mo>
					{term('p', 'β', 'sin')}
				</>,
				'q',
			)}
			{equation(
				'y',
				<>
					{term('q', 'β', 'sin')}
					<mo>−</mo>
					{term('p', 'β', 'cos')}
					<mo>+</mo>
					{term('q', 'α', 'cos')}
					<mo>+</mo>
					{term('p', 'α', 'sin')}
				</>,
				'p',
			)}
		</>
	);
}
