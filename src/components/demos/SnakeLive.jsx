import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { TEXT_LINK } from '../Section';
import DemoFrame, { DemoButton } from './Frame';
import { useDemo } from './shared';

// The game itself (snake/multisnake.cpp, compiled to WebAssembly), with two bots pressing the keys.
// It is drawn either as the game or as its data: each snake as its linked list, head to tail.

const SIZE = 15;
const TICK = 0.16; // seconds per move
const RESTART = 900; // moves before a fresh game, so the snakes never fill the grid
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
const KEY = [
	['a', 'apple'],
	['d', 'cut'],
	['f', 'freeze'],
];
const WEAK = [code('w'), code('q')]; // player 1's and player 2's weak part
// Which snake a cell belongs to (1 or 2), or 0.
const owner = (elem) => (elem === 1 || elem === WEAK[0] ? 1 : elem === 2 || elem === WEAK[1] ? 2 : 0);

const MOVES = { u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] };
const BACK = { u: 'd', d: 'u', l: 'r', r: 'l' };
const KEYS = [
	{ u: 'ArrowUp', d: 'ArrowDown', l: 'ArrowLeft', r: 'ArrowRight' },
	{ u: 'w', d: 's', l: 'a', r: 'd' },
];

const wrap = (n) => (n + SIZE) % SIZE;
// Distance on a grid whose edges join up, as the game's do.
const gap = (a, b) => Math.min(Math.abs(a - b), SIZE - Math.abs(a - b));

// How many empty cells can be reached from (x, y), up to `limit`: a move into a small pocket is a trap.
function room(board, x, y, limit) {
	const seen = new Set([y * SIZE + x]);
	const queue = [[x, y]];
	while (queue.length && seen.size < limit) {
		const [cx, cy] = queue.shift();
		for (const [dx, dy] of Object.values(MOVES)) {
			const [nx, ny] = [wrap(cx + dx), wrap(cy + dy)];
			const i = ny * SIZE + nx;
			const elem = board[i]?.elem;
			if (!seen.has(i) && elem !== 1 && elem !== 2) {
				seen.add(i);
				queue.push([nx, ny]);
			}
		}
	}
	return seen.size;
}

// A simple player: head for the nearest apple (or the other snake's weak part), without running
// into a snake or into a pocket it cannot get out of. Returns 'u', 'd', 'l' or 'r', or null to carry on.
function choose(board, player) {
	const head = board.find((c) => c && c.elem === player + 1 && c.dir !== 0);
	if (!head) return null;
	const heading = String.fromCharCode(head.dir);
	const targets = board.filter((c) => c && (APPLES.includes(c.elem) || c.elem === WEAK[1 - player]));
	const length = board.filter((c) => c && c.elem === player + 1).length;

	let best = null;
	let bestScore = -Infinity;
	for (const dir of Object.keys(MOVES)) {
		if (dir === BACK[heading]) continue;
		const [x, y] = [wrap(head.x + MOVES[dir][0]), wrap(head.y + MOVES[dir][1])];
		const elem = board[y * SIZE + x]?.elem;
		let score = Math.random() * 0.5 + (dir === heading ? 0.3 : 0);
		if (elem === 1 || elem === 2 || elem === WEAK[player]) score -= 1000;
		else if (room(board, x, y, length + 6) < length + 4) score -= 200;
		if (targets.length) score -= Math.min(...targets.map((t) => gap(t.x, x) + gap(t.y, y)));
		if (score > bestScore) [best, bestScore] = [dir, score];
	}
	return best === heading ? null : best;
}

const CAPTIONS = {
	game: 'The C++ game, running here as WebAssembly. Two bots are playing.',
	lists: 'Each snake is a linked list. Every move, the C++ walks it from head to tail and gives each node the cell of the one ahead.',
};

function drawGame(ctx, side, board, frozen) {
	const cell = side / SIZE;
	for (const c of board) {
		if (!c) continue;
		const [fill, border] = frozen[owner(c.elem) - 1] && c.elem < 3 ? FROZEN : (COLORS[c.elem] ?? COLORS[0]);
		const [x, y] = [c.x * cell, c.y * cell];
		ctx.fillStyle = border;
		ctx.fillRect(x, y, cell + 0.5, cell + 0.5);
		ctx.fillStyle = fill;
		ctx.fillRect(x + cell / 8, y + cell / 8, cell * 0.75, cell * 0.75);
		if (c.dir !== 0) {
			// Two eyes, facing the way the head is going.
			const [dx, dy] = MOVES[String.fromCharCode(c.dir)] ?? [1, 0];
			ctx.fillStyle = '#000';
			for (const side of [-1, 1]) {
				ctx.beginPath();
				ctx.arc(x + cell / 2 + dx * cell * 0.17 - dy * side * cell * 0.17, y + cell / 2 + dy * cell * 0.17 + dx * side * cell * 0.17, cell * 0.1, 0, Math.PI * 2);
				ctx.fill();
			}
		}
	}
}

// The same board as data: the grid as points, each snake as a chain of nodes from its head (the big one) to its tail.
// `walk[p]` is how far the C++ has got down snake p's list this move, from 0 to 1: the node it is on lights up.
function drawLists(ctx, side, board, chains, frozen, walk) {
	const cell = side / SIZE;
	const at = (c) => [(c.x + 0.5) * cell, (c.y + 0.5) * cell];

	for (const c of board) {
		if (!c || owner(c.elem)) continue;
		const [x, y] = at(c);
		if (APPLES.includes(c.elem)) {
			ctx.fillStyle = COLORS[c.elem][0];
			ctx.fillRect(x - cell * 0.2, y - cell * 0.2, cell * 0.4, cell * 0.4);
		} else {
			ctx.fillStyle = 'rgb(255 255 255 / 0.17)';
			ctx.beginPath();
			ctx.arc(x, y, Math.max(1, cell * 0.05), 0, Math.PI * 2);
			ctx.fill();
		}
	}

	chains.forEach((chain, p) => {
		const colour = frozen[p] ? FROZEN[0] : COLORS[p + 1][0];

		// The links. One that crosses an edge of the grid is drawn as two stubs.
		ctx.strokeStyle = colour;
		ctx.globalAlpha = 0.5;
		ctx.lineWidth = Math.max(1.5, cell * 0.1);
		ctx.lineCap = 'round';
		ctx.beginPath();
		for (let k = 0; k + 1 < chain.length; k++) {
			const [ax, ay] = at(chain[k]);
			const [bx, by] = at(chain[k + 1]);
			const [dx, dy] = [chain[k + 1].x - chain[k].x, chain[k + 1].y - chain[k].y];
			if (Math.abs(dx) + Math.abs(dy) === 1) {
				ctx.moveTo(ax, ay);
				ctx.lineTo(bx, by);
			} else {
				const [ux, uy] = [-Math.sign(dx), -Math.sign(dy)];
				ctx.moveTo(ax, ay);
				ctx.lineTo(ax + (ux * cell) / 2, ay + (uy * cell) / 2);
				ctx.moveTo(bx - (ux * cell) / 2, by - (uy * cell) / 2);
				ctx.lineTo(bx, by);
			}
		}
		ctx.stroke();
		ctx.globalAlpha = 1;

		chain.forEach((c, k) => {
			const [x, y] = at(c);
			const lit = Math.max(0, 1 - Math.abs(walk[p] * chain.length - k) / 1.5);
			const r = cell * (k === 0 ? 0.32 : 0.2) * (1 + 0.3 * lit);
			ctx.beginPath();
			ctx.arc(x, y, r, 0, Math.PI * 2);
			if (WEAK.includes(c.elem)) {
				// A weak node is hollow.
				ctx.lineWidth = Math.max(1, cell * 0.08);
				ctx.stroke();
			} else {
				ctx.fillStyle = colour;
				ctx.fill();
			}
			if (lit > 0) {
				ctx.fillStyle = `rgb(255 255 255 / ${0.9 * lit})`;
				ctx.beginPath();
				ctx.arc(x, y, r * 0.7, 0, Math.PI * 2);
				ctx.fill();
			}
		});
	});
}

// At the top of the page (`hero`) it is the game alone, as tall as the text beside it.
// On the project card it opens as the linked lists, with a switch to the game.
export default function SnakeLive({ hero = false }) {
	const canvasRef = useRef(null);
	const game = useRef(null);
	const board = useRef([]);
	const lists = useRef({ owner: [], age: [], count: 0, chains: [[], []], walked: [-1, -1] });
	const state = useRef({ moves: 0, due: 0, frozen: [false, false] });
	const [view, setView] = useState(hero ? 'game' : 'lists');
	const [failed, setFailed] = useState(false);

	// Takes in a cell from the C++. A cell becomes its snake's newest when it changes hands or a head arrives on it
	// (a head can move onto the cell its own tail has just left).
	const put = (cell) => {
		const l = lists.current;
		const i = cell.y * SIZE + cell.x;
		const who = owner(cell.elem);
		if (who !== l.owner[i] || (cell.dir !== 0 && !board.current[i]?.dir)) {
			l.owner[i] = who;
			l.age[i] = ++l.count;
		}
		board.current[i] = cell;
	};

	// Each snake's cells, head first. A snake's head is always its newest cell and its tail its oldest,
	// so sorting by age gives the order of its linked list.
	const link = () => {
		const l = lists.current;
		const index = (c) => c.y * SIZE + c.x;
		l.chains = [1, 2].map((who) => board.current.filter((c) => c && l.owner[index(c)] === who).sort((a, b) => l.age[index(b)] - l.age[index(a)]));
	};

	const start = (g) => {
		const l = lists.current;
		board.current = Array(SIZE * SIZE);
		l.owner = Array(SIZE * SIZE).fill(0);
		l.age = Array(SIZE * SIZE).fill(0);
		for (const cell of g.getUpdated(g.play(SIZE))) put(cell);
		// play() sends the whole grid row by row, not the snakes in order: age their cells from the tail up to the head.
		for (const who of [1, 2]) {
			const cells = board.current.filter((c) => owner(c.elem) === who);
			const head = cells.find((c) => c.dir !== 0);
			cells.sort((a, b) => Math.abs(b.x - head.x) - Math.abs(a.x - head.x));
			for (const c of cells) l.age[c.y * SIZE + c.x] = ++l.count;
		}
		link();
		state.current.moves = 0;
	};

	const { paused, toggle, redraw } = useDemo(canvasRef, (ctx, width, height, t) => {
		const g = game.current;
		const s = state.current;
		const l = lists.current;
		// One move of the game per tick. After a pause or a hidden tab, don't try to catch up.
		if (g && t >= s.due) {
			s.due = Math.max(s.due + TICK, t - TICK);
			for (const player of [0, 1]) {
				const dir = choose(board.current, player);
				if (dir) g.handleEvent(KEYS[player][dir]);
			}
			const heads = l.chains.map((chain) => chain[0]);
			// In order: when a cell comes twice in one move, the later one is how it ends up.
			for (const cell of g.getUpdated(g.loop())) put(cell);
			link();
			// A snake whose head moved was walked this move. A frozen one was skipped.
			l.chains.forEach((chain, p) => {
				if (chain[0] && (chain[0].x !== heads[p]?.x || chain[0].y !== heads[p]?.y)) l.walked[p] = t;
			});
			s.frozen = [g.getState(1) > 0, g.getState(2) > 0];
			if (++s.moves >= RESTART) {
				g.clean();
				start(g);
			}
		}

		// The board is a square in the middle of the canvas.
		const side = Math.min(width, height);
		ctx.fillStyle = '#000';
		ctx.fillRect(0, 0, width, height);
		ctx.save();
		ctx.translate((width - side) / 2, (height - side) / 2);
		if (view === 'game') drawGame(ctx, side, board.current, s.frozen);
		else drawLists(ctx, side, board.current, l.chains, s.frozen, l.walked.map((since) => (since < 0 ? 2 : (t - since) / TICK)));
		ctx.restore();
	});

	// A paused board has to be drawn again when the view changes.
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

	const label = view === 'game' ? 'A game of two-player Snake in progress' : 'The same game drawn as data: each snake is a chain of nodes from its head to its tail';
	const play = (
		<a href="/snake/" className={`${TEXT_LINK} hidden [@media(hover:hover)]:inline-flex`}>
			<Play className="h-3.5 w-3.5" />
			Play it yourself
		</a>
	);

	if (hero) {
		return (
			<DemoFrame
				paused={paused}
				onToggle={toggle}
				caption={
					failed ? (
						'The game could not load here.'
					) : (
						<>
							{CAPTIONS.game}
							<span className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
								{play}
								<a href={SOURCE} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
									C++ source
									<ArrowUpRight className="h-4 w-4" />
								</a>
							</span>
						</>
					)
				}
				className="flex w-full flex-1 flex-col"
			>
				{/* The frame is as tall as the text beside it (square on a phone). */}
				<div className="relative aspect-square min-h-0 flex-1 bg-black lg:aspect-auto lg:min-h-56">
					<canvas ref={canvasRef} role="img" aria-label={label} className="absolute inset-0 h-full w-full" />
				</div>
			</DemoFrame>
		);
	}

	return (
		<DemoFrame
			label="Two-player Snake · live"
			paused={paused}
			onToggle={toggle}
			controls={
				<>
					<DemoButton pressed={view === 'lists'} onClick={() => setView('lists')}>
						Linked lists
					</DemoButton>
					<DemoButton pressed={view === 'game'} onClick={() => setView('game')}>
						Game
					</DemoButton>
				</>
			}
			caption={
				failed ? (
					'The game could not load here.'
				) : (
					<>
						{/* Room for the longer of the two captions, so the card keeps its height when the view changes. */}
						<span className="block min-h-[4.9em] @[21rem]:min-h-[3.3em]">{CAPTIONS[view]}</span>
						<span className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-1">
							<span className="flex gap-x-3 text-xs text-neutral-600 dark:text-neutral-400">
								{KEY.map(([elem, name]) => (
									<span key={elem} className="inline-flex items-center gap-1.5">
										<span className="size-2.5 ring-1 ring-neutral-500/50" style={{ backgroundColor: COLORS[code(elem)][0] }} />
										{name}
									</span>
								))}
							</span>
							{play}
						</span>
					</>
				)
			}
		>
			<div className="bg-black">
				<canvas ref={canvasRef} role="img" aria-label={label} className="mx-auto block aspect-square w-full max-w-72 bg-black" />
			</div>
		</DemoFrame>
	);
}
