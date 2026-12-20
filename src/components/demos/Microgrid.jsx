import { useEffect, useRef, useState } from 'react';
import { BATTERY_MAX, createController, GENERATOR_FAIL } from '../../microgrid';
import DemoFrame, { DemoButton } from './Frame';
import { FONT, palette, useDemo } from './shared';

// One day on the microgrid, hour by hour. Each hour the buildings' loads come in, and the charging rule
// (src/microgrid.js, ported from charge_battery.cpp) forecasts the next hour and decides how far to charge the battery.
// The loads, the grid price and how the battery is drawn down are sample values; only the charging rule is the project's code.
// The slider picks an hour, and the two buttons change the conditions, so the rule's answer can be compared at once.

const HOUR = 1.4; // seconds per hour of the day while it plays
const REST = 2.5; // seconds to hold the finished day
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
function play(sample, cloudyForecast, generatorDown) {
	const { state, chargeBattery } = createController();
	return sample.map(({ buildings, gridIsDear }) => {
		const lecture = buildings.filter((b) => b.isLectureHall).reduce((sum, b) => sum + b.load, 0);
		const other = buildings.reduce((sum, b) => sum + b.load, 0) - lecture;

		// Sample use of the battery: when the grid is dear, it carries the lecture halls and whatever solar leaves over.
		const before = state.battery;
		state.battery -= gridIsDear ? Math.min(state.battery, lecture + Math.max(0, other - SOLAR)) : 0;

		const decision = chargeBattery(cloudyForecast, generatorDown ? GENERATOR_FAIL : 0, buildings);
		const hour = { hour: state.hour, lecture, other, before, afterUse: state.battery, cloudyForecast, ...decision };
		state.battery += decision.charge;
		hour.after = state.battery;
		state.hour++;
		return hour;
	});
}

// The same sample day under a clear and a cloudy forecast, to compare.
const newDay = (seed, generatorDown) => {
	const sample = sampleDay(seed);
	return { seed, clear: play(sample, false, generatorDown), cloudy: play(sample, true, generatorDown) };
};

// What the rule did this hour, with the numbers it used. `other` is the same hour under the other forecast.
function explain(h, other) {
	const at = clock(h.hour);
	if (h.rule === 'generator') return `${at}. The generator is down, so there is nothing to charge with.`;
	if (h.rule === 'last') return `${at}. The last hour of the day: nothing more to charge for.`;
	const need = h.needLecture + h.needNonLecture;
	const now = h.lecture + h.other;
	if (h.rule === 'first') return `${at}. One reading so far, so the forecast is a straight line up to 65 units a building by 11:00: about ${need}. Charge to ${h.chargeTo}.`;
	if (h.rule === 'line') return `${at}. Morning: next hour ≈ 2 × ${now} − ${2 * now - need} = ${need}. Charge to ${h.chargeTo}.`;
	if (h.chance === null) return `${at}. Afternoon mirrors the morning: next hour ≈ the ${clock(h.mirrorOf)} reading, ${need}. Charge to ${h.chargeTo}.`;
	const why = h.solar ? `Clear forecast: solar covers up to 200 of the other buildings, so the battery backs ${h.base}.` : `Cloudy forecast: no solar to count on, so the battery backs all ${h.base}.`;
	return `${at}. ${why} Chance it is still needed tonight: ${Math.round(h.chance * 100)}%. Charge to ${h.chargeTo}. With a ${h.solar ? 'cloudy' : 'clear'} forecast: ${other.chargeTo}.`;
}

export default function Microgrid() {
	const canvasRef = useRef(null);
	const day = useRef(null);
	const time = useRef({ at: 0.999, last: null }); // `at` is the time of day in hours, with its fraction
	const [cloudy, setCloudy] = useState(false);
	const [generatorDown, setGeneratorDown] = useState(false);
	const [hour, setHour] = useState(0);
	const [step, setStep] = useState(0); // how far the hour on screen has got: 0 the loads, 1 the forecast, 2 the decision

	const today = () => (day.current ??= newDay(20261108, generatorDown));

	const { paused, toggle, setPaused, redraw } = useDemo(canvasRef, (ctx, width, height, t) => {
		const p = palette();
		const now = time.current;
		if (now.last !== null && t > now.last) now.at += (t - now.last) / HOUR;
		now.last = t;
		if (now.at > 24 + REST / HOUR) {
			day.current = newDay(today().seed + 1, generatorDown);
			now.at = 0;
		}
		const d = today();
		const hours = cloudy ? d.cloudy : d.clear;
		const index = Math.min(23, Math.floor(now.at));
		const part = now.at >= 24 ? 1 : now.at % 1; // how far through the current hour
		const current = hours[index];
		const other = (cloudy ? d.clear : d.cloudy)[index];
		setHour((old) => (old === index ? old : index));
		const reached = part < 0.3 ? 0 : part < 0.55 ? 1 : 2;
		setStep((old) => (old === reached ? old : reached));

		ctx.clearRect(0, 0, width, height);
		ctx.font = `500 11px ${FONT}`;
		ctx.textBaseline = 'alphabetic';

		// Layout: the day's chart on the left, the battery on the right.
		const batteryWidth = Math.max(58, width * 0.17);
		const chart = { left: 30, right: width - batteryWidth - 14, top: 26, bottom: height - 24 };
		const slot = (chart.right - chart.left) / 24;
		const y = (value) => chart.bottom - (value / Y_MAX) * (chart.bottom - chart.top);

		// Axes.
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

		// The battery: drawn down as the hour starts, then charged towards the rule's target.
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
		ctx.fillStyle = p.ink;
		ctx.font = `700 13px ${FONT}`;
		ctx.fillText(Math.round(stored), cell.x + cell.width / 2, battery.top - 10);

		if (current.chargeTo !== undefined && part > 0.55) {
			// In the evening the forecast changes the target: show where it would be under the other forecast, faintly.
			if (current.chance !== null && other.chargeTo !== undefined && other.chargeTo !== current.chargeTo) {
				ctx.strokeStyle = p.muted;
				ctx.lineWidth = 1.5;
				ctx.setLineDash([3, 3]);
				ctx.beginPath();
				ctx.moveTo(cell.x - 6, level(other.chargeTo));
				ctx.lineTo(cell.x + cell.width + 6, level(other.chargeTo));
				ctx.stroke();
				ctx.setLineDash([]);
				ctx.fillStyle = p.muted;
				ctx.font = `500 10px ${FONT}`;
				ctx.textAlign = 'right';
				ctx.fillText(current.solar ? 'cloudy' : 'clear', cell.x - 9, level(other.chargeTo) + 3);
			}
			// The target the rule chose, and how much the generator adds to reach it.
			ctx.strokeStyle = p.amber;
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.moveTo(cell.x - 6, level(current.chargeTo));
			ctx.lineTo(cell.x + cell.width + 6, level(current.chargeTo));
			ctx.stroke();
			ctx.fillStyle = p.amber;
			ctx.font = `700 11px ${FONT}`;
			ctx.textAlign = 'right';
			ctx.fillText(current.charge > 0 ? `+${current.charge}` : 'target', cell.x - 9, level(current.chargeTo) + 4);
		}

		// The time, and anything unusual about this hour.
		ctx.font = `700 12px ${FONT}`;
		ctx.textAlign = 'right';
		ctx.fillStyle = p.ink;
		ctx.fillText([clock(current.hour), current.rule === 'generator' && 'generator down', current.cloudyForecast && 'cloudy'].filter(Boolean).join(' · '), chart.right, chart.top - 12);
	});

	// A paused demo has to be painted again when the conditions change.
	useEffect(() => {
		redraw();
		// eslint-disable-next-line react-hooks/exhaustive-deps -- redraw is new on every render
	}, [cloudy, generatorDown]);

	// Show a whole hour, finished, and stop there until play is pressed.
	const show = (index) => {
		time.current.at = index + 0.999;
		setHour(index);
		setPaused(true);
		redraw();
	};

	// Changing the forecast only matters from 20:00, so go there to show what it does.
	const flipCloudy = () => {
		setCloudy(!cloudy);
		show(hour >= 20 && hour <= 22 ? hour : 20);
	};

	// The same day again with the generator down (or back up), at the hour on screen.
	const flipGenerator = () => {
		day.current = newDay(today().seed, !generatorDown);
		setGeneratorDown(!generatorDown);
	};

	const d = today();
	const now = (cloudy ? d.cloudy : d.clear)[hour];
	const caption = explain(now, (cloudy ? d.clear : d.cloudy)[hour]);
	// The rule's three steps for this hour, with its own numbers. Before 20:00 it does not weigh the chance.
	const decided = now.chargeTo !== undefined;
	const steps = [
		['Forecast', decided ? now.needLecture + now.needNonLecture : '–', 'next hour', step >= 1],
		['Chance', decided && now.chance !== null ? `${Math.round(now.chance * 100)}%` : '–', decided && now.chance === null ? 'from 20:00' : 'still needed', step >= 2 && decided && now.chance !== null],
		['Charge to', decided ? now.chargeTo : '–', `of ${BATTERY_MAX}`, step >= 2],
	];

	return (
		<DemoFrame
			label="Microgrid · one day"
			paused={paused}
			onToggle={toggle}
			controls={
				<>
					<DemoButton pressed={cloudy} onClick={flipCloudy}>
						Cloudy
					</DemoButton>
					<DemoButton pressed={generatorDown} onClick={flipGenerator}>
						Generator down
					</DemoButton>
				</>
			}
			caption={<span className="block min-h-[8.2em] @[21rem]:min-h-[5.2em]">{caption}</span>}
			note={
				<span className="flex flex-wrap gap-x-3 gap-y-0.5">
					<Key className="bg-sky-700 dark:bg-sky-300">lecture halls</Key>
					<Key className="bg-emerald-600 dark:bg-emerald-300">other buildings</Key>
					<Key className="border border-dashed border-amber-700 dark:border-amber-400">my forecast</Key>
				</span>
			}
		>
			<canvas ref={canvasRef} role="img" aria-label="A day of electricity demand, hour by hour, with each hour's forecast and the battery charging towards its target" className="block aspect-[3/2] w-full" />
			{/* What the rule does each hour, in order. Each step lights up as the hour reaches it. */}
			<ol className="grid grid-cols-3 border-t border-neutral-900/5 text-xs dark:border-white/10">
				{steps.map(([name, value, unit, lit], k) => (
					<li key={name} className={`min-w-0 px-2.5 py-2 transition-opacity duration-300 ${k ? 'border-l border-neutral-900/5 dark:border-white/10' : 'pl-3'} ${lit ? '' : 'opacity-40'}`}>
						<span className="block whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
							{k + 1} {name}
						</span>
						<span className="font-mono text-sm font-bold tabular-nums text-neutral-900 dark:text-white">{value}</span>{' '}
						{/* Beside the number where there is room, under it in a narrow frame: either way the strip keeps its height. */}
						<span className="block whitespace-nowrap text-neutral-500 @[21rem]:inline dark:text-neutral-400">{unit}</span>
					</li>
				))}
			</ol>
			<label className="flex items-center gap-3 border-t border-neutral-900/5 px-3 py-2 text-xs font-semibold text-neutral-600 dark:border-white/10 dark:text-neutral-300">
				Hour
				<input type="range" min="0" max="23" step="1" value={hour} onChange={(e) => show(Number(e.target.value))} className="h-1.5 min-w-0 flex-1 cursor-pointer accent-sky-600 dark:accent-sky-300" />
				<span className="w-10 text-right font-mono tabular-nums">{clock(hour)}</span>
			</label>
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
