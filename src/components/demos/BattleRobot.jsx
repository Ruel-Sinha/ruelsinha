import { useRef } from 'react';
import DemoFrame from './Frame';
import { FONT, palette, useDemo } from './shared';

// A side view of the battle robot's lift, drawn from its description on the card:
// each front ramp is hinged to the shell and joined to a wheel's rim, so driving the wheels swings the ramps up.
// It is a drawing of the idea, not to scale.

const LOOP = 7; // seconds
const clamp = (x) => Math.min(1, Math.max(0, x));
const smooth = (x) => clamp(x) ** 2 * (3 - 2 * clamp(x));

export default function BattleRobot() {
	const canvasRef = useRef(null);

	const { paused, toggle } = useDemo(canvasRef, (ctx, width, height, t) => {
		const p = palette();
		const time = t % LOOP;
		const approach = smooth(time / 2.2); // drive up to the opponent
		const lift = smooth((time - 2.4) / 2); // then the ramps swing up
		const fade = 1 - smooth((time - 6.2) / 0.8);

		const unit = Math.min(width / 9, height / 3.9);
		const ground = height - unit * 0.75;
		const left = (width - unit * 8.4) / 2;
		ctx.clearRect(0, 0, width, height);
		ctx.globalAlpha = fade;
		ctx.lineJoin = 'round';

		// Ground.
		ctx.strokeStyle = p.faint;
		ctx.lineWidth = 1.5;
		ctx.beginPath();
		ctx.moveTo(left - unit * 0.3, ground);
		ctx.lineTo(left + unit * 8.7, ground);
		ctx.stroke();

		// The opponent: a box that tips up on its far edge as the ramp raises its near one.
		const box = { width: unit * 1.7, height: unit * 1.35, far: left + unit * 7.7 };
		const tilt = lift * 0.42;
		const corner = [box.far - box.width * Math.cos(tilt), ground - box.width * Math.sin(tilt)]; // its near bottom corner
		ctx.save();
		ctx.translate(box.far, ground);
		ctx.rotate(tilt);
		ctx.fillStyle = p.fill;
		ctx.strokeStyle = p.muted;
		ctx.lineWidth = 2;
		ctx.fillRect(-box.width, -box.height, box.width, box.height);
		ctx.strokeRect(-box.width, -box.height, box.width, box.height);
		ctx.restore();

		// The robot drives up until its ramp is under the opponent's near edge.
		const body = { length: unit * 2.7, height: unit * 0.95 };
		const reach = unit * 2;
		const stop = box.far - box.width - unit * 1.45 - body.length;
		const x = left + (stop - left) * approach;
		const hinge = [x + body.length, ground - unit * 0.1];
		// The ramp runs from its hinge through the opponent's corner once it is under it; before that its tip rests on the ground.
		const under = hinge[0] + reach * 0.7 >= corner[0];
		const angle = under ? Math.atan2(hinge[1] - corner[1], corner[0] - hinge[0]) : Math.atan2(hinge[1] - ground, reach);
		const tip = [hinge[0] + Math.cos(angle) * reach, hinge[1] - Math.sin(angle) * reach];

		// The shell, low and sloped at both ends.
		ctx.fillStyle = p.skySoft;
		ctx.strokeStyle = p.sky;
		ctx.lineWidth = 2;
		ctx.beginPath();
		ctx.moveTo(x, ground - unit * 0.1);
		ctx.lineTo(x + unit * 0.4, ground - body.height);
		ctx.lineTo(x + body.length - unit * 0.35, ground - body.height);
		ctx.lineTo(x + body.length, ground - unit * 0.1);
		ctx.closePath();
		ctx.fill();
		ctx.stroke();

		// A wheel, turning as the robot drives and as it lifts.
		const wheel = { x: x + body.length * 0.6, y: ground - unit * 0.42, r: unit * 0.42 };
		const spin = ((x - left) / wheel.r) * 0.6 + lift * 1.6;
		ctx.fillStyle = p.dark ? 'rgb(15 23 42)' : 'rgb(255 255 255)';
		ctx.beginPath();
		ctx.arc(wheel.x, wheel.y, wheel.r, 0, Math.PI * 2);
		ctx.fill();
		ctx.stroke();
		ctx.lineWidth = 1.5;
		for (let spoke = 0; spoke < 3; spoke++) {
			const a = spin + (spoke * Math.PI * 2) / 3;
			ctx.beginPath();
			ctx.moveTo(wheel.x, wheel.y);
			ctx.lineTo(wheel.x + Math.cos(a) * wheel.r, wheel.y + Math.sin(a) * wheel.r);
			ctx.stroke();
		}

		// The link from the wheel's rim to the ramp, and the ramp itself: a thin wedge on its hinge.
		const rim = [wheel.x + Math.cos(-0.35 - lift * 0.9) * wheel.r, wheel.y + Math.sin(-0.35 - lift * 0.9) * wheel.r];
		const grip = [hinge[0] + (tip[0] - hinge[0]) * 0.3, hinge[1] + (tip[1] - hinge[1]) * 0.3];
		ctx.strokeStyle = p.muted;
		ctx.beginPath();
		ctx.moveTo(...rim);
		ctx.lineTo(...grip);
		ctx.stroke();
		const thick = unit * 0.16;
		ctx.fillStyle = p.green;
		ctx.beginPath();
		ctx.moveTo(hinge[0] - Math.sin(angle) * thick, hinge[1] - Math.cos(angle) * thick);
		ctx.lineTo(...tip);
		ctx.lineTo(...hinge);
		ctx.closePath();
		ctx.fill();
		ctx.beginPath();
		ctx.arc(hinge[0], hinge[1], unit * 0.07, 0, Math.PI * 2);
		ctx.fill();

		// Labels.
		ctx.font = `500 11px ${FONT}`;
		ctx.textAlign = 'center';
		ctx.fillStyle = p.sky;
		ctx.fillText('robot', x + body.length * 0.4, ground - body.height - 8);
		ctx.fillStyle = p.muted;
		ctx.fillText('opponent', box.far - box.width * 0.45, ground - box.height - 10 - box.width * Math.sin(tilt) * 0.6);
		ctx.fillStyle = p.green;
		ctx.fillText(lift > 0.05 ? 'ramp lifts' : 'ramp', hinge[0] + reach * 0.45, ground + 16);
		ctx.globalAlpha = 1;
	});

	return (
		<DemoFrame
			label="Battle robot · the lift"
			paused={paused}
			onToggle={toggle}
			caption="Side view. Each ramp is hinged to the shell and joined to a wheel’s rim, so when the wheels drive, the ramp swings up under the opponent."
			note="A drawing of the idea, not to scale."
		>
			<canvas ref={canvasRef} role="img" aria-label="A low robot drives up to a box and its front ramp swings up, tipping the box" className="block aspect-[2/1] w-full" />
		</DemoFrame>
	);
}
