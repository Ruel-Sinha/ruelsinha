import { useRef, useState } from 'react';
import DemoFrame, { DemoButton } from './Frame';
import { FONT, palette, useDemo } from './shared';

// Two pictures of the ideas behind the VEX U work on this card. They are drawings of the ideas, not the team's code:
// 1. an S-curve motion profile beside a plain ramp (same distance, same time, but no jumps in acceleration);
// 2. one move that ends on a target heading, beside turning, driving and turning again.

const SCENES = [
	{ id: 'heading', label: 'Heading move', seconds: 8 },
	{ id: 'profile', label: 'Motion profile', seconds: 7 },
];
const CAPTIONS = {
	heading: 'One move that ends at the target already facing the right way, against turn, drive, turn. It gets there first.',
	profile: 'Same distance, same time. The plain ramp’s acceleration jumps on and off; the S-curve’s builds up and eases off.',
};

const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

// Speed and acceleration over a move lasting 1, as fractions of top speed: ramp up for RAMP, cruise, ramp down.
const RAMP = 0.3;
const phase = (t) => (t < RAMP ? [t / RAMP, 1] : t > 1 - RAMP ? [(1 - t) / RAMP, -1] : [1, 0]);
const plain = {
	speed: (t) => phase(t)[0],
	accel: (t) => (phase(t)[1] ? phase(t)[1] : 0),
};
// Constant jerk: acceleration is a triangle, so speed is two parabolas joined in the middle.
const sCurve = {
	speed: (t) => {
		const [u] = phase(t);
		return u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) ** 2;
	},
	accel: (t) => {
		const [u, sign] = phase(t);
		return sign * 2 * (u < 0.5 ? 2 * u : 2 * (1 - u));
	},
};
// Distance covered by time t, as a fraction of the whole move (by adding up the speed).
const travelled = (profile, t) => {
	let sum = 0;
	const steps = 60;
	for (let i = 0; i < steps; i++) sum += profile.speed((clamp(t) * (i + 0.5)) / steps);
	return (sum * clamp(t)) / steps / (1 - RAMP);
};

// A robot seen from above: a square body with two wheels and a mark at the front.
function robot(ctx, x, y, heading, size, colour, fill) {
	ctx.save();
	ctx.translate(x, y);
	ctx.rotate(heading);
	ctx.fillStyle = fill;
	ctx.strokeStyle = colour;
	ctx.lineWidth = 1.5;
	ctx.fillRect(-size / 2, -size / 2, size, size);
	ctx.strokeRect(-size / 2, -size / 2, size, size);
	ctx.fillStyle = colour;
	ctx.fillRect(-size * 0.3, -size / 2 - size * 0.14, size * 0.6, size * 0.14);
	ctx.fillRect(-size * 0.3, size / 2, size * 0.6, size * 0.14);
	ctx.beginPath();
	ctx.moveTo(size * 0.42, 0);
	ctx.lineTo(size * 0.1, -size * 0.22);
	ctx.lineTo(size * 0.1, size * 0.22);
	ctx.closePath();
	ctx.fill();
	ctx.restore();
}

function drawProfile(ctx, width, height, time, p) {
	const t = clamp(time / 4.2); // the move takes 4.2 s, then both robots wait
	const left = 34;
	const right = width - 14;
	const x = (u) => left + u * (right - left);
	const charts = [
		{ title: 'speed', top: 22, bottom: height * 0.4, key: 'speed', min: 0, max: 1.1 },
		{ title: 'acceleration', top: height * 0.4 + 26, bottom: height * 0.72, key: 'accel', min: -2.2, max: 2.2 },
	];

	ctx.font = `500 11px ${FONT}`;
	for (const chart of charts) {
		const y = (v) => chart.bottom - ((v - chart.min) / (chart.max - chart.min)) * (chart.bottom - chart.top);
		ctx.strokeStyle = p.line;
		ctx.lineWidth = 1;
		ctx.beginPath();
		ctx.moveTo(left, y(0));
		ctx.lineTo(right, y(0));
		ctx.stroke();
		ctx.fillStyle = p.muted;
		ctx.textAlign = 'left';
		ctx.fillText(chart.title, left, chart.top - 8);

		for (const [profile, colour, dash] of [[plain, p.amber, [5, 4]], [sCurve, p.sky, []]]) {
			ctx.strokeStyle = colour;
			ctx.lineWidth = 2;
			ctx.setLineDash(dash);
			ctx.beginPath();
			for (let i = 0; i <= 200; i++) {
				const u = i / 200;
				const point = [x(u), y(profile[chart.key](Math.min(0.9999, Math.max(0.0001, u))))];
				if (i) ctx.lineTo(...point);
				else ctx.moveTo(...point);
			}
			ctx.stroke();
			ctx.setLineDash([]);
			// Where each robot is on its curve now.
			ctx.fillStyle = colour;
			ctx.beginPath();
			ctx.arc(x(t), y(t > 0 && t < 1 ? profile[chart.key](t) : 0), 3.5, 0, Math.PI * 2);
			ctx.fill();
		}

		// What to see in the acceleration, written in the gap between the two ramps (in fewer words where the gap is narrow).
		if (chart.key === 'accel') {
			const roomy = ctx.measureText('builds up and eases off').width < x(0.7) - x(0.3) - 12;
			ctx.textAlign = 'center';
			ctx.fillStyle = p.amber;
			ctx.fillText(roomy ? 'jumps on and off' : 'jumps', x(0.5), y(1) + 4);
			ctx.fillStyle = p.sky;
			ctx.fillText(roomy ? 'builds up and eases off' : 'eases', x(0.5), y(-1) + 4);
		}
	}

	// Which line is which, above the first chart.
	ctx.textAlign = 'right';
	ctx.fillStyle = p.sky;
	ctx.fillText('S-curve', right, 14);
	const nameWidth = ctx.measureText('S-curve').width;
	ctx.fillStyle = p.amber;
	ctx.fillText('plain ramp', right - nameWidth - 14, 14);

	// The two robots on their lanes.
	const lanes = [
		{ profile: plain, colour: p.amber, soft: p.amberSoft, y: height * 0.81 },
		{ profile: sCurve, colour: p.sky, soft: p.skySoft, y: height * 0.93 },
	];
	const size = Math.min(20, height * 0.07);
	for (const lane of lanes) {
		ctx.strokeStyle = p.line;
		ctx.beginPath();
		ctx.moveTo(left, lane.y + size * 0.72);
		ctx.lineTo(right, lane.y + size * 0.72);
		ctx.stroke();
		const at = left + size + travelled(lane.profile, t) * (right - left - 2 * size);
		robot(ctx, at, lane.y, 0, size, lane.colour, lane.soft);
	}
}

// A point and direction along a cubic curve from a to d with handles b and c.
const curve = (a, b, c, d, u) => {
	const v = 1 - u;
	const point = [0, 1].map((k) => v ** 3 * a[k] + 3 * v * v * u * b[k] + 3 * v * u * u * c[k] + u ** 3 * d[k]);
	const slope = [0, 1].map((k) => 3 * v * v * (b[k] - a[k]) + 6 * v * u * (c[k] - b[k]) + 3 * u * u * (d[k] - c[k]));
	return [point, Math.atan2(slope[1], slope[0])];
};

function drawHeading(ctx, width, height, time, p) {
	// A square field of six by six tiles, like a VEX field, centred in the frame.
	const side = Math.min(width - 118, height - 24);
	const [fx, fy] = [Math.max(8, (width - side - 104) / 2), (height - side) / 2];
	ctx.strokeStyle = p.line;
	ctx.lineWidth = 1;
	for (let i = 0; i <= 6; i++) {
		ctx.beginPath();
		ctx.moveTo(fx + (i * side) / 6, fy);
		ctx.lineTo(fx + (i * side) / 6, fy + side);
		ctx.moveTo(fx, fy + (i * side) / 6);
		ctx.lineTo(fx + side, fy + (i * side) / 6);
		ctx.stroke();
	}
	ctx.strokeStyle = p.faint;
	ctx.strokeRect(fx, fy, side, side);

	const at = (u, v) => [fx + u * side, fy + v * side];
	const start = at(0.2, 0.8);
	const goal = at(0.78, 0.25);
	const UP = -Math.PI / 2; // both start facing up the field; the goal faces right
	const size = side * 0.11;

	// The goal: where to end, and which way to face.
	ctx.strokeStyle = p.green;
	ctx.fillStyle = p.green;
	ctx.lineWidth = 2;
	ctx.setLineDash([4, 4]);
	ctx.strokeRect(goal[0] - size / 2, goal[1] - size / 2, size, size);
	ctx.setLineDash([]);
	ctx.beginPath();
	ctx.moveTo(goal[0] + size * 0.75, goal[1]);
	ctx.lineTo(goal[0] + size * 1.5, goal[1]);
	ctx.stroke();
	ctx.beginPath();
	ctx.moveTo(goal[0] + size * 1.75, goal[1]);
	ctx.lineTo(goal[0] + size * 1.4, goal[1] - size * 0.2);
	ctx.lineTo(goal[0] + size * 1.4, goal[1] + size * 0.2);
	ctx.fill();

	// Turn, drive, turn: three separate moves.
	const direct = Math.atan2(goal[1] - start[1], goal[0] - start[0]);
	const [turn1, drive, turn2] = [smooth(time / 1.1), smooth((time - 1.1) / 3.2), smooth((time - 4.3) / 1.1)];
	const slow = [start[0] + (goal[0] - start[0]) * drive, start[1] + (goal[1] - start[1]) * drive];
	ctx.strokeStyle = p.faint;
	ctx.setLineDash([3, 5]);
	ctx.lineWidth = 1.5;
	ctx.beginPath();
	ctx.moveTo(...start);
	ctx.lineTo(...slow);
	ctx.stroke();
	ctx.setLineDash([]);
	robot(ctx, slow[0], slow[1], UP + (direct - UP) * turn1 + (0 - direct) * turn2, size, p.muted, p.fill);

	// One move: a curve that arrives already facing the goal's heading.
	const u = smooth(time / 3.9);
	const handles = [at(0.2, 0.38), at(0.5, 0.25)];
	ctx.strokeStyle = p.sky;
	ctx.lineWidth = 2;
	ctx.beginPath();
	ctx.moveTo(...start);
	for (let i = 1; i <= 40; i++) ctx.lineTo(...curve(start, ...handles, goal, (u * i) / 40)[0]);
	ctx.stroke();
	const [point, heading] = curve(start, ...handles, goal, Math.max(0.001, Math.min(0.999, u)));
	robot(ctx, point[0], point[1], u >= 1 ? 0 : heading, size, p.sky, p.skySoft);

	// Who has arrived.
	ctx.font = `600 11px ${FONT}`;
	ctx.textAlign = 'left';
	const labelX = fx + side + 12;
	ctx.fillStyle = p.sky;
	ctx.fillText('one move', labelX, fy + 14);
	ctx.fillStyle = u >= 1 ? p.green : p.muted;
	ctx.fillText(u >= 1 ? (turn2 >= 1 ? 'there' : 'there first') : 'moving', labelX, fy + 30);
	// The other way, a step at a time: the step it is on is the bright one.
	ctx.fillStyle = p.muted;
	ctx.fillText('three moves', labelX, fy + 62);
	const step = turn1 < 1 ? 0 : drive < 1 ? 1 : turn2 < 1 ? 2 : 3;
	['1 turn', '2 drive', '3 turn'].forEach((name, k) => {
		ctx.font = `${k === step ? 700 : 500} 11px ${FONT}`;
		ctx.fillStyle = k === step ? p.ink : k < step ? p.muted : p.faint;
		ctx.fillText(name, labelX, fy + 78 + k * 15);
	});
	ctx.font = `600 11px ${FONT}`;
	if (step === 3) {
		ctx.fillStyle = p.green;
		ctx.fillText('there', labelX, fy + 78 + 3 * 15);
	}
	// Ends over the arrow's tip, so on a narrow drawing it stays clear of the words beside the field.
	ctx.textAlign = 'right';
	ctx.fillStyle = p.green;
	ctx.fillText('target and heading', goal[0] + size * 1.75, goal[1] - size * 0.85);
}

export default function VexMotion() {
	const canvasRef = useRef(null);
	const play = useRef({ scene: 0, since: 0, pinned: false });
	const [scene, setScene] = useState(0);

	const { paused, toggle, redraw } = useDemo(canvasRef, (ctx, width, height, t) => {
		const s = play.current;
		// Each picture plays through, then the other takes over, unless one was picked.
		if (t - s.since > SCENES[s.scene].seconds) {
			s.since = t;
			if (!s.pinned) {
				s.scene = (s.scene + 1) % SCENES.length;
				setScene(s.scene);
			}
		}
		ctx.clearRect(0, 0, width, height);
		(SCENES[s.scene].id === 'profile' ? drawProfile : drawHeading)(ctx, width, height, t - s.since, palette());
	});

	const pick = (index) => {
		// Since "forever ago", so the next frame starts the picked picture from its beginning.
		play.current = { scene: index, since: -Infinity, pinned: true };
		setScene(index);
		redraw();
	};

	return (
		<DemoFrame
			label="VEX U · two ideas"
			paused={paused}
			onToggle={toggle}
			controls={SCENES.map(({ id, label }, index) => (
				<DemoButton key={id} pressed={scene === index} onClick={() => pick(index)}>
					{label}
				</DemoButton>
			))}
			caption={<span className="block min-h-[3.2em]">{CAPTIONS[SCENES[scene].id]}</span>}
			note="Drawings of the two ideas, not the team’s code or match data."
		>
			<canvas ref={canvasRef} role="img" aria-label={`${SCENES[scene].label}: ${CAPTIONS[SCENES[scene].id]}`} className="block aspect-[5/4] w-full" />
		</DemoFrame>
	);
}
