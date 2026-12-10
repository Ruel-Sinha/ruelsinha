// A thin snake that wanders along the background dots inside an area of the page (the link to the snake game).
// It is drawn on the background canvas (components/Background.jsx). Positions are dot columns and rows
// counted from the area's first dot, so the snake stays in the area when the page scrolls.

const LENGTH = 9; // dots
const STEP_MS = 250; // time to move one dot
const TURN_CHANCE = 1 / 5; // per move
const HIDDEN_MS = 600; // after running into itself, before it starts again in the middle
const WIDTH = 12; // px
const DIRS = [
	[1, 0],
	[0, 1],
	[-1, 0],
	[0, -1],
]; // right, down, left, up

export function createDotSnake(spacing) {
	let body = []; // [column, row] from tail to head
	let dir = 0;
	let next = null; // the dot the head is moving to
	let moved = 0; // when the head reached its current dot
	let hiddenUntil = 0;

	const fits = ([c, r], cols, rows) => c >= 0 && r >= 0 && c < cols && r < rows;

	// Usually straight on, sometimes a turn, and always a turn at the edge.
	const choose = (cols, rows) => {
		const [c, r] = body.at(-1);
		const turns = Math.random() < 0.5 ? [(dir + 1) % 4, (dir + 3) % 4] : [(dir + 3) % 4, (dir + 1) % 4];
		const order = Math.random() < TURN_CHANCE ? [...turns, dir] : [dir, ...turns];
		dir = order.find((d) => fits([c + DIRS[d][0], r + DIRS[d][1]], cols, rows)) ?? dir;
		next = [c + DIRS[dir][0], r + DIRS[dir][1]];
	};

	// A straight snake in the middle, heading right.
	const reset = (cols, rows, now) => {
		const length = Math.min(LENGTH, cols - 2);
		const start = Math.floor((cols - length) / 2);
		const row = Math.floor(rows / 2);
		body = Array.from({ length }, (_, i) => [start + i, row]);
		dir = 0;
		moved = now;
		choose(cols, rows);
	};

	const step = (cols, rows) => {
		body.push(next);
		body.shift();
		moved += STEP_MS;
		const [c, r] = body.at(-1);
		if (body.slice(0, -1).some(([bc, br]) => bc === c && br === r)) {
			body = [];
			hiddenUntil = moved + HIDDEN_MS;
		} else {
			choose(cols, rows);
		}
	};

	// Draws the snake in `rect` (the area's position on screen) at time `now`, moving it on first.
	// `glow` adds a pulsing red glow, like the one behind the first skill's logo in Skills.jsx.
	return function draw(ctx, rect, now, color, eyeColor, glow) {
		const cols = Math.floor(rect.width / spacing);
		const rows = Math.floor(rect.height / spacing);
		if (cols < 4 || rows < 4 || now < hiddenUntil) return;
		if (!body.length || !body.every((p) => fits(p, cols, rows)) || !fits(next, cols, rows)) reset(cols, rows, now);

		if (now - moved > 10 * STEP_MS) moved = now; // after the tab was in the background
		while (now - moved >= STEP_MS && body.length) step(cols, rows);
		if (!body.length) return;

		// The first dot inside the area, on the same grid as the background dots.
		const left = spacing / 2 + Math.ceil((rect.left - spacing / 2) / spacing) * spacing;
		const top = spacing / 2 + Math.ceil((rect.top - spacing / 2) / spacing) * spacing;
		const at = ([c, r]) => [left + c * spacing, top + r * spacing];
		const between = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];

		// Part of the way to the next dot: the head moves towards it and the tail follows.
		const t = (now - moved) / STEP_MS;
		const points = body.map(at);
		const tail = between(points[0], points[1], t);
		const head = between(points.at(-1), at(next), t);

		ctx.strokeStyle = color;
		ctx.lineWidth = WIDTH;
		ctx.lineCap = 'round';
		ctx.lineJoin = 'round';
		ctx.beginPath();
		ctx.moveTo(...tail);
		points.slice(1).forEach((p) => ctx.lineTo(...p));
		ctx.lineTo(...head);
		if (glow) {
			ctx.shadowColor = `rgb(239 68 68 / ${0.9 * (0.75 + 0.25 * Math.cos((now / 2000) * 2 * Math.PI))})`;
			ctx.shadowBlur = 20;
		}
		ctx.stroke();
		ctx.shadowBlur = 0;

		// Two eyes, side by side across the head.
		const [dx, dy] = DIRS[dir];
		ctx.fillStyle = eyeColor;
		for (const side of [-1, 1]) {
			ctx.beginPath();
			ctx.arc(head[0] - dy * side * WIDTH * 0.27, head[1] + dx * side * WIDTH * 0.27, WIDTH * 0.2, 0, Math.PI * 2);
			ctx.fill();
		}
	};
}
