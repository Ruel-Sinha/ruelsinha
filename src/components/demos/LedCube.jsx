import { useRef, useState } from 'react';
import { FRAME_MS, LED_FRAMES } from '../../ledFrames';
import SectionLink from '../SectionLink';
import DemoFrame from './Frame';
import { palette, useDemo } from './shared';

// The 4x4x4 LED cube, drawn in 3D and replaying its real pattern table frame for frame (src/ledFrames.js).
// Drag to turn it. Nothing here is made up: each frame lights exactly the LEDs the sketch lights.

const N = 4;
const SPIN = 0.22; // radians per second while nobody is dragging
const CAMERA = 14; // distance, in LED spacings

const isLit = (frame, plane, row, col) => (parseInt(frame[plane * N + row], 16) >> col) & 1;

// `variant` is 'hero' at the top of the page (no top row, as tall as the text beside it), or 'card'.
export default function LedCube({ variant = 'card' }) {
	const canvasRef = useRef(null);
	const view = useRef({ yaw: 0.6, pitch: 0.36, spinAt: 0, last: 0, drag: null });
	const [index, setIndex] = useState(0);

	const { paused, toggle, redraw } = useDemo(canvasRef, (ctx, width, height, t) => {
		const p = palette();
		const v = view.current;
		if (!v.drag && t > v.spinAt) v.yaw += SPIN * Math.min(0.1, t - v.last);
		v.last = t;

		const i = Math.floor((t * 1000) / FRAME_MS) % LED_FRAMES.length;
		setIndex((old) => (old === i ? old : i));
		const frame = LED_FRAMES[i];

		const unit = Math.min(width, height) / 6;
		const [cx, cy] = [width / 2, height / 2 - unit * 0.6];
		const [sinY, cosY, sinP, cosP] = [Math.sin(v.yaw), Math.cos(v.yaw), Math.sin(v.pitch), Math.cos(v.pitch)];
		// x and y lie in a plane of the cube, z is up; the camera looks down on it a little. Returns [screen x, screen y, depth, scale].
		const project = (x, y, z) => {
			const rx = x * cosY - y * sinY;
			const ry = x * sinY + y * cosY;
			const depth = ry * cosP - z * sinP;
			const scale = CAMERA / (CAMERA + depth);
			return [cx + rx * unit * scale, cy - (ry * sinP + z * cosP) * unit * scale, depth, scale];
		};
		const line = (a, b) => {
			ctx.beginPath();
			ctx.moveTo(a[0], a[1]);
			ctx.lineTo(b[0], b[1]);
			ctx.stroke();
		};

		ctx.clearRect(0, 0, width, height);

		// The board under the cube.
		const BASE = -2.25;
		const corners = [[-1.95, -1.95], [1.95, -1.95], [1.95, 1.95], [-1.95, 1.95]].map(([x, y]) => project(x, y, BASE));
		ctx.beginPath();
		corners.forEach(([x, y], k) => (k ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
		ctx.closePath();
		ctx.fillStyle = p.fill;
		ctx.fill();
		ctx.strokeStyle = p.faint;
		ctx.lineWidth = 1;
		ctx.stroke();

		// The 16 wire columns, and the wires that join each plane.
		ctx.strokeStyle = p.line;
		for (let a = 0; a < N; a++) {
			for (let b = 0; b < N; b++) {
				line(project(a - 1.5, b - 1.5, BASE), project(a - 1.5, b - 1.5, 1.5));
				line(project(-1.5, a - 1.5, b - 1.5), project(1.5, a - 1.5, b - 1.5));
				line(project(a - 1.5, -1.5, b - 1.5), project(a - 1.5, 1.5, b - 1.5));
			}
		}

		// The LEDs, far ones first.
		const leds = [];
		for (let plane = 0; plane < N; plane++) {
			for (let row = 0; row < N; row++) {
				for (let col = 0; col < N; col++) leds.push([...project(col - 1.5, row - 1.5, plane - 1.5), isLit(frame, plane, row, col)]);
			}
		}
		leds.sort((a, b) => b[2] - a[2]);
		for (const [x, y, , scale, lit] of leds) {
			const r = unit * 0.1 * scale;
			if (lit) {
				const glow = ctx.createRadialGradient(x, y, r, x, y, r * 4);
				glow.addColorStop(0, p.skySoft);
				glow.addColorStop(1, 'transparent');
				ctx.fillStyle = glow;
				ctx.beginPath();
				ctx.arc(x, y, r * 4, 0, Math.PI * 2);
				ctx.fill();
			}
			ctx.fillStyle = lit ? p.sky : p.faint;
			ctx.beginPath();
			ctx.arc(x, y, lit ? r * 1.9 : r, 0, Math.PI * 2);
			ctx.fill();
			if (lit) {
				ctx.fillStyle = p.dark ? 'rgb(240 249 255)' : 'rgb(186 230 253)';
				ctx.beginPath();
				ctx.arc(x, y, r * 0.8, 0, Math.PI * 2);
				ctx.fill();
			}
		}
	});

	// Dragging turns the cube: across to spin it, up and down to tilt it. It starts spinning again a moment after.
	const onPointerDown = (e) => {
		e.currentTarget.setPointerCapture(e.pointerId);
		view.current.drag = [e.clientX, e.clientY];
	};
	const onPointerMove = (e) => {
		const v = view.current;
		if (!v.drag) return;
		v.yaw += (e.clientX - v.drag[0]) * 0.012;
		v.pitch = Math.min(1.1, Math.max(0.05, v.pitch + (e.clientY - v.drag[1]) * 0.008));
		v.drag = [e.clientX, e.clientY];
		redraw();
	};
	const onPointerUp = () => {
		view.current.drag = null;
		view.current.spinAt = view.current.last + 1.5;
	};

	const hero = variant === 'hero';
	const canvas = (
		<canvas
			ref={canvasRef}
			role="img"
			aria-label="A 4 by 4 by 4 cube of LEDs with three lit, moving through the cube like a snake"
			onPointerDown={onPointerDown}
			onPointerMove={onPointerMove}
			onPointerUp={onPointerUp}
			onPointerCancel={onPointerUp}
			className={`cursor-grab touch-pan-y active:cursor-grabbing ${hero ? 'absolute inset-0 h-full w-full' : 'block aspect-[4/3] w-full'}`}
		/>
	);

	// At the top of the page: just the cube and one line under it. The frame is as tall as the text beside it
	// (square on a phone, where it sits under the text), so the canvas fills a box instead of setting its height.
	if (hero) {
		return (
			<DemoFrame
				paused={paused}
				onToggle={toggle}
				caption={
					<>
						My{' '}
						<SectionLink id="cube" className="underline decoration-neutral-400/60 underline-offset-4 hover:decoration-current">
							4×4×4 LED cube
						</SectionLink>
						. Drag to turn it.
					</>
				}
				className="flex w-full flex-1 flex-col"
			>
				<div className="relative aspect-square min-h-0 flex-1 lg:aspect-auto lg:min-h-72">{canvas}</div>
			</DemoFrame>
		);
	}

	return (
		<DemoFrame
			label="4×4×4 LED cube · Arduino"
			paused={paused}
			onToggle={toggle}
			controls={
				<span className="mr-1 font-mono text-xs tabular-nums text-neutral-500 dark:text-neutral-400">
					frame {String(index + 1).padStart(3, '0')} / {LED_FRAMES.length}
				</span>
			}
			caption="64 LEDs · 128 frames · drag to turn"
		>
			{canvas}
		</DemoFrame>
	);
}
