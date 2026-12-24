import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { TEXT_LINK } from '../Section';
import DemoFrame, { Captions } from './Frame';
import { palette, useDemo } from './shared';

// The game itself (snake/multisnake.cpp, compiled to WebAssembly), with two bots pressing the keys.
// On the project card it can also be slowed down: each move's cells are drawn one at a time, in the order the C++ sends them.

const SIZE = 15;
const TICK = 0.16; // seconds per move
const STEP = 0.3; // seconds per cell when slowed down
const MOVE = 3; // but no longer than this for all of a move's cells: a long snake that dies has a lot of them
const BEAT = 0.6; // and the wait on the last cell before the next move
const RESTART = 900; // moves before a fresh game, so the snakes never fill the grid
const EDGE = 0.5; // how much of the far side shows beyond each edge, in cells
const LUCK = 3; // how random the bots are: above 2, they sometimes step away from what they are after
const SOURCE = 'https://github.com/Ruel-Sinha/ruelsinha/blob/main/snake/multisnake.cpp';

const code = (c) => c.charCodeAt(0);
// Cell colours, the same as on the game's own page (components/Multisnake.jsx): [fill, border].
const COLORS = {
	[-1]: ['#404040', '#575757'],
	0: ['#000000', '#1f1f1f'],
	1: ['#7cfc00', '#8cfc1f'],
	2: ['#ff1493', '#ff30a0'],
	[code('w')]: ['#2e8b57', '#47996b'],
	[code('q')]: ['#9400d3', '#a11fd8'],
	[code('a')]: ['#ff0000', '#ff1f1f'],
	[code('d')]: ['#ffffff', '#e0e0e0'],
	[code('f')]: ['#87cefa', '#95d4fb'],
};
const FROZEN = COLORS[code('f')];
const APPLES = [code('a'), code('d'), code('f')];
const WEAK = [code('w'), code('q')]; // player 1's and player 2's weak part
const KEY = [
	['a', 'apple'],
	['d', 'cut'],
	['f', 'freeze'],
];
const TABS = [
	['steps', 'Cell by cell'],
	['game', 'Game'],
];
const CAPTIONS = {
	steps: 'The ordered array of updated cells passed to React each frame.',
};

const MOVES = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
const KEYS = [
	{ u: 'ArrowUp', d: 'ArrowDown', l: 'ArrowLeft', r: 'ArrowRight' },
	{ u: 'w', d: 's', l: 'a', r: 'd' },
];

const wrap = (n) => (n + SIZE) % SIZE;
// Distance on a grid whose edges join up, as the game's do.
const gap = (a, b) => Math.min(Math.abs(a - b), SIZE - Math.abs(a - b));

const headOf = (board, player) => board.find((c) => c.elem === player + 1 && c.dir !== 0);
// The cell next to `c` in a direction.
const ahead = (c, dir) => ({ x: wrap(c.x + MOVES[dir][0]), y: wrap(c.y + MOVES[dir][1]) });

// A simple player: goes for the nearest apple or the other snake's weak part, or while the other snake is frozen,
// for the cell in front of its head. It looks one move ahead, and never picks a cell with a snake in it if it has a choice.
// Returns 'u', 'd', 'l' or 'r'.
function choose(board, player, frozen) {
	const head = headOf(board, player);
	const other = headOf(board, 1 - player);
	const targets = frozen[1 - player]
		? [ahead(other, String.fromCharCode(other.dir))]
		: board.filter((c) => APPLES.includes(c.elem) || c.elem === WEAK[1 - player]);

	let best = null;
	let bestScore = -Infinity;
	for (const dir of Object.keys(MOVES)) {
		const { x, y } = ahead(head, dir);
		// Chance, with a small preference for going straight on.
		let score = Math.random() * LUCK + (code(dir) === head.dir ? 0.3 : 0);
		if ([1, 2, WEAK[player]].includes(board[y * SIZE + x].elem)) score -= 1000;
		if (targets.length) score -= Math.min(...targets.map((t) => gap(t.x, x) + gap(t.y, y)));
		if (score > bestScore) [best, bestScore] = [dir, score];
	}
	return best;
}

// The size of a cell on a board `side` pixels square, which has room around it for EDGE.
const cellSize = (side) => side / (SIZE + 2 * EDGE);

// The board, `side` pixels square, with a dimmed copy of the far side's cells around it:
// what leaves by one edge comes back in by the other.
function drawGame(ctx, side, board, frozen) {
	const cell = cellSize(side);
	const square = (c, col, row) => {
		const [fill, border] = c.elem > 0 && c.elem < 3 && frozen[c.elem - 1] ? FROZEN : (COLORS[c.elem] ?? COLORS[0]);
		const [x, y] = [col * cell, row * cell];
		ctx.fillStyle = border;
		ctx.fillRect(x, y, cell + 0.5, cell + 0.5);
		ctx.fillStyle = fill;
		ctx.fillRect(x + cell / 8, y + cell / 8, cell * 0.75, cell * 0.75);
		if (c.dir !== 0) {
			// Two eyes, facing the way the head is going.
			const [dx, dy] = MOVES[String.fromCharCode(c.dir)] ?? [1, 0];
			ctx.fillStyle = '#000';
			for (const eye of [-1, 1]) {
				ctx.beginPath();
				ctx.arc(x + cell / 2 + dx * cell * 0.17 - dy * eye * cell * 0.17, y + cell / 2 + dy * cell * 0.17 + dx * eye * cell * 0.17, cell * 0.1, 0, Math.PI * 2);
				ctx.fill();
			}
		}
	};
	const beyond = (at) => (at === 0 ? [0, SIZE] : at === SIZE - 1 ? [0, -SIZE] : [0]);

	ctx.save();
	ctx.beginPath();
	ctx.rect(0, 0, side, side);
	ctx.clip();
	ctx.fillStyle = '#000';
	ctx.fillRect(0, 0, side, side);
	ctx.translate(EDGE * cell, EDGE * cell);
	for (const c of board) square(c, c.x, c.y);
	ctx.globalAlpha = 0.3;
	for (const c of board) {
		for (const dx of beyond(c.x)) for (const dy of beyond(c.y)) if (dx || dy) square(c, c.x + dx, c.y + dy);
	}
	ctx.restore();
}

export default function SnakeLive({ hero = false }) {
	const canvasRef = useRef(null);
	const game = useRef(null);
	const board = useRef([]);
	// `queue` is the current move's cells from the C++, and `at` how many of them are drawn.
	const state = useRef({ moves: 0, due: 0, frozen: [false, false], queue: [], at: 0, step: 0, stepDue: 0 });
	const [view, setView] = useState(hero ? 'game' : 'steps');
	const [failed, setFailed] = useState(false);

	const put = (cell) => {
		board.current[cell.y * SIZE + cell.x] = cell;
	};

	const start = (g) => {
		board.current = Array(SIZE * SIZE);
		for (const cell of g.getUpdated(g.play(SIZE))) put(cell);
		Object.assign(state.current, { moves: 0, frozen: [false, false], queue: [], at: 0 });
	};

	// One move of the game: the bots press their keys, and the C++ hands back the cells it changed, in order.
	const move = (g) => {
		const s = state.current;
		if (s.moves >= RESTART) {
			g.clean();
			start(g);
		}
		// Only one of the bots, picked at random, turns on the first move. If both did, they would nearly always crash
		// on the apple in the middle.
		const players = s.moves ? [0, 1] : [Math.random() < 0.5 ? 0 : 1];
		for (const player of players) g.handleEvent(KEYS[player][choose(board.current, player, s.frozen)]);
		const cells = g.getUpdated(g.loop());
		s.frozen = [g.getState(1) > 0, g.getState(2) > 0];
		s.moves++;
		return cells;
	};

	const { paused, toggle, redraw } = useDemo(canvasRef, (ctx, width, height, t) => {
		const g = game.current;
		const s = state.current;
		if (g && view === 'game') {
			// Finish a slowed-down move first. Then one move per tick; after a pause or a hidden tab, don't try to catch up.
			for (const cell of s.queue.splice(0)) put(cell);
			if (t >= s.due) {
				s.due = Math.max(s.due + TICK, t - TICK);
				// In order: when a cell comes twice in one move, the later one is how it ends up.
				for (const cell of move(g)) put(cell);
			}
		} else if (g) {
			if (s.at >= s.queue.length && t >= s.due) {
				s.queue = move(g);
				s.at = 0;
				s.step = Math.min(STEP, MOVE / s.queue.length);
				s.stepDue = t;
			}
			if (t - s.stepDue > 0.5) s.stepDue = t;
			while (s.at < s.queue.length && t >= s.stepDue) {
				put(s.queue[s.at++]);
				s.stepDue += s.step;
				if (s.at === s.queue.length) s.due = t + BEAT;
			}
		}

		ctx.clearRect(0, 0, width, height);
		if (hero) {
			drawGame(ctx, Math.min(width, height), board.current, s.frozen);
			return;
		}

		// The board, with room under it for the move's cells in a row.
		const side = Math.min(width, height / 1.1);
		ctx.save();
		ctx.translate((width - side) / 2, 0);
		drawGame(ctx, side, board.current, s.frozen);
		if (view === 'steps' && s.queue.length) {
			const p = palette();
			const cell = cellSize(side);
			const size = Math.min((height - side) * 0.55, side / Math.max(s.queue.length, 18));
			const left = (side - size * s.queue.length) / 2;
			const top = side + (height - side - size) / 2;
			// The row: the cells still to draw are bright, the one being drawn is outlined, here and on the board.
			s.queue.forEach((c, i) => {
				ctx.globalAlpha = i < s.at - 1 ? 0.22 : 1;
				ctx.fillStyle = c.elem === 0 ? '#1f1f1f' : (COLORS[c.elem] ?? COLORS[0])[0];
				ctx.fillRect(left + i * size + size * 0.1, top, size * 0.8, size * 0.8);
				ctx.strokeStyle = p.faint;
				ctx.lineWidth = 1;
				ctx.strokeRect(left + i * size + size * 0.1, top, size * 0.8, size * 0.8);
			});
			ctx.globalAlpha = 1;
			const now = s.queue[s.at - 1];
			if (now) {
				ctx.lineWidth = 2;
				ctx.strokeStyle = p.ink;
				ctx.strokeRect(left + (s.at - 1) * size, top - size * 0.1, size, size);
				ctx.strokeStyle = '#fff';
				ctx.strokeRect((now.x + EDGE) * cell + 1, (now.y + EDGE) * cell + 1, cell - 2, cell - 2);
			}
		}
		ctx.restore();
	});

	// A paused board has to be drawn again when the tab changes.
	useEffect(() => {
		redraw();
		// eslint-disable-next-line react-hooks/exhaustive-deps -- redraw is new on every render
	}, [view]);

	// Load the game only here, in the browser, so the page itself does not wait for it.
	useEffect(() => {
		let cancelled = false;
		let loaded = null;
		import('../../../snake/build/multisnake.js')
			.then(({ default: createModule }) => createModule())
			.then((g) => {
				if (cancelled) return;
				loaded = g;
				start(g);
				game.current = g;
				redraw();
			})
			.catch(() => !cancelled && setFailed(true));
		return () => {
			cancelled = true;
			game.current = null;
			loaded?.clean();
		};
		// eslint-disable-next-line react-hooks/exhaustive-deps -- once, on mount
	}, []);

	if (hero) {
		return (
			<DemoFrame
				className="flex h-full flex-col"
				paused={paused}
				onToggle={toggle}
				caption={
					failed ? (
						'The game could not load here.'
					) : (
						<>
							<span className="mt-1 block">
								<a href={SOURCE} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
									C++ source file
									<ArrowUpRight className="h-4 w-4" />
								</a>
							</span>
						</>
					)
				}
			>
				<a href="/snake/" aria-label="Play Multiplayer Snake" className="block aspect-square w-full bg-black">
					<canvas ref={canvasRef} role="img" aria-label="A game of two-player Snake in progress" className="block h-full w-full" />
				</a>
			</DemoFrame>
		);
	}

	return (
		<DemoFrame
			tabs={TABS}
			tab={view}
			onTab={setView}
			paused={paused}
			onToggle={toggle}
			caption={
				failed ? (
					'The game could not load here.'
				) : (
					<>
						<Captions texts={CAPTIONS} show={view} />
						<span className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1">
							<span className="flex gap-x-3 text-xs text-neutral-600 dark:text-neutral-400">
								{KEY.map(([elem, name]) => (
									<span key={elem} className="inline-flex items-center gap-1.5">
										<span className="size-2.5 ring-1 ring-neutral-500/50" style={{ backgroundColor: COLORS[code(elem)][0] }} />
										{name}
									</span>
								))}
							</span>
							<a href="/snake/" className={`${TEXT_LINK} hidden [@media(hover:hover)]:inline-flex`}>
								<Play className="h-3.5 w-3.5" />
								Play it yourself
							</a>
						</span>
					</>
				)
			}
		>
			<canvas
				ref={canvasRef}
				role="img"
				aria-label={view === 'game' ? 'A game of two-player Snake in progress' : 'The same game slowed down, with each cell outlined as it is drawn'}
				className="mx-auto mt-3 block aspect-10/11 w-full max-w-72"
			/>
		</DemoFrame>
	);
}
