import { createContext, useContext, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence, motion, useMotionValue, useMotionValueEvent, useReducedMotion, useSpring } from 'framer-motion';
import { MoveRight } from 'lucide-react';
import { IN_BROWSER } from '../browser';
import { SKILLS } from '../data';
import Section, { Draft } from './Section';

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

// Until a language is first tried, an arrow and a red glow point at the first one, remembered across visits.
const HINT_KEY = 'skills-hint-seen';

// A language's code is typed out top to bottom: both bars sweep in together, speeding up as they go,
// The code fades out once the page scrolls HIDE_SCROLL of a screen height from where it was shown.
// Each step takes a number of "characters" of time.
const SWEEP = 130;
const GUIDE = 20;
const TYPE_SPEED = 0.3; // characters per millisecond
const HIDE_SCROLL = 0.25;
const FADE = 0.4; // seconds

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

// Types out the target language's code. A new target starts over, but skips the sweep when
// it replaces another language, since the bars are already in. No target shows nothing.
// Returns the language on screen and how many characters of it are typed.
function useTypewriter(target) {
	const reduceMotion = useReducedMotion();
	const [typed, setTyped] = useState({ name: null, from: 0, n: 0 });

	// Restart as soon as the target changes, before anything is drawn.
	if (typed.name !== target) {
		const from = target && typed.name ? SWEEP : 0;
		setTyped({ name: target, from, n: from });
	}

	const { from } = typed;
	useEffect(() => {
		if (!target) return;
		const total = LANGUAGES[target].time.total;
		const start = performance.now();
		let frame;

		const tick = (now) => {
			const n = reduceMotion ? total : Math.min(total, from + (now - start) * TYPE_SPEED);
			setTyped((t) => ({ ...t, n }));
			if (n < total) frame = requestAnimationFrame(tick);
		};

		frame = requestAnimationFrame(tick);
		return () => cancelAnimationFrame(frame);
	}, [target, from, reduceMotion]);

	return { name: typed.name, n: typed.n };
}

export default function Skills({ id, title }) {
	// The language last hovered, tapped, focused or dragged.
	const [target, setTarget] = useState(null);
	const { name, n } = useTypewriter(target);
	const code = name && LANGUAGES[name];
	const dragPoint = useMotionValue(null);

	const [hint, setHint] = useState(() => IN_BROWSER && !localStorage.getItem(HINT_KEY));
	const show = (language) => {
		setTarget(language);
		if (hint) {
			setHint(false);
			localStorage.setItem(HINT_KEY, '1');
		}
	};

	// The code stays until the page scrolls a little way from where it was shown.
	useEffect(() => {
		if (!target) return;
		const shownAt = window.scrollY;
		const onScroll = () => Math.abs(window.scrollY - shownAt) > window.innerHeight * HIDE_SCROLL && setTarget(null);
		window.addEventListener('scroll', onScroll, { passive: true });
		return () => window.removeEventListener('scroll', onScroll);
	}, [target]);

	const loop = (
		<AnimatePresence>
			{code && (
				<motion.div
					key="loop"
					aria-hidden
					exit={{ opacity: 0, transition: { duration: FADE } }}
					className={`pointer-events-none absolute left-0 top-1/2 hidden -translate-y-1/2 lg:block ${CODE} text-neutral-600 dark:text-neutral-300`}
				>
					<Typed lines={code.loop} count={n - code.time.loop.start} />
				</motion.div>
			)}
		</AnimatePresence>
	);

	return (
		<Section id={id} title={title}>
			<DragPoint value={dragPoint}>
				<Group heading="Languages" items={SKILLS.languages} beside={loop} onShow={show} hint={hint} />
				<Areas />
				<Group heading="Tools" items={SKILLS.tools} />
			</DragPoint>
			<Draft className="mt-6">{SKILLS.draft}</Draft>
			{IN_BROWSER && createPortal(<AnimatePresence>{code && <Frame key="frame" code={code} n={n} />}</AnimatePresence>, document.body)}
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
		<motion.div
			aria-hidden
			animate={{ opacity: 1 }}
			exit={{ opacity: 0, transition: { duration: FADE } }}
			style={{ paddingTop: headerHeight }}
			className="pointer-events-none fixed inset-0 z-40 flex flex-col"
		>
			<Bar lines={top} sweep={sweep} count={n - time.top.start} className="border-b" />
			<div className="flex-1 px-4 font-mono text-xs sm:px-6 sm:text-sm">
				<div
					style={{ transform: `scaleY(${progress(n, time.guide)})` }}
					className="ml-[0.5ch] h-full origin-top border-l border-dashed border-neutral-500/40"
				/>
			</div>
			<Bar lines={bottom} sweep={sweep} count={n - time.bottom.start} className="border-t" />
		</motion.div>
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

function Group({ heading, items, beside, onShow, hint }) {
	return (
		<div className="py-8">
			<div className="relative">
				<h3 className="text-center text-2xl font-semibold">{heading}</h3>
				{beside}
			</div>
			{/* Languages leave extra room on wide screens for the code beside the heading. */}
			<div className={`mt-8 flex flex-wrap justify-center gap-x-10 gap-y-8 sm:gap-x-14 ${onShow ? 'lg:mt-14' : ''}`}>
				{items.map((item, i) => (
					<Skill key={item.name} {...item} index={i} onShow={onShow} hint={hint && i === 0} />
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
function Skill({ name, icon: Icon, code, index, column, onShow, hint }) {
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
					}}
					onPointerEnter={(e) => e.pointerType === 'mouse' && show()}
					onTap={(e) => e.pointerType !== 'mouse' && show()}
					// Keyboard focus only: a mouse click already showed the code on hover.
					onFocus={(e) => e.target.matches(':focus-visible') && show()}
					tabIndex={language ? 0 : undefined}
					data-language={language || undefined}
					className="relative cursor-grab select-none active:cursor-grabbing"
				>
					{/* The first-visit hint: an arrow pointing at this skill and a red glow behind its logo. */}
					<AnimatePresence>
						{hint && (
							<motion.span
								key="arrow"
								aria-hidden
								initial={{ opacity: 0 }}
								animate={{ opacity: 1, x: [-3, 0, -3] }}
								exit={{ opacity: 0 }}
								transition={{ x: { duration: 1.2, repeat: Infinity, ease: 'easeInOut' } }}
								className="absolute right-full top-1/2 mr-2 -translate-y-1/2 text-red-500"
							>
								<MoveRight className="h-6 w-6" />
							</motion.span>
						)}
					</AnimatePresence>
					<motion.div
						animate={{ y: [0, -5, 0] }}
						transition={{ duration: 4 + (index % 3), repeat: Infinity, ease: 'easeInOut', delay: index * 0.3 }}
						className="flex items-center gap-2.5"
					>
						<span className="relative shrink-0">
							<AnimatePresence>
								{hint && (
									<motion.span
										key="glow"
										aria-hidden
										exit={{ opacity: 0 }}
										className="pointer-events-none absolute -inset-2 animate-pulse bg-red-500/60 blur-md"
									/>
								)}
							</AnimatePresence>
							<span className="relative flex h-10 w-10 items-center justify-center bg-white p-1.5 shadow-sm ring-1 ring-neutral-900/10">
								{typeof Icon === 'string' ? (
									<img src={`/assets/icons/${Icon}.svg`} alt="" draggable={false} className="h-full w-full object-contain" />
								) : (
									<Icon className="h-full w-full text-slate-700" />
								)}
							</span>
						</span>
						<span className="whitespace-nowrap font-medium">{name}</span>
					</motion.div>
				</motion.div>
			</motion.div>
		</div>
	);
}
