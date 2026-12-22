import { useEffect, useRef, useState } from 'react';
import { useReducedMotion } from 'framer-motion';
import { TRACKED } from '../trajectoryData';
import DemoFrame from './demos/Frame';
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

// The paper's drag-free model of the same launch: a parabola.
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
	return x <= X_MAX ? [sx(x), sy(parabola(x))] : null;
};

// Force arrows: all the same short length, starting at the ball's edge.
const [ARROW, HEAD, BALL] = [14, 3.5, 8];
const DOWN = [0, 1];

// The tracked ball's points inside the plot.
const POINTS = TRACKED.filter(([x]) => x <= X_MAX);

const [FLIGHT, GAP] = [2.1, 0.7]; // seconds for one flight, and the wait before the next
const SPIN = 2; // turns per flight. Topspin: clockwise when going left to right. The real rate isn't measured yet.
const STILL = 0.55; // where the balls sit when nothing is moving

// The orange ball's surface: specks at fixed places, so the spin can be seen, and three dots near its edge.
// [x, y, radius, light or dark], with x and y as fractions of the ball's radius.
const SPECKS = [
	[-0.35, -0.5, 0.13, 1],
	[0.3, -0.25, 0.1, 0],
	[-0.6, 0.1, 0.1, 0],
	[0.1, 0.2, 0.14, 1],
	[0.5, 0.45, 0.1, 1],
	[-0.25, 0.6, 0.11, 0],
	[0.62, -0.5, 0.09, 0],
	[-0.05, -0.15, 0.08, 0],
];
const DOTS = [0, 120, 240].map((degrees) => [0.72 * Math.cos((degrees * Math.PI) / 180), 0.72 * Math.sin((degrees * Math.PI) / 180)]);

const KEY = [
	['with drag and spin', <span key="line" className="w-5 border-t-2 border-sky-600 dark:border-sky-400" />, <span key="ball" className="size-2.5 rounded-full bg-orange-500" />],
	['without', <span key="line" className="w-5 border-t-2 border-dashed border-neutral-400 dark:border-neutral-500" />, <span key="ball" className="size-2.5 rounded-full bg-neutral-400 dark:bg-neutral-500" />],
	['tracked ball', <span key="dot" className="size-1.5 rounded-full bg-rose-600 dark:bg-rose-400" />],
];

// Both models over the tracked points. Two balls leave together: one spinning along the real path, one on the parabola.
export default function Trajectory() {
	const ref = useRef(null);
	const turn = useTurn(ref);
	const reduceMotion = useReducedMotion();
	const [time, setTime] = useState(null); // seconds since it started moving, or null while still

	useEffect(() => {
		if (!turn || reduceMotion) return undefined;
		let frame = 0;
		const start = performance.now();
		const tick = (ms) => {
			setTime(Math.max(0, ms - start) / 1000);
			frame = requestAnimationFrame(tick);
		};
		frame = requestAnimationFrame(tick);
		return () => {
			cancelAnimationFrame(frame);
			setTime(null);
		};
	}, [turn, reduceMotion]);

	// The balls wait at the end of a flight before the next one starts.
	const f = time === null ? STILL : Math.min(1, (time % (FLIGHT + GAP)) / FLIGHT);

	// The direction of travel on screen, from a point slightly further along.
	const ball = realAt(f);
	const next = realAt(Math.min(1, f + 0.01));
	const prev = realAt(f - 0.01);
	const d = Math.hypot(next[0] - prev[0], next[1] - prev[1]);
	const along = [(next[0] - prev[0]) / d, (next[1] - prev[1]) / d];
	const plain = parabolaAt(f);

	return (
		<DemoFrame
			caption="Both balls leave together. The one with drag and spin follows the tracked points."
		>
			<figure ref={ref} className="px-4 py-5">
				<svg viewBox={`0 0 ${W} ${H}`} className="w-full overflow-visible" role="img" aria-label="The ball's path with drag and spin, through the tracked points, beside the drag-free parabola">
					<line x1={sx(0)} x2={sx(X_MAX)} y1={sy(0)} y2={sy(0)} className="stroke-neutral-500/30" strokeDasharray="2 4" />
					<path d={PARABOLA_PATH} fill="none" strokeWidth="1.5" strokeDasharray="5 4" className="stroke-neutral-400 dark:stroke-neutral-500" />
					<path d={REAL_PATH} fill="none" strokeWidth="2" className="stroke-sky-600 dark:stroke-sky-400" />
					{POINTS.map(([x, y]) => (
						<circle key={x} cx={sx(x)} cy={sy(y)} r="1.4" className="fill-rose-600 dark:fill-rose-400" />
					))}

					{plain && <circle cx={plain[0]} cy={plain[1]} r={BALL} className="fill-neutral-400 dark:fill-neutral-500" />}
					<g transform={`translate(${ball[0]} ${ball[1]}) rotate(${360 * SPIN * f})`}>
						<circle r={BALL} className="fill-orange-500" />
						{SPECKS.map(([x, y, r, light]) => (
							<circle key={`${x},${y}`} cx={x * BALL} cy={y * BALL} r={r * BALL} className={light ? 'fill-orange-200/80' : 'fill-orange-800/60'} />
						))}
						{DOTS.map(([x, y]) => (
							<circle key={`${x},${y}`} cx={x * BALL} cy={y * BALL} r={BALL * 0.16} className="fill-orange-950" />
						))}
					</g>
					<g fill="none" strokeWidth="1" strokeLinecap="round" strokeLinejoin="round" className="stroke-neutral-500/70 dark:stroke-neutral-300/50">
						<Arrow at={ball} dir={DOWN} />
						<Arrow at={ball} dir={[-along[0], -along[1]]} />
						<Arrow at={ball} dir={[-along[1], along[0]]} />
						{plain && <Arrow at={plain} dir={DOWN} />}
					</g>
				</svg>

				<figcaption className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-neutral-700 dark:text-neutral-300">
					{KEY.map(([name, ...marks]) => (
						<span key={name} className="inline-flex items-center gap-1.5">
							{marks}
							{name}
						</span>
					))}
				</figcaption>
			</figure>
		</DemoFrame>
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

// The equations of motion, and the second-order ODE they reduce to, in MathML.
export function Equations() {
	const frac = (top, bottom) => (
		<mfrac>
			<mrow>{top}</mrow>
			<mrow>{bottom}</mrow>
		</mfrac>
	);
	const k = (s) => (
		<msub>
			<mi>k</mi>
			<mi>{s}</mi>
		</msub>
	);
	const squared = (x) => (
		<msup>
			{x}
			<mn>2</mn>
		</msup>
	);
	const first = (v) => frac(<><mi>d</mi><mi>{v}</mi></>, <><mi>d</mi><mi>t</mi></>);
	const second = (v) => frac(<>{squared(<mi>d</mi>)}<mi>{v}</mi></>, <><mi>d</mi>{squared(<mi>t</mi>)}</>);
	const box = 'space-y-3 overflow-x-auto bg-white/60 px-4 py-3 text-base text-neutral-800 ring-1 ring-neutral-900/5 dark:bg-white/5 dark:text-neutral-200 dark:ring-white/10';

	return (
		<>
			<p>Gravity, drag and the spin force on the ball give its equations of motion:</p>
			<div className={box}>
				<math display="block">
					<mi>m</mi>
					{second('x')}
					<mo>=</mo>
					<mo>−</mo>
					{k('D')}
					{first('x')}
					<mo>+</mo>
					{k('L')}
					{first('y')}
				</math>
				<math display="block">
					<mi>m</mi>
					{second('y')}
					<mo>=</mo>
					<mo>−</mo>
					{k('L')}
					{first('x')}
					<mo>−</mo>
					{k('D')}
					{first('y')}
					<mo>−</mo>
					<mi>m</mi>
					<mi>g</mi>
				</math>
			</div>
			<p>
				With <math><mi>u</mi><mo>=</mo>{first('x')}</math>, they reduce to one second-order ODE:
			</p>
			<div className={box}>
				<math display="block">
					{frac(squared(<mi>m</mi>), k('L'))}
					{second('u')}
					<mo>+</mo>
					{frac(<><mn>2</mn><mi>m</mi>{k('D')}</>, k('L'))}
					{first('u')}
					<mo>+</mo>
					<mrow>
						<mo>(</mo>
						{k('L')}
						<mo>+</mo>
						{frac(squared(k('D')), k('L'))}
						<mo>)</mo>
					</mrow>
					<mi>u</mi>
					<mo>+</mo>
					<mi>m</mi>
					<mi>g</mi>
					<mo>=</mo>
					<mn>0</mn>
				</math>
			</div>
		</>
	);
}
