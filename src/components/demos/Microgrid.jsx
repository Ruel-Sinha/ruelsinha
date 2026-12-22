import { useRef } from 'react';
import { BATTERY_MAX, createController } from '../../microgrid';
import DemoFrame from './Frame';
import { FONT, palette, useDemo } from './shared';

// One day of the battery logic, hour by hour: the demand so far, the forecast for the next hour (dashed),
// and the battery charging to the target the forecast sets. From 20:00 the target is also multiplied by the
// chance the battery is still needed. The rule is src/microgrid.js. The loads and the battery's use are sample values.

const HOUR = 1.1; // seconds per hour of the day
const REST = 2.5; // seconds to hold the finished day
const EVENING = 20; // the hour the chance comes in
const SOLAR = 200; // units of solar an hour, as in the competition
const BUILDINGS = [
	{ isLectureHall: true, size: 1 },
	{ isLectureHall: true, size: 0.85 },
	{ isLectureHall: false, size: 1.1 },
	{ isLectureHall: false, size: 0.9 },
	{ isLectureHall: false, size: 0.75 },
	{ isLectureHall: false, size: 1 },
];
const Y_MAX = 420;

const clock = (hour) => `${String(hour).padStart(2, '0')}:00`;
const ease = (x) => 1 - (1 - Math.min(1, Math.max(0, x))) ** 3;

// Random numbers from a seed, so the same day can be played again under other conditions.
function random(seed) {
	let a = seed;
	return () => {
		a = (a + 0x6d2b79f5) | 0;
		let t = Math.imul(a ^ (a >>> 15), 1 | a);
		t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

// A sample day: demand climbs until late morning and falls away again, with a little noise.
const shape = (hour) => (hour <= 11 ? 15 + (50 * hour) / 11 : shape(23 - hour));
function sampleDay(seed) {
	const next = random(seed);
	return Array.from({ length: 24 }, (_, hour) => ({
		buildings: BUILDINGS.map(({ isLectureHall, size }) => ({ isLectureHall, load: Math.max(5, Math.round(shape(hour) * size + (next() - 0.5) * 10)) })),
		gridIsDear: next() < 8 / 15,
	}));
}

// Plays the day through: each hour the loads arrive, the battery covers what it is asked to, then the rule sets the charge.
function play(seed) {
	const { state, chargeBattery } = createController();
	return sampleDay(seed).map(({ buildings, gridIsDear }) => {
		const lecture = buildings.filter((b) => b.isLectureHall).reduce((sum, b) => sum + b.load, 0);
		const other = buildings.reduce((sum, b) => sum + b.load, 0) - lecture;

		// Sample use of the battery: when the grid is dear, it carries the lecture halls and whatever solar leaves over.
		const before = state.battery;
		state.battery -= gridIsDear ? Math.min(state.battery, lecture + Math.max(0, other - SOLAR)) : 0;

		const decision = chargeBattery(false, 0, buildings);
		const hour = { hour: state.hour, lecture, other, before, afterUse: state.battery, ...decision };
		state.battery += decision.charge;
		hour.after = state.battery;
		state.hour++;
		return hour;
	});
}

export default function Microgrid() {
	const canvasRef = useRef(null);
	const day = useRef(null);
	const time = useRef({ at: 0, last: null }); // `at` is the time of day in hours, with its fraction

	const { paused, toggle } = useDemo(canvasRef, (ctx, width, height, t) => {
		const p = palette();
		const now = time.current;
		day.current ??= { seed: 20261108, hours: play(20261108) };
		if (now.last !== null && t > now.last) now.at += (t - now.last) / HOUR;
		now.last = t;
		if (now.at > 24 + REST / HOUR) {
			day.current = { seed: day.current.seed + 1, hours: play(day.current.seed + 1) };
			now.at = 0;
		}
		const { hours } = day.current;
		const index = Math.min(23, Math.floor(now.at));
		const part = now.at >= 24 ? 1 : now.at % 1; // how far through the current hour
		const current = hours[index];

		ctx.clearRect(0, 0, width, height);
		ctx.font = `500 11px ${FONT}`;
		ctx.textBaseline = 'alphabetic';

		// The day's chart on the left, the battery on the right.
		const batteryWidth = Math.max(58, width * 0.17);
		const chart = { left: 30, right: width - batteryWidth - 14, top: 26, bottom: height - 24 };
		const slot = (chart.right - chart.left) / 24;
		const y = (value) => chart.bottom - (value / Y_MAX) * (chart.bottom - chart.top);

		// The evening, where the chance is applied.
		ctx.fillStyle = p.amberSoft;
		ctx.globalAlpha = 0.45;
		ctx.fillRect(chart.left + EVENING * slot, chart.top, (24 - EVENING) * slot, chart.bottom - chart.top);
		ctx.globalAlpha = 1;

		ctx.strokeStyle = p.line;
		ctx.fillStyle = p.muted;
		ctx.lineWidth = 1;
		for (const value of [0, 200, 400]) {
			ctx.beginPath();
			ctx.moveTo(chart.left, y(value));
			ctx.lineTo(chart.right, y(value));
			ctx.stroke();
			ctx.textAlign = 'right';
			ctx.fillText(value, chart.left - 6, y(value) + 4);
		}
		ctx.textAlign = 'center';
		for (const tick of [0, 6, 12, 18]) ctx.fillText(clock(tick), chart.left + (tick + 0.5) * slot, chart.bottom + 15);
		ctx.textAlign = 'left';
		ctx.fillText('demand an hour', chart.left, chart.top - 12);
		ctx.textAlign = 'right';
		ctx.fillStyle = p.amber;
		ctx.fillText('× chance', chart.right, chart.top - 12);

		// One bar an hour: lecture halls below, other buildings above. The current hour's bar grows in.
		const bar = Math.max(3, slot * 0.62);
		for (const h of hours.slice(0, index + 1)) {
			const grow = h === current ? ease(part / 0.3) : 1;
			const x = chart.left + (h.hour + 0.5) * slot - bar / 2;
			const lectureTop = y(h.lecture * grow);
			const top = y((h.lecture + h.other) * grow);
			ctx.fillStyle = p.sky;
			ctx.fillRect(x, lectureTop, bar, chart.bottom - lectureTop);
			ctx.fillStyle = p.green;
			ctx.fillRect(x, top, bar, lectureTop - top);
		}

		// The forecast for each next hour: a dashed outline first, then a tick left on the real bar to compare.
		ctx.strokeStyle = p.amber;
		ctx.lineWidth = 1.5;
		for (const h of hours.slice(0, index + 1)) {
			if (h.needLecture === undefined || h.hour === 23) continue;
			const x = chart.left + (h.hour + 1.5) * slot;
			const top = y(h.needLecture + h.needNonLecture);
			if (h === current) {
				const show = ease((part - 0.3) / 0.25);
				if (!show) continue;
				ctx.globalAlpha = show;
				ctx.setLineDash([4, 3]);
				ctx.strokeRect(x - bar / 2, top, bar, chart.bottom - top);
				ctx.setLineDash([]);
				ctx.globalAlpha = 1;
			} else {
				ctx.beginPath();
				ctx.moveTo(x - bar / 2 - 2, top);
				ctx.lineTo(x + bar / 2 + 2, top);
				ctx.stroke();
			}
		}

		// The battery: drawn down as the hour starts, then charged towards the target.
		const battery = { left: width - batteryWidth, top: chart.top + 8, bottom: chart.bottom };
		const level = (value) => battery.bottom - (value / BATTERY_MAX) * (battery.bottom - battery.top);
		const stored = current.before + (current.afterUse - current.before) * ease(part / 0.3) + (current.after - current.afterUse) * ease((part - 0.6) / 0.35);
		const cell = { x: battery.left + batteryWidth * 0.3, width: batteryWidth * 0.46 };
		ctx.fillStyle = p.fill;
		ctx.fillRect(cell.x, battery.top, cell.width, battery.bottom - battery.top);
		ctx.fillStyle = p.green;
		ctx.fillRect(cell.x, level(stored), cell.width, battery.bottom - level(stored));
		ctx.strokeStyle = p.faint;
		ctx.lineWidth = 1;
		ctx.strokeRect(cell.x, battery.top, cell.width, battery.bottom - battery.top);
		ctx.fillRect(cell.x + cell.width * 0.3, battery.top - 5, cell.width * 0.4, 5);
		ctx.fillStyle = p.muted;
		ctx.textAlign = 'center';
		ctx.fillText('battery', cell.x + cell.width / 2, chart.bottom + 15);

		if (current.chargeTo !== undefined && part > 0.55) {
			const mark = (value, dash) => {
				ctx.setLineDash(dash);
				ctx.beginPath();
				ctx.moveTo(cell.x - 6, level(value));
				ctx.lineTo(cell.x + cell.width + 6, level(value));
				ctx.stroke();
				ctx.setLineDash([]);
			};
			ctx.strokeStyle = p.amber;
			// In the evening: where the forecast alone would put the target (dashed), above where the chance leaves it.
			if (current.chance !== null) {
				ctx.lineWidth = 1.5;
				mark(Math.min(BATTERY_MAX, current.base), [3, 3]);
			}
			ctx.lineWidth = 2;
			mark(current.chargeTo, []);
		}
	});

	return (
		<DemoFrame
			label="Microgrid · battery logic"
			paused={paused}
			onToggle={toggle}
			caption="Each hour the rule forecasts the next hour’s demand (dashed) and charges the battery to cover it. From 20:00 the target is scaled by the binomial chance that the battery is still needed: 95%, 90%, then 78%."
			note={
				<span className="flex flex-wrap gap-x-3 gap-y-0.5">
					<Key className="bg-sky-700 dark:bg-sky-300">lecture halls</Key>
					<Key className="bg-emerald-600 dark:bg-emerald-300">other buildings</Key>
					<Key className="border border-dashed border-amber-700 dark:border-amber-400">forecast</Key>
					<span>Sample loads.</span>
				</span>
			}
		>
			<canvas ref={canvasRef} role="img" aria-label="A day of electricity demand, hour by hour, with each hour's forecast and the battery charging towards its target" className="block aspect-[3/2] w-full" />
		</DemoFrame>
	);
}

// One entry of the key under the chart: a swatch and its name, kept on one line.
function Key({ className, children }) {
	return (
		<span className="inline-flex items-center gap-1.5 whitespace-nowrap">
			<span className={`h-2.5 w-2.5 ${className}`} />
			{children}
		</span>
	);
}
