import { useRef, useState } from 'react';
import { BATTERY_MAX, createController, GENERATOR_FAIL } from '../../microgrid';
import DemoFrame, { DemoButton } from './Frame';
import { FONT, palette, useDemo } from './shared';

// One day on the microgrid, hour by hour. Each hour the buildings' loads come in, and the charging rule
// (src/microgrid.js, ported from charge_battery.cpp) forecasts the next hour and decides how far to charge the battery.
// The loads, the grid price and how the battery is drawn down are sample values; only the charging rule is the project's code.

const HOUR = 1.5; // seconds per hour of the day
const REST = 3; // seconds to hold the finished day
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

// A sample day: demand climbs until late morning and falls away again, with a little noise.
const shape = (hour) => (hour <= 11 ? 15 + (50 * hour) / 11 : shape(23 - hour));
const sampleLoads = (hour) => BUILDINGS.map(({ isLectureHall, size }) => ({ isLectureHall, load: Math.max(5, Math.round(shape(hour) * size + (Math.random() - 0.5) * 10)) }));

function newDay() {
	return { controller: createController(), hours: [], startedAt: null };
}

// Plays one hour: loads arrive, the battery covers what it is asked to, then the rule sets the charge.
function playHour(day, cloudyForecast, generatorDown) {
	const { state, chargeBattery } = day.controller;
	const buildings = sampleLoads(state.hour);
	const lecture = buildings.filter((b) => b.isLectureHall).reduce((sum, b) => sum + b.load, 0);
	const other = buildings.reduce((sum, b) => sum + b.load, 0) - lecture;

	// Sample use of the battery: when the grid is dear, it carries the lecture halls and whatever solar leaves over.
	const before = state.battery;
	const gridIsDear = Math.random() < 8 / 15;
	const used = gridIsDear ? Math.min(state.battery, lecture + Math.max(0, other - SOLAR)) : 0;
	state.battery -= used;

	const decision = chargeBattery(cloudyForecast, generatorDown ? GENERATOR_FAIL : 0, buildings);
	const hour = { hour: state.hour, lecture, other, before, afterUse: state.battery, cloudyForecast, ...decision };
	state.battery += decision.charge;
	hour.after = state.battery;
	state.hour++;
	day.hours.push(hour);
	return hour;
}

// What the rule did this hour, in a sentence or two, with the numbers it used.
function explain(h) {
	if (!h) return 'Each hour the rule forecasts the next hour’s demand and decides how far to charge the battery.';
	const at = clock(h.hour);
	if (h.rule === 'generator') return `${at}. The generator is down this hour, so there is nothing to charge with.`;
	if (h.rule === 'last') return `${at}. The last hour of the day: nothing more to charge for.`;
	const need = h.needLecture + h.needNonLecture;
	const now = h.lecture + h.other;
	let text;
	if (h.rule === 'first') text = `${at}. One reading so far, so the forecast is a straight line from it up to 65 units a building by 11:00: about ${need} next hour.`;
	else if (h.rule === 'line') text = `${at}. Morning: carry on in a straight line. Next hour ≈ 2 × ${now} − ${day1(h)} = ${need}.`;
	else text = `${at}. After noon the day mirrors the morning, so next hour ≈ the ${clock(h.mirrorOf)} reading: ${need}.`;

	if (h.chance !== null) {
		const solar = h.solar ? ' Solar covers up to 200 of the other buildings.' : ' Cloudy forecast, so no solar to count on.';
		text += `${solar} Chance the battery is still needed before midnight: 1 − (7/15)^${24 - h.hour} = ${Math.round(h.chance * 100)}%.`;
	}
	return `${text} Charge to ${h.chargeTo}${h.chargeTo === BATTERY_MAX ? ', the battery’s limit' : ''}.`;
}
// The previous hour's total, which the straight-line forecast uses.
const day1 = (h) => 2 * (h.lecture + h.other) - (h.needLecture + h.needNonLecture);

export default function Microgrid() {
	const canvasRef = useRef(null);
	const day = useRef(null);
	const options = useRef({ cloudy: false, generatorDown: false });
	const [cloudy, setCloudy] = useState(false);
	const [generatorDown, setGeneratorDown] = useState(false);
	const [caption, setCaption] = useState(() => explain(null));

	const { paused, toggle } = useDemo(canvasRef, (ctx, width, height, t) => {
		const p = palette();
		let d = (day.current ??= newDay());
		if (d.startedAt === null) d.startedAt = t;
		if (t - d.startedAt > 24 * HOUR + REST) {
			d = day.current = newDay();
			d.startedAt = t;
		}
		const now = Math.min(23.999, (t - d.startedAt) / HOUR);
		while (d.hours.length <= Math.floor(now)) {
			const hour = playHour(d, options.current.cloudy, options.current.generatorDown);
			setCaption(explain(hour));
		}
		const current = d.hours[Math.floor(now)];
		const part = (t - d.startedAt) / HOUR >= 24 ? 1 : now % 1; // how far through the current hour

		ctx.clearRect(0, 0, width, height);
		ctx.font = `500 11px ${FONT}`;
		ctx.textBaseline = 'alphabetic';

		// Layout: the day's chart on the left, the battery on the right.
		const batteryWidth = Math.max(64, width * 0.16);
		const chart = { left: 30, right: width - batteryWidth - 18, top: 26, bottom: height - 24 };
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
		for (const hour of [0, 6, 12, 18, 23]) ctx.fillText(clock(hour), chart.left + (hour + 0.5) * slot, chart.bottom + 15);
		ctx.textAlign = 'left';
		ctx.fillText('demand, units an hour', chart.left, chart.top - 12);

		// One bar an hour: lecture halls below, other buildings above. The current hour's bar grows in.
		const bar = Math.max(3, slot * 0.62);
		for (const h of d.hours) {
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
		for (const h of d.hours) {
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
		const charging = ease((part - 0.6) / 0.35);
		const stored = current.before + (current.afterUse - current.before) * ease(part / 0.3) + (current.after - current.afterUse) * charging;
		const cell = { x: battery.left + batteryWidth * 0.22, width: batteryWidth * 0.5 };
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
			// The target the rule chose, and how much the generator adds to reach it.
			ctx.strokeStyle = p.amber;
			ctx.lineWidth = 2;
			ctx.beginPath();
			ctx.moveTo(cell.x - 6, level(current.chargeTo));
			ctx.lineTo(cell.x + cell.width + 6, level(current.chargeTo));
			ctx.stroke();
			if (current.charge > 0) {
				ctx.fillStyle = p.amber;
				ctx.font = `700 11px ${FONT}`;
				ctx.textAlign = 'right';
				ctx.fillText(`+${current.charge}`, cell.x - 9, level(current.chargeTo) + 4);
			}
		}

		// The time, and anything unusual about this hour.
		ctx.font = `700 12px ${FONT}`;
		ctx.textAlign = 'right';
		ctx.fillStyle = p.ink;
		const flags = [current.rule === 'generator' && 'generator down', current.cloudyForecast && 'cloudy forecast'].filter(Boolean);
		ctx.fillText([clock(current.hour), ...flags].join(' · '), chart.right, chart.top - 12);
	});

	const flip = (key, value, set) => {
		options.current[key] = value;
		set(value);
	};

	return (
		<DemoFrame
			label="Microgrid · when to charge the battery"
			paused={paused}
			onToggle={toggle}
			controls={
				<>
					<DemoButton pressed={cloudy} onClick={() => flip('cloudy', !cloudy, setCloudy)}>
						Cloudy
					</DemoButton>
					<DemoButton pressed={generatorDown} onClick={() => flip('generatorDown', !generatorDown, setGeneratorDown)}>
						Generator down
					</DemoButton>
				</>
			}
			caption={<span className="block sm:min-h-[4.5em]">{caption}</span>}
			note={
				<>
					<Key className="bg-sky-700 dark:bg-sky-300" /> lecture halls <Key className="ml-2 bg-emerald-600 dark:bg-emerald-300" /> other buildings{' '}
					<Key className="ml-2 border border-dashed border-amber-700 dark:border-amber-400" /> my forecast for the next hour. The charging rule is the code from the competition; the loads, prices
					and battery use here are sample values.
				</>
			}
		>
			<canvas ref={canvasRef} role="img" aria-label="A day of electricity demand, hour by hour, with each hour's forecast and the battery charging towards its target" className="block aspect-[4/3] w-full sm:aspect-[2/1]" />
		</DemoFrame>
	);
}

function Key({ className }) {
	return <span className={`inline-block h-2.5 w-2.5 align-baseline ${className}`} />;
}
