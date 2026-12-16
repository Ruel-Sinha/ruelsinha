import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, ChevronDown, MoveLeft, Play } from 'lucide-react';
import { IN_BROWSER } from '../browser';
import { PROJECTS, SHOW_DRAFTS, STUDIO } from '../data';
import ReactionTest from './ReactionTest';
import Section, { CARD, Chip, Draft, Logo, MUTED } from './Section';
import TrajectoryPlot from './Trajectory';

const HINT_KEY = 'studio-hint-seen';

export default function Projects({ id, title }) {
	// const mediaLink = (
	// 	<a href={LINKS.media} target="_blank" rel="noopener noreferrer" className={BUTTON}>
	// 		<Images className="h-5 w-5" />
	// 		Photos & videos
	// 	</a>
	// );

	const studio = PROJECTS.filter((p) => p.studio);

	// The first-visit hint (like the ones in About and Skills): the word "Studio" glows, with an arrow, until the box is opened once.
	const [hint, setHint] = useState(() => IN_BROWSER && !localStorage.getItem(HINT_KEY));
	const opened = (e) => {
		if (!hint || !e.currentTarget.open) return;
		setHint(false);
		localStorage.setItem(HINT_KEY, '1');
	};

	return (
		<Section id={id} title={title}>
			<div className="grid gap-6 md:grid-cols-2">
				{PROJECTS.filter((p) => !p.studio && (SHOW_DRAFTS || !p.draftCard)).map((p) => (
					<Project key={p.title} {...p} />
				))}
			</div>

			{/* The Studio: the older projects in one tinted box. It starts folded shut, so the page stays short;
			    a <details> element keeps the cards in the page's HTML and opens without any script. */}
			<details onToggle={opened} className="group/studio mt-6 border-2 border-sky-900/10 bg-sky-200/40 dark:border-sky-200/10 dark:bg-sky-400/10">
				<summary className="flex cursor-pointer list-none items-center justify-between gap-4 p-4 sm:p-6 [&::-webkit-details-marker]:hidden">
					<div>
						<h3 className="flex items-center gap-3 text-2xl font-semibold">
							<span className="relative">
								<AnimatePresence>
									{hint && (
										<motion.span
											key="glow"
											aria-hidden
											exit={{ opacity: 0 }}
											className="pointer-events-none absolute -inset-x-2 -inset-y-1 animate-pulse bg-red-500/60 blur-md"
										/>
									)}
								</AnimatePresence>
								<span className="relative">{STUDIO.title}</span>
							</span>
							<AnimatePresence>
								{hint && (
									<motion.span
										key="arrow"
										aria-hidden
										initial={{ opacity: 0 }}
										animate={{ opacity: 1, x: [3, 0, 3] }}
										exit={{ opacity: 0 }}
										transition={{ x: { duration: 1.2, repeat: Infinity, ease: 'easeInOut' } }}
										className="flex items-center gap-1 text-sm font-medium text-red-500"
									>
										<MoveLeft className="h-6 w-6" />
										click
									</motion.span>
								)}
							</AnimatePresence>
						</h3>
						<p className="mt-1 text-neutral-600 dark:text-neutral-400">{STUDIO.intro}</p>
					</div>
					<span className="flex shrink-0 items-center gap-2 text-sm font-semibold text-sky-800 dark:text-sky-200">
						{studio.length} projects
						<ChevronDown className="h-5 w-5 transition-transform group-open/studio:rotate-180" />
					</span>
				</summary>
				<div className="grid grid-cols-1 gap-6 px-4 pb-4 sm:px-6 sm:pb-6 md:grid-cols-2">
					{studio.map((p) => (
						<Project key={p.title} {...p} />
					))}
				</div>
			</details>
		</Section>
	);
}

// Featured and wide cards span the full width, with the text beside the title.
// `demo` adds a button at the bottom (see PROJECTS in data.js).
function Project({ title, context, tags, date, icon, featured, wide, demo, link, text, draft, draftCard }) {
	const full = featured || wide;
	const trajectory = demo === 'trajectory';
	const [plotting, setPlotting] = useState(false);

	// While the plot shows, the next click or tap anywhere puts the card back.
	useEffect(() => {
		if (!plotting) return;
		const close = () => setPlotting(false);
		document.addEventListener('pointerdown', close);
		return () => document.removeEventListener('pointerdown', close);
	}, [plotting]);

	const card = (
		<article
			className={`relative flex-1 flex-col overflow-hidden p-6 ${CARD} ${draftCard ? 'border-dashed border-amber-500/70! dark:border-amber-400/60!' : ''} ${full ? 'md:col-span-2 md:grid md:grid-cols-[2fr_3fr] md:gap-8 md:p-8' : ''} ${
				trajectory && !plotting ? 'flex' : ''
			}`}
		>
			<div>
				<div className="flex items-start justify-between gap-4 ml-1.5">
					<Logo icon={icon} size="h-12 w-12" />
					<span className={`text-sm ${MUTED}`}>{date}</span>
				</div>
				<h3 className={`mt-4 font-semibold ml-1.5 ${featured ? 'text-2xl' : 'text-lg'}`}>{title}</h3>
				{context && <p className="text-neutral-600 dark:text-neutral-400">{context}</p>}
				{/* Tags on the left, the link (if any) on the right. */}
				<div className="mt-3 flex flex-wrap items-center justify-between gap-2 ml-1.5">
					<div className="flex flex-wrap gap-2">
						{tags.map((t) => (
							<Chip key={t}>{t}</Chip>
						))}
					</div>
					{link && <ProjectLink {...link} />}
				</div>
        {demo === 'reaction' && <ReactionTest />}
			</div>

			{/* The body. On the trajectory card it folds away while the plot shows. */}
			<motion.div
				initial={false}
				animate={plotting ? { height: 0, opacity: 0 } : { height: 'auto', opacity: 1 }}
				transition={{ duration: 0.4, ease: 'easeInOut' }}
				className={`flex flex-auto flex-col ${trajectory ? 'overflow-hidden' : ''}`}
			>
				<div className={`mt-4 space-y-3 leading-relaxed text-neutral-700 dark:text-neutral-300 ${full ? 'md:mt-0' : ''}`}>
					{text.map((t) => (
						<p key={t}>{t}</p>
					))}
				</div>
				<Draft>{draft}</Draft>
				{trajectory && <Equation plotting={plotting}/>}
				{trajectory && (
					<DemoButton icon={Play} onClick={() => setPlotting(true)}>
						See graph
					</DemoButton>
				)}
				{demo === 'snake' && (
					<DemoButton icon={Play} href="/snake/">
						Play
					</DemoButton>
				)}
			</motion.div>
		</article>
	);

	if (!trajectory) return card;

	// The trajectory card spans two rows. Plotting folds it down to its heading and draws the plot below.
	return (
		<div className="flex flex-col gap-6 md:row-span-2">
			{card}
			<AnimatePresence>
				{plotting && (
					<motion.div
						initial={{ opacity: 0 }}
						animate={{ opacity: 1, transition: { delay: 0.2, duration: 0.4 } }}
						exit={{ opacity: 0, transition: { duration: 0.15 } }}
						className="flex flex-1 flex-col justify-center"
					>
						<TrajectoryPlot />
					</motion.div>
				)}
			</AnimatePresence>
		</div>
	);
}

// A button (or a link, with `href`) at the bottom of a card, styled like the project links.
function DemoButton({ icon: Icon, href, onClick, children }) {
	const Tag = href ? 'a' : 'button';
	return (
		<div className="mt-auto pt-5">
			<Tag
				href={href}
				type={href ? undefined : 'button'}
				onClick={onClick}
				className="inline-flex cursor-pointer items-center gap-1.5 border-2 border-sky-700/25 px-3 py-1 text-sm font-semibold text-sky-800 transition-colors hover:border-sky-700/50 hover:bg-sky-500/10 dark:border-sky-300/25 dark:text-sky-200 dark:hover:border-sky-300/50"
			>
				<Icon className="h-4 w-4" />
				{children}
			</Tag>
		</div>
	);
}

// An outlined button the height of a tag, so it lines up with them.
function ProjectLink({ label, url }) {
	return (
		<a
			href={url}
			target="_blank"
			rel="noopener noreferrer"
			className="group/link ml-auto inline-flex items-center gap-1 border-2 border-sky-700/25 py-px pl-2.5 pr-2 text-xs font-semibold text-sky-800 transition-colors hover:border-sky-700/50 hover:bg-sky-500/10 dark:border-sky-300/25 dark:text-sky-200 dark:hover:border-sky-300/50"
		>
			{label}
			<ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover/link:-translate-y-px group-hover/link:translate-x-px" />
		</a>
	);
}

// The ball's equations of motion in MathML.
function Equation({ plotting }) {
	const d = (top, bottom) => (
		<mfrac>
			<mrow>{top}</mrow>
			<mrow>{bottom}</mrow>
		</mfrac>
	);
	const second = (v) => d([<msup key="d"><mi>d</mi><mn>2</mn></msup>, <mi key="v">{v}</mi>], [<mi key="d">d</mi>, <msup key="t"><mi>t</mi><mn>2</mn></msup>]);
	const first = (v) => d([<mi key="d">d</mi>, <mi key="v">{v}</mi>], [<mi key="d">d</mi>, <mi key="t">t</mi>]);
	const k = (s) => (
		<msub>
			<mi>k</mi>
			<mi>{s}</mi>
		</msub>
	);

	return (
		<div className={`mt-4 space-y-3 ${plotting ? '' : 'overflow-x-auto'} bg-white/60 px-4 py-3 text-lg text-neutral-800 ring-1 ring-neutral-900/5 dark:bg-white/5 dark:text-neutral-200 dark:ring-white/10`}>
			<math display="block">
				<mi>m</mi>
				{second('x')}
				<mo>=</mo>
				<mo>−</mo>
				{k('D')}
				{first('x')}
				<mo>+</mo>
				{k('L')}
				{first('y')}
			</math>
			<math display="block">
				<mi>m</mi>
				{second('y')}
				<mo>=</mo>
				<mo>−</mo>
				{k('L')}
				{first('x')}
				<mo>−</mo>
				{k('D')}
				{first('y')}
				<mo>−</mo>
				<mi>m</mi>
				<mi>g</mi>
			</math>
		</div>
	);
}
