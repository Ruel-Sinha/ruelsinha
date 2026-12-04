import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring } from 'framer-motion';
import { SKILLS } from '../data';
import Section from './Section';

// Small, fixed offsets so items look scattered but never overlap or move between visits.
const SCATTER = [
	[0, -14],
	[10, 12],
	[-8, -4],
	[6, 18],
	[-12, -10],
	[8, 6],
];

// While a skill is dragged, skills within REPEL_RADIUS px of it are pushed away, up to REPEL_DISTANCE px.
// The dragged skill's centre on screen is shared through this context; it is null when nothing is dragged.
const REPEL_RADIUS = 150;
const REPEL_DISTANCE = 22;
const DragPoint = createContext(null);

// A language's code is typed out top to bottom: both bars sweep in together, speeding up as they go,
// then the top bar is typed, the indent guide grows down, the loop is typed, then the bottom bar.
// It all disappears at once when the language is left. Each step takes a number of "characters" of time.
const SWEEP = 130;
const GUIDE = 20;
const TYPE_SPEED = 0.3; // characters per millisecond

const length = (lines) => lines.reduce((sum, line) => sum + line.length + 1, 0);

function timeline({ top, loop, bottom }) {
	let at = 0;
	const step = (len) => {
		const s = { start: at, len };
		at += len;
		return s;
	};
	const t = { sweep: step(SWEEP), top: step(length(top)), guide: step(GUIDE), loop: step(length(loop)), bottom: step(length(bottom)) };
	return { ...t, total: at };
}

const LANGUAGES = Object.fromEntries(SKILLS.languages.map((l) => [l.name, { ...l.code, time: timeline(l.code) }]));

// How far through a step the typing is, from 0 to 1.
const progress = (n, { start, len }) => Math.min(1, Math.max(0, (n - start) / len));

// Types out the target language's code from the start. A new target starts over, and no target shows nothing.
// Returns the language on screen and how many characters of it are typed.
function useTypewriter(target) {
	const reduceMotion = useReducedMotion();
	const [typed, setTyped] = useState({ name: null, n: 0 });

	useEffect(() => {
		if (!target) return;
		const total = LANGUAGES[target].time.total;
		const start = performance.now();
		let frame;

		const tick = (now) => {
			const n = reduceMotion ? total : Math.min(total, (now - start) * TYPE_SPEED);
			setTyped({ name: target, n });
			if (n < total) frame = requestAnimationFrame(tick);
		};

		frame = requestAnimationFrame(tick);
		return () => {
			cancelAnimationFrame(frame);
			setTyped({ name: null, n: 0 });
		};
	}, [target, reduceMotion]);

	if (!target) return { name: null, n: 0 };
	return typed.name === target ? typed : { name: target, n: 0 };
}

export default function Skills({ id, title }) {
	// The language being hovered, tapped or dragged.
	const [target, setTarget] = useState(null);
	const { name, n } = useTypewriter(target);
	const code = name && LANGUAGES[name];
	const dragPoint = useMotionValue(null);

	// After a tap on a touch screen, the code stays until the next tap somewhere else.
	useEffect(() => {
		if (!target) return;
		const onPointerDown = (e) => !e.target.closest('[data-language]') && setTarget(null);
		document.addEventListener('pointerdown', onPointerDown);
		return () => document.removeEventListener('pointerdown', onPointerDown);
	}, [target]);

	const loop = code && (
		<div aria-hidden className={`pointer-events-none absolute left-0 top-1/2 hidden -translate-y-1/2 lg:block ${CODE} text-neutral-600 dark:text-neutral-300`}>
			<Typed lines={code.loop} count={n - code.time.loop.start} />
		</div>
	);

	return (
		<Section id={id} title={title}>
			<DragPoint value={dragPoint}>
				<Group heading="Languages" items={SKILLS.languages} beside={loop} onShow={setTarget} onHide={() => setTarget(null)} />
				<Areas />
				<Group heading="Tools" items={SKILLS.tools} />
			</DragPoint>
			{code && createPortal(<Frame code={code} n={n} />, document.body)}
		</Section>
	);
}

const CODE = 'whitespace-pre font-mono text-xs leading-5';

// Lines of code with the first `count` characters showing, and a cursor while typing.
function Typed({ lines, count }) {
	let start = 0;
	return lines.map((line, i) => {
		const k = count - start;
		start += line.length + 1;
		const typing = count > 0 && count < start && k >= 0;
		return (
			<div key={i} className="min-h-5">
				{line.slice(0, Math.max(0, Math.floor(k)))}
				{typing && <span className="inline-block h-[1.1em] w-[0.6ch] translate-y-[0.2em] bg-current opacity-70" />}
			</div>
		);
	});
}

// The page as the body of the language's main function: a bar at the top, an indent guide and a bar at the bottom.
function Frame({ code, n }) {
	const { top, bottom, time } = code;
	const headerHeight = document.querySelector('header')?.offsetHeight ?? 0;
	// Cubed, so the bars start slowly and speed up.
	const sweep = progress(n, time.sweep) ** 3;

	return (
		<div aria-hidden style={{ paddingTop: headerHeight }} className="pointer-events-none fixed inset-0 z-40 flex flex-col">
			<Bar lines={top} sweep={sweep} count={n - time.top.start} className="border-b" />
			<div className="flex-1 px-4 font-mono text-xs sm:px-6 sm:text-sm">
				<div
					style={{ transform: `scaleY(${progress(n, time.guide)})` }}
					className="ml-[0.5ch] h-full origin-top border-l border-dashed border-neutral-500/40"
				/>
			</div>
			<Bar lines={bottom} sweep={sweep} count={n - time.bottom.start} className="border-t" />
		</div>
	);
}

// A dark bar that sweeps in from the left before any code is typed.
function Bar({ lines, sweep, count, className }) {
	return (
		<div
			style={{ clipPath: `inset(0 ${(1 - sweep) * 100}% 0 0)` }}
			className={`border-white/10 bg-neutral-950/90 px-4 py-1.5 text-neutral-200 backdrop-blur-sm sm:px-6 sm:text-sm ${CODE} ${className}`}
		>
			<Typed lines={lines} count={count} />
		</div>
	);
}

function Group({ heading, items, beside, onShow, onHide }) {
	return (
		<div className="py-8">
			<div className="relative">
				<h3 className="text-center text-2xl font-semibold">{heading}</h3>
				{beside}
			</div>
			{/* Languages leave extra room on wide screens for the code beside the heading. */}
			<div className={`mt-8 flex flex-wrap justify-center gap-x-10 gap-y-8 sm:gap-x-14 ${onShow ? 'lg:mt-14' : ''}`}>
				{items.map((item, i) => (
					<Skill key={item.name} {...item} index={i} onShow={onShow} onHide={onHide} />
				))}
			</div>
		</div>
	);
}

// Web, backend and cloud side by side. Skills used for two of them sit between their columns.
function Areas() {
	const columns = SKILLS.areas;

	// Narrow screens: one group after another, with each shared skill in the group before it.
	const groups = [];
	for (const { heading, items } of columns) {
		if (heading) groups.push({ heading, items: [...items] });
		else groups.at(-1).items.push(...items);
	}

	return (
		<div className="py-8">
			<div className="mx-auto hidden max-w-3xl grid-cols-[1fr_auto_1fr_auto_1fr] gap-x-4 gap-y-10 md:grid">
				{columns.map(({ heading }, i) => (
					<h3 key={i} style={{ gridColumn: i + 1 }} className="row-start-1 text-center text-2xl font-semibold">
						{heading}
					</h3>
				))}
				{columns.map(({ items }, i) => (
					<div key={i} style={{ gridColumn: i + 1 }} className="row-start-2 flex flex-col items-center justify-center gap-9">
						{items.map((item, j) => (
							<Skill key={item.name} {...item} index={i * 2 + j} column />
						))}
					</div>
				))}
			</div>

			<div className="md:hidden">
				{groups.map((g) => (
					<Group key={g.heading} {...g} />
				))}
			</div>
		</div>
	);
}

// Every skill can be dragged and springs back when let go, pushing nearby skills aside while it moves.
// Languages also show their code while hovered, tapped, focused with the keyboard or dragged.
// In a column the items are stacked, so they only scatter sideways.
function Skill({ name, icon: Icon, code, index, column, onShow, onHide }) {
	const focused = useRef(false);
	const home = useRef(null);
	const handle = useRef(null);
	const [dragging, setDragging] = useState(false);

	// Move away from the dragged skill, more when closer to it.
	const dragPoint = useContext(DragPoint);
	const pushX = useSpring(0, { stiffness: 300, damping: 25 });
	const pushY = useSpring(0, { stiffness: 300, damping: 25 });
	useMotionValueEvent(dragPoint, 'change', (point) => {
		if (!point || dragging) {
			pushX.set(0);
			pushY.set(0);
			return;
		}
		const r = home.current.getBoundingClientRect();
		const dx = r.left + r.width / 2 - point.x;
		const dy = r.top + r.height / 2 - point.y;
		const d = Math.hypot(dx, dy) || 1;
		const push = Math.max(0, 1 - d / REPEL_RADIUS) * REPEL_DISTANCE;
		pushX.set((dx / d) * push);
		pushY.set((dy / d) * push);
	});

	// Share where this skill is while it is dragged.
	const share = () => {
		const r = handle.current.getBoundingClientRect();
		dragPoint.set({ x: r.left + r.width / 2, y: r.top + r.height / 2 });
	};
	const [x, scatterY] = SCATTER[index % SCATTER.length];
	const y = column ? 0 : scatterY;

	const language = Boolean(code && onShow);
	const show = () => language && onShow(name);
	const hide = () => language && onHide();

	return (
		// From the outside in: the scatter offset, the push from a dragged neighbour, the drag itself, and a gentle float.
		<div ref={home} style={{ transform: `translate(${x}px, ${y}px)` }} className={dragging ? 'relative z-30' : undefined}>
			<motion.div style={{ x: pushX, y: pushY }}>
				<motion.div
					ref={handle}
					drag
					dragSnapToOrigin
					whileDrag={{ scale: 1.1 }}
					onDragStart={() => {
						setDragging(true);
						show();
					}}
					onDrag={share}
					onDragEnd={() => {
						setDragging(false);
						dragPoint.set(null);
						hide();
					}}
					onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
					onPointerLeave={(e) => e.pointerType === 'mouse' && !dragging && hide()}
					onTap={(e) => e.pointerType !== 'mouse' && show()}
					// Keyboard focus only, so a mouse click doesn't leave the code showing.
					onFocus={(e) => {
						focused.current = e.target.matches(':focus-visible');
						if (focused.current) show();
					}}
					onBlur={() => {
						if (focused.current) hide();
						focused.current = false;
					}}
					tabIndex={language ? 0 : undefined}
					data-language={language || undefined}
					className="relative cursor-grab select-none active:cursor-grabbing"
				>
					<motion.div
						animate={{ y: [0, -5, 0] }}
						transition={{ duration: 4 + (index % 3), repeat: Infinity, ease: 'easeInOut', delay: index * 0.3 }}
						className="flex items-center gap-2.5"
					>
						<span className="flex h-10 w-10 shrink-0 items-center justify-center bg-white p-1.5 shadow-sm ring-1 ring-neutral-900/10">
							{typeof Icon === 'string' ? (
								<img src={`/assets/icons/${Icon}.svg`} alt="" draggable={false} className="h-full w-full object-contain" />
							) : (
								<Icon className="h-full w-full text-slate-700" />
							)}
						</span>
						<span className="whitespace-nowrap font-medium">{name}</span>
					</motion.div>
				</motion.div>
			</motion.div>
		</div>
	);
}
