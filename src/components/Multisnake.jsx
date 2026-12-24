import { memo, useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import createModule from '../../snake/build/multisnake.js';

// The game is snake/multisnake.cpp, compiled to WebAssembly with `npm run build:snake`.
// This page draws its grid, passes it the key presses and calls its loop() once per tick.

const SIZES = Array.from({ length: 11 }, (_, i) => 5 + 2 * i); // odd, 5 to 25
const TICK = 250; // ms per move
const KEYS = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'w', 'a', 's', 'd'];

// Cell colours from multisnake.py, by `elem` (see Cell in multisnake.cpp): [fill, border].
// Each border is a slightly lighter shade of its fill (darker for white).
const code = (c) => c.charCodeAt(0);
const COLORS = {
	[-1]: ['#404040', '#575757'], // spawn point (gray25)
	0: ['#000000', '#1f1f1f'], // empty
	1: ['#7cfc00', '#8cfc1f'], // player 1 (lawn green)
	2: ['#ff1493', '#ff30a0'], // player 2 (deep pink)
	[code('w')]: ['#2e8b57', '#47996b'], // player 1's weak part (sea green)
	[code('q')]: ['#9400d3', '#a11fd8'], // player 2's weak part (dark violet)
	[code('a')]: ['#ff0000', '#ff1f1f'], // apple
	[code('d')]: ['#ffffff', '#e0e0e0'], // diamond apple: weakens the other snake
	[code('f')]: ['#87cefa', '#95d4fb'], // freeze apple: freezes the other snake
};
const FROZEN = COLORS[code('f')];
const PANEL = 'border-4 border-[#1f1f1f] bg-black text-neutral-200';
const SOURCE = 'https://github.com/Ruel-Sinha/ruelsinha/blob/main/snake/multisnake.cpp';

// The three apples, named under the board.
const APPLES = [
	['a', 'apple'],
	['d', 'cut'],
	['f', 'freeze'],
];

// Eyes face the way the head is going.
const ROTATE = { [code('r')]: 0, [code('d')]: 90, [code('l')]: 180, [code('u')]: 270 };

// One copy of the game per page (React's development mode mounts components twice).
let loading;
const loadGame = () => (loading ??= createModule());

// Puts updated cells ({x, y, elem, dir}) into a board.
const place = (board, cells, size) => {
	for (const cell of cells) board[cell.y * size + cell.x] = cell;
	return board;
};

// Phones and tablets: no keyboard to play with.
const MOBILE = window.matchMedia('(hover: none) and (pointer: coarse)').matches;
const SECTION = 'flex min-h-[calc(100dvh_-_4rem)] items-center justify-center px-4 py-8';

export default function Multisnake() {
	if (!MOBILE) return <Game />;
	return (
		<section className={SECTION}>
			<h1 className="sr-only">Multiplayer Snake</h1>
			<div className="text-center">
				<p className="text-lg text-neutral-700 dark:text-neutral-300">Sorry, this game is not playable on mobile yet.</p>
				<Built className="mt-3" />
			</div>
		</section>
	);
}

function Game() {
	const [game, setGame] = useState(null);
	const [size, setSize] = useState(15);
	const [board, setBoard] = useState([]);
	const [scores, setScores] = useState([0, 0]);
	const [frozen, setFrozen] = useState([false, false]);
	const [running, setRunning] = useState(false);
	const [picking, setPicking] = useState(false);
	const queues = useRef([[], []]); // key presses waiting for a tick, for players 1 and 2
	const across = Math.sqrt(board.length); // cells across the board on show: when the size changes, the new board comes a moment later

	useEffect(() => {
		let cancelled = false;
		loadGame().then((g) => !cancelled && setGame(g));
		return () => {
			cancelled = true;
		};
	}, []);

	// A new game for each size. It waits for a key press to start.
	useEffect(() => {
		if (!game) return;
		const cells = game.getUpdated(game.play(size));
		setBoard(place(Array(size * size), cells, size));
		setScores([0, 0]);
		setFrozen([false, false]);
		queues.current = [[], []];
		return () => game.clean();
	}, [game, size]);

	// One move per tick while playing, using each player's next queued key.
	useEffect(() => {
		if (!running) return;
		const id = setInterval(() => {
			for (const queue of queues.current) if (queue.length) game.handleEvent(queue.shift());
			const cells = game.getUpdated(game.loop());
			setBoard((b) => place([...b], cells, size));
			setScores([game.getScore(1), game.getScore(2)]);
			setFrozen([game.getState(1) > 0, game.getState(2) > 0]);
		}, TICK);
		return () => clearInterval(id);
	}, [game, size, running]);

	// Arrow keys steer player 1 and WASD player 2. The first press starts the game.
	// Presses are queued (up to 3 per player), so quick turns between ticks aren't lost.
	useEffect(() => {
		if (!game || picking) return;
		const onKeyDown = (e) => {
			const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
			if (!KEYS.includes(key) || e.ctrlKey || e.metaKey || e.altKey) return;
			e.preventDefault();
			const queue = queues.current[key.startsWith('Arrow') ? 0 : 1];
			if (queue.length < 3 && queue.at(-1) !== key) queue.push(key);
			setRunning(true);
		};
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [game, picking]);

	// Pause when the window loses focus.
	useEffect(() => {
		const pause = () => setRunning(false);
		window.addEventListener('blur', pause);
		return () => window.removeEventListener('blur', pause);
	}, []);

	const changeSize = (s) => {
		setRunning(false);
		setSize(s);
	};
	const openPicker = (open) => {
		if (open) setRunning(false);
		setPicking(open);
	};

	return (
		<section className={SECTION}>
			<h1 className="sr-only">Multiplayer Snake</h1>
			<div className="flex w-(--board) flex-col gap-3 [--board:max(16rem,min(40rem,calc(100vw-2rem),calc(100dvh-21rem)))]">
				<div className="flex justify-between gap-3">
					<Score player={2} keys="W A S D" score={scores[1]} />
					<Score player={1} keys="↑ ← ↓ →" score={scores[0]} mirrored />
				</div>

				{/* Around the board is a ring of dimmed cells from the far side, half of each cut off by the frame:
				    what leaves by one edge comes back in by the other. */}
				<div role="img" aria-label={`The ${size} by ${size} game grid`} className="@container aspect-square overflow-hidden bg-black">
					<div
						className="-m-[calc(var(--cell)/2)] grid"
						style={{ '--cell': `calc(100cqw / ${across + 1})`, gridTemplateColumns: `repeat(${across + 2}, var(--cell))`, gridAutoRows: 'var(--cell)' }}
					>
						{Array.from({ length: board.length && (across + 2) ** 2 }, (_, i) => {
							const [x, y] = [(i % (across + 2)) - 1, Math.floor(i / (across + 2)) - 1];
							const cell = board[((y + across) % across) * across + ((x + across) % across)];
							const inside = cell.x === x && cell.y === y;
							return <Square key={i} cell={cell} dim={!inside} frozen={(cell.elem === 1 && frozen[0]) || (cell.elem === 2 && frozen[1])} />;
						})}
					</div>
				</div>

				<div className="flex items-center justify-between gap-3">
					<div className="flex flex-col gap-1 text-sm">
						{
              !game ? 'Loading…' : !running &&
              <p aria-live="polite" className="min-h-5 text-neutral-500 dark:text-neutral-400">
                Press an arrow key or W A S D to start.
              </p>
            }
						<a href="/assets/projects/multisnake.py" download className="w-fit text-neutral-600 hover:underline underline-offset-4 hover:text-neutral-900 dark:text-neutral-300 dark:hover:text-white">
							Download original version (2025)
						</a>
					</div>
					<SizePicker size={size} onChange={changeSize} open={picking} setOpen={openPicker} />
				</div>

				<ul className="flex flex-wrap gap-x-5 gap-y-1 text-sm text-neutral-600 dark:text-neutral-400">
					{APPLES.map(([elem, name]) => (
						<li key={elem} className="flex items-center gap-2">
							<span className="size-4 shrink-0 border-2 ring-1 ring-neutral-500/40" style={{ backgroundColor: COLORS[code(elem)][0], borderColor: COLORS[code(elem)][1] }} />
							{name}
						</li>
					))}
				</ul>
			</div>
		</section>
	);
}

// How the game is built, with a link to the C++ source.
function Built({ className = '' }) {
	return (
		<p className={`text-sm text-neutral-600 dark:text-neutral-400 ${className}`}>
			Written in C++ and compiled to WebAssembly with Emscripten.{' '}
			<a href={SOURCE} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-neutral-900 dark:hover:text-white">
				Source
			</a>
		</p>
	);
}

// A cell: a square with a thick border, and eyes on a head.
// With `memo`, a move only renders the cells that the C++ updated: the others are still the same objects.
const Square = memo(function Square({ cell, dim, frozen }) {
	const [fill, border] = frozen ? FROZEN : COLORS[cell.elem];
	return (
		<div className={`relative border-solid [border-width:calc(var(--cell)/8)] ${dim ? 'opacity-30' : ''}`} style={{ backgroundColor: fill, borderColor: border }}>
			{cell.dir !== 0 && (
				<span className="absolute inset-0" style={{ rotate: `${ROTATE[cell.dir]}deg` }}>
					<span className="absolute left-[56%] top-[22%] size-[22%] rounded-full bg-black" />
					<span className="absolute left-[56%] top-[56%] size-[22%] rounded-full bg-black" />
				</span>
			)}
		</div>
	);
});

// A player's score, with their colour and keys. The right one is mirrored.
function Score({ player, keys, score, mirrored }) {
	const [fill, border] = COLORS[player];
	return (
		<div className={`flex items-center gap-3 px-3 py-1.5 ${PANEL} ${mirrored ? 'flex-row-reverse' : ''}`}>
			<span className="size-6 shrink-0 border-4" style={{ backgroundColor: fill, borderColor: border }} />
			<span className="text-sm whitespace-nowrap text-neutral-400">{keys}</span>
			<span className="sr-only">Player {player} score:</span>
			<span className="min-w-[2ch] font-mono text-3xl leading-none font-bold tabular-nums" style={{ color: fill }}>
				{score}
			</span>
		</div>
	);
}

// The grid size: a button that opens a list of sizes above it. Picking one starts a new game.
function SizePicker({ size, onChange, open, setOpen }) {
	const buttonRef = useRef(null);
	const listRef = useRef(null);
	const [active, setActive] = useState(0);

	// Opening highlights the current size and moves the keyboard focus to the list.
	useEffect(() => {
		if (!open) return;
		setActive(SIZES.indexOf(size));
		listRef.current.focus();
	}, [open, size]);

	// Clicking anywhere else closes it.
	useEffect(() => {
		if (!open) return;
		const onPointerDown = (e) => !e.target.closest('[data-size-picker]') && setOpen(false);
		document.addEventListener('pointerdown', onPointerDown);
		return () => document.removeEventListener('pointerdown', onPointerDown);
	}, [open, setOpen]);

	const close = () => {
		setOpen(false);
		buttonRef.current.focus();
	};
	const choose = (s) => {
		close();
		if (s !== size) onChange(s);
	};

	const onKeyDown = (e) => {
		const moves = { ArrowDown: 1, ArrowUp: -1, Home: -SIZES.length, End: SIZES.length };
		if (e.key in moves) setActive((a) => Math.min(SIZES.length - 1, Math.max(0, a + moves[e.key])));
		else if (e.key === 'Enter' || e.key === ' ') choose(SIZES[active]);
		else if (e.key === 'Escape') close();
		else if (e.key === 'Tab') setOpen(false);
		else return;
		if (e.key !== 'Tab') e.preventDefault();
	};

	return (
		<div data-size-picker className="relative shrink-0">
			<button
				ref={buttonRef}
				type="button"
				onClick={() => setOpen(!open)}
				aria-haspopup="listbox"
				aria-expanded={open}
				aria-label={`Grid size: ${size} by ${size}`}
				className={`flex cursor-pointer items-center gap-2 px-3 py-1.5 font-mono text-sm transition-colors outline-offset-2 hover:border-[#333] focus-visible:outline-2 focus-visible:outline-neutral-500 ${PANEL}`}
			>
				{size} × {size}
				<ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
			</button>

			{open && (
				<ul
					ref={listRef}
					role="listbox"
					tabIndex={-1}
					aria-label="Grid size"
					aria-activedescendant={`size-${SIZES[active]}`}
					onKeyDown={onKeyDown}
					className={`absolute right-0 bottom-full z-10 mb-2 w-full py-1 font-mono text-sm outline-none ${PANEL}`}
				>
					{SIZES.map((s, i) => (
						<li
							key={s}
							id={`size-${s}`}
							role="option"
							aria-selected={s === size}
							onPointerEnter={() => setActive(i)}
							onClick={() => choose(s)}
							className={`cursor-pointer px-3 py-1 ${i === active ? 'bg-[#1f1f1f]' : ''} ${s === size ? 'text-[#7cfc00]' : ''}`}
						>
							{s} × {s}
						</li>
					))}
				</ul>
			)}
		</div>
	);
}
