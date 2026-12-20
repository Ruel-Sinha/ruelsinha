import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { TEXT_LINK } from '../Section';
import DemoFrame from './Frame';
import { useDemo } from './shared';

// The real game (snake/multisnake.cpp, compiled to WebAssembly), playing by itself:
// this file draws its grid and, in place of the two keyboards, presses the keys for both players.
// Only the two simple players below are new; every rule and every move comes from the C++.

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
// What each apple does, shown under the board (see "apples" and "apple effects" in multisnake.cpp).
const LEGEND = [
	['a', 'grow'],
	['d', 'the other snake’s tail turns weak'],
	['f', 'the other snake freezes'],
];
const WEAK = [code('w'), code('q')]; // player 1's and player 2's weak part
const PLAYERS = [
	['green', '#5fc200'],
	['pink', '#ff1493'],
];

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

// `variant` is 'hero' at the top of the page (the board as wide as its column) or 'card' on the project card (a small board).
export default function SnakeLive({ variant = 'card' }) {
	const canvasRef = useRef(null);
	const game = useRef(null);
	const board = useRef([]);
	const state = useRef({ moves: 0, due: 0, frozen: [false, false] });
	const [scores, setScores] = useState([0, 0]);
	const [failed, setFailed] = useState(false);
	const [eaten, setEaten] = useState(null); // the apple just eaten and who ate it, for a moment

	const start = (g) => {
		board.current = Array(SIZE * SIZE);
		for (const cell of g.getUpdated(g.play(SIZE))) board.current[cell.y * SIZE + cell.x] = cell;
		state.current.moves = 0;
		setScores([0, 0]);
	};

	const { paused, toggle, redraw } = useDemo(canvasRef, (ctx, width, height, t) => {
		const g = game.current;
		const s = state.current;
		// One move of the real game per tick. After a pause or a hidden tab, don't try to catch up.
		if (g && t >= s.due) {
			s.due = Math.max(s.due + TICK, t - TICK);
			for (const player of [0, 1]) {
				const dir = choose(board.current, player);
				if (dir) g.handleEvent(KEYS[player][dir]);
			}
			for (const cell of g.getUpdated(g.loop())) {
				const index = cell.y * SIZE + cell.x;
				// A head arriving on an apple: the key under the board says which apple, and who ate it.
				const was = board.current[index]?.elem;
				if ((cell.elem === 1 || cell.elem === 2) && cell.dir !== 0 && APPLES.includes(was)) setEaten({ apple: was, player: cell.elem - 1, move: s.moves });
				board.current[index] = cell;
			}
			s.frozen = [g.getState(1) > 0, g.getState(2) > 0];
			const next = [g.getScore(1), g.getScore(2)];
			setScores((old) => (old[0] === next[0] && old[1] === next[1] ? old : next));
			if (++s.moves >= RESTART) {
				g.clean();
				start(g);
			}
		}

		const cell = Math.min(width, height) / SIZE;
		ctx.fillStyle = '#000';
		ctx.fillRect(0, 0, width, height);
		for (const c of board.current) {
			if (!c) continue;
			const frozen = (c.elem === 1 && s.frozen[0]) || (c.elem === 2 && s.frozen[1]);
			const [fill, border] = frozen ? FROZEN : (COLORS[c.elem] ?? COLORS[0]);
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
	});

	// The note beside the key goes again after a moment.
	useEffect(() => {
		if (!eaten) return undefined;
		const timer = setTimeout(() => setEaten(null), 2600);
		return () => clearTimeout(timer);
	}, [eaten]);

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

	const hero = variant === 'hero';

	const canvas = <canvas ref={canvasRef} role="img" aria-label="A game of two-player Snake in progress" className={`aspect-square bg-black ${hero ? 'absolute inset-y-0 left-1/2 h-full max-w-full -translate-x-1/2' : 'mx-auto block w-56 max-w-full'}`} />;
	// What each apple does. On a card it sits beside the board; at the top of the page, under it.
	const legend = (
		<ul className={`text-xs text-neutral-600 dark:text-neutral-400 ${hero ? 'mt-2 flex flex-wrap gap-x-4 gap-y-1' : 'flex min-w-0 flex-1 flex-wrap content-start gap-x-4 gap-y-2 p-3 @[22rem]:flex-col @[22rem]:flex-nowrap'}`}>
			{!hero && <li className="w-full font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">Apples</li>}
			{LEGEND.map(([elem, effect]) => {
				const now = eaten?.apple === code(elem);
				return (
					<li key={elem} className={`flex items-start gap-1.5 transition-colors ${now ? 'text-neutral-900 dark:text-white' : ''}`}>
						<span className="mt-0.5 size-3 shrink-0 border-2 ring-1 ring-neutral-500/40" style={{ backgroundColor: COLORS[code(elem)][0], borderColor: COLORS[code(elem)][1] }} />
						<span>
							{effect}{' '}
							{/* The note's room is kept on every row (the unseen words), so nothing moves when it appears. */}
							<span className="relative inline-block whitespace-nowrap font-semibold">
								<span aria-hidden className="invisible">
									← green ate it
								</span>
								{now && (
									<span className="absolute left-0 top-0" style={{ color: PLAYERS[eaten.player][1] }}>
										← {PLAYERS[eaten.player][0]} ate it
									</span>
								)}
							</span>
						</span>
					</li>
				);
			})}
		</ul>
	);

	return (
		<DemoFrame
			label="Two-player Snake · live"
			paused={paused}
			onToggle={toggle}
			controls={
				<span aria-label={`Score: green ${scores[0]}, pink ${scores[1]}`} className="mr-1 flex items-center gap-2 font-mono text-sm font-bold tabular-nums">
					<span style={{ color: PLAYERS[0][1] }}>{scores[0]}</span>
					<span className="text-neutral-400">:</span>
					<span style={{ color: PLAYERS[1][1] }}>{scores[1]}</span>
				</span>
			}
			caption={
				failed ? (
					'The game could not load here.'
				) : (
					<>
						My C++ game, running here as WebAssembly. Two simple bots are playing.
						{hero && legend}
						<span className="mt-2 flex flex-wrap gap-x-5 gap-y-1">
							<a href="/snake/" className={`${TEXT_LINK} hidden [@media(hover:hover)]:inline-flex`}>
								<Play className="h-3.5 w-3.5" />
								Play it yourself
							</a>
							{/* The card has its own link to the source. */}
							{hero && (
								<a href={SOURCE} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
									C++ source
									<ArrowUpRight className="h-4 w-4" />
								</a>
							)}
						</span>
					</>
				)
			}
			className={hero ? 'flex w-full flex-1 flex-col' : ''}
		>
			{hero ? (
				// The frame is as tall as the text beside it (square on a phone), and the board fills its height, in the middle of the black.
				<div className="relative aspect-square min-h-0 flex-1 bg-black lg:aspect-auto lg:min-h-56">{canvas}</div>
			) : (
				// The board is kept small on a card, with the legend beside it when there is room.
				<div className="flex flex-col @[22rem]:flex-row">
					<div className="shrink-0 bg-black">{canvas}</div>
					{legend}
				</div>
			)}
		</DemoFrame>
	);
}
