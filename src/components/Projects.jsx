import { useEffect, useRef, useState } from 'react';
import { ArrowUp, ArrowUpRight, ChevronDown } from 'lucide-react';
import { LED_FRAMES, FRAME_MS } from '../ledFrames';
import { PROJECTS, STUDIO } from '../data';
import { useHeroDemo } from '../heroDemo';
import BattleRobot from './demos/BattleRobot';
import DemoFrame from './demos/Frame';
import HeatDiffusion, { Stencil } from './demos/HeatDiffusion';
import LedCube from './demos/LedCube';
import Microgrid from './demos/Microgrid';
import { PANEL } from './demos/shared';
import SnakeLive from './demos/SnakeLive';
import ReactionTest from './ReactionTest';
import Section, { BODY, CARD, Chip, Draft, ExternalLink, HEAD, MORE, MUTED, SPLIT, TEXT_LINK, VISUAL } from './Section';
import SectionLink from './SectionLink';
import TrajectoryPlot, { Solutions } from './Trajectory';

// `reading` is the id of the card being read, for the strip of links.
export default function Projects({ id, title, reading }) {
	const main = PROJECTS.filter((p) => !p.studio && !p.last);
	const studio = PROJECTS.filter((p) => p.studio);
	const last = PROJECTS.filter((p) => p.last);

	return (
		<Section id={id} title={title}>
			<Jump reading={reading} />
			<Cards projects={main} />
			<Group title={STUDIO.title} intro={STUDIO.intro} />
			<Cards projects={studio} />
			<Group title="In progress" />
			<Cards projects={last} />
		</Section>
	);
}

// A strip of links to the projects, as wide as the cards. It stays under the header while the section is being read,
// and marks the card being read.
function Jump({ reading }) {
	const ref = useRef(null);

	// On a narrow screen the strip scrolls sideways: keep the marked link in sight. (Only the strip moves, never the page.)
	useEffect(() => {
		const nav = ref.current;
		const link = nav.querySelector('[aria-current]');
		if (!link) return;
		const [left, right] = [link.offsetLeft - 8, link.offsetLeft + link.offsetWidth + 8];
		if (left < nav.scrollLeft) nav.scrollLeft = left;
		else if (right > nav.scrollLeft + nav.clientWidth) nav.scrollLeft = right - nav.clientWidth;
	}, [reading]);

	return (
		<nav
			ref={ref}
			aria-label="Projects"
			className="sticky top-[3.6rem] z-20 mb-8 flex gap-1 overflow-x-auto border-2 border-neutral-900/10 bg-white/85 px-2 py-1.5 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/80"
		>
			{PROJECTS.filter((p) => p.short).map(({ id, short }) => (
				<SectionLink
					key={id}
					id={id}
					aria-current={reading === id ? 'location' : undefined}
					className={`shrink-0 px-2.5 py-1 text-sm font-medium transition-colors ${
						reading === id
							? 'bg-neutral-900/10 text-neutral-900 dark:bg-white/15 dark:text-white'
							: 'text-neutral-600 hover:bg-neutral-900/5 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white'
					}`}
				>
					{short}
				</SectionLink>
			))}
		</nav>
	);
}

// A small heading between groups of cards, like the ones in Awards. The cards under it are as wide as the others.
function Group({ title, intro }) {
	return (
		<div className={`mb-3 mt-12 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm ${MUTED}`}>
			<h3 className="font-semibold uppercase tracking-wider">{title}</h3>
			{intro && <p>{intro}</p>}
		</div>
	);
}

function Cards({ projects }) {
	return (
		<div className="grid gap-8">
			{projects.map((p) => (
				<Project key={p.id} {...p} />
			))}
		</div>
	);
}

// A card. Left: the heading, where and when, the tags, the result, the text, and at the foot the links.
// Right: one visual, a photo of the real thing if there is one, or else the demo.
// The longer explanation opens under both, across the whole card, when "How it works" is pressed.
function Project({ id, title, context, tags, date, icon: Icon, demo, links, text, benchmark, photo, figure, how, was, draft }) {
	const heroDemo = useHeroDemo();
	const [open, setOpen] = useState(false);
	const robot = demo === 'robot';
	// The cube's demo may be playing at the top of the page. Then its card shows the real cube and points up to the demo.
	const atTheTop = demo === 'cube' && heroDemo === 'cube';
	const photoRight = photo && (robot || atTheTop);
	const visual = photoRight ? <Photo {...photo} /> : <Demo demo={demo} />;
	// What "How it works" holds: words (and anything that reads like words) on the left, pictures on the right.
	const words = [
		how?.map((t) => <p key={t}>{t}</p>),
		demo === 'cube' && <TableRow key="row" />,
		demo === 'trajectory' && <Equation key="equation" />,
		demo === 'trajectory' && <Solutions key="solutions" />,
	].flat().filter(Boolean);
	const pictures = [
		demo === 'heat' && <Stencil key="stencil" />,
		figure && <Photo key="figure" {...figure} alt={figure.caption} light />,
		photo && !photoRight && <Photo key="photo" {...photo} />,
		robot && <BattleRobot key="robot" />,
	].filter(Boolean);
	const folded = words.length + pictures.length > 0;
	// Where the card's text replaced Ruel's own lines, the Draft note shows them, so he can put them back.
	const rewritten = was && `The text above is new: shorter, with the result first. Your lines were: ${was.map((line) => `“${line}”`).join(' ')} Put any back, or rewrite it in your own words.`;

	return (
		<article id={id} className={`scroll-mt-32 p-6 md:p-8 ${CARD} ${demo ? SPLIT : ''}`}>
			<header className={HEAD}>
				<h3 className="flex items-start gap-2.5 text-2xl font-semibold">
					<Icon aria-hidden className="mt-1 h-6 w-6 shrink-0 text-sky-700 dark:text-sky-300" />
					{title}
				</h3>
				<p className={`mt-1 ${MUTED}`}>{[context, date].filter(Boolean).join(' · ')}</p>
				<div className="mt-3 flex flex-wrap gap-2">
					{tags.map((t) => (
						<Chip key={t}>{t}</Chip>
					))}
				</div>
			</header>

			{demo && <div className={VISUAL}>{visual}</div>}

			<div className={`${BODY} ${demo ? '' : 'max-w-3xl'}`}>
				{benchmark && <Benchmark {...benchmark} />}
				<div className="space-y-3 leading-relaxed text-neutral-700 dark:text-neutral-300">
					{text.map((t) => (
						<p key={t}>{t}</p>
					))}
				</div>

				{(links || atTheTop || folded) && (
					// At the foot of the column, so on a wide screen the links are level with the foot of the visual.
					<div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-5">
						{links?.map(({ label, url }) => (
							<a key={label} href={url} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
								{label}
								<ArrowUpRight className="h-4 w-4" />
							</a>
						))}
						{atTheTop && (
							<SectionLink id="about" className={TEXT_LINK}>
								Watch it run
								<ArrowUp className="h-4 w-4" />
							</SectionLink>
						)}
						{folded && (
							<button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={`${id}-how`} className={TEXT_LINK}>
								How it works
								<ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
							</button>
						)}
					</div>
				)}
			</div>

			<div className={MORE}>
				{folded && (
					// Kept in the page while shut (and shown to readers without JavaScript: see data-fold in index.css).
					<div id={`${id}-how`} data-fold className={open ? '' : 'hidden'}>
						<div className={`mt-6 border-t border-neutral-900/10 pt-5 text-sm leading-relaxed text-neutral-700 dark:border-white/10 dark:text-neutral-300 ${words.length && pictures.length ? 'grid items-start gap-x-8 gap-y-5 lg:grid-cols-2' : ''}`}>
							{words.length > 0 && <div className="min-w-0 max-w-3xl space-y-4">{words}</div>}
							{pictures.length > 0 && <div className="min-w-0 max-w-xl space-y-4">{pictures}</div>}
						</div>
					</div>
				)}
				{(draft || rewritten) && (
					<Draft className="mt-5">
						{draft}
						{rewritten && <span className={draft ? 'mt-2 block' : ''}>{rewritten}</span>}
					</Draft>
				)}
			</div>
		</article>
	);
}

function Demo({ demo }) {
	if (demo === 'heat') return <HeatDiffusion />;
	if (demo === 'microgrid') return <Microgrid />;
	if (demo === 'snake') return <SnakeLive />;
	if (demo === 'cube') return <LedCube />;
	if (demo === 'reaction') return <ReactionTest />;
	if (demo === 'trajectory') {
		return (
			<DemoFrame label="Spinning ball · model against data" caption="The model with drag and spin runs through the tracked points. The plain parabola does not.">
				<div className="px-4 py-5">
					<TrajectoryPlot />
				</div>
			</DemoFrame>
		);
	}
	return null;
}

// A photograph (or the paper's figure) with a caption. `light` gives it a white ground, for a figure made on white.
// The width and height are the file's own, so the page keeps the picture's place while it loads.
function Photo({ src, alt, caption, width, height, light }) {
	return (
		<figure className={`min-w-0 ${PANEL}`}>
			<img src={src} alt={alt} width={width} height={height} loading="lazy" className={`block h-auto w-full ${light ? 'bg-white' : ''}`} />
			<figcaption className="border-t border-neutral-900/5 px-3 py-2 text-sm text-neutral-700 dark:border-white/10 dark:text-neutral-300">{caption}</figcaption>
		</figure>
	);
}

// The benchmark result, first on its card. The times are the evaluator's, not the browser's.
function Benchmark({ reference, mine, source }) {
	const rows = [
		['Reference', reference, `about ${Math.round(reference)} ms`, 'bg-neutral-400/70 dark:bg-neutral-500/70'],
		['Mine', mine, `${mine.toFixed(1)} ms`, 'bg-linear-to-r from-sky-500 to-emerald-500'],
	];
	return (
		<div className="mb-4">
			<p className="flex flex-wrap items-baseline gap-x-2">
				<span className="bg-linear-to-r from-sky-600 to-emerald-600 bg-clip-text text-4xl font-bold tracking-tight text-transparent dark:from-sky-300 dark:to-emerald-300">
					{(reference / mine).toFixed(2)}×
				</span>
				<span className="font-semibold">faster than the reference</span>
			</p>
			<div className="mt-2 max-w-md space-y-1.5">
				{rows.map(([label, ms, shown, colour]) => (
					<div key={label} className="grid grid-cols-[4.75rem_1fr] items-center gap-2 text-sm">
						<span>{label}</span>
						<span className="flex items-center gap-2">
							<span className={`h-3 ${colour}`} style={{ width: `${(ms / reference) * 62}%` }} />
							<span className="whitespace-nowrap font-semibold tabular-nums">{shown}</span>
						</span>
					</div>
				))}
			</div>
			<p className={`mt-2 text-xs leading-relaxed ${MUTED}`}>
				Run time measured by the UWHPC evaluator on the <ExternalLink href={source}>pull request</ExternalLink>, not in your browser.
			</p>
		</div>
	);
}

// The pattern table row the cube is playing now, written as the sketch writes it.
function TableRow() {
	const [index, setIndex] = useState(0);
	useEffect(() => {
		const id = setInterval(() => setIndex((i) => (i + 1) % LED_FRAMES.length), FRAME_MS * 5);
		return () => clearInterval(id);
	}, []);
	const rows = [...LED_FRAMES[index]].map((hex) => `B${parseInt(hex, 16).toString(2).padStart(4, '0')}`);
	return (
		<p className={`flex flex-wrap gap-x-3 gap-y-0.5 px-3 py-2 font-mono text-[11px] leading-relaxed text-neutral-400 dark:text-neutral-500 ${PANEL}`}>
			{[0, 1, 2, 3].map((plane) => (
				<span key={plane} className="whitespace-nowrap">
					{rows.slice(plane * 4, plane * 4 + 4).map((row, k) => (
						<span key={k} className={row === 'B0000' ? '' : 'font-bold text-sky-700 dark:text-sky-300'}>
							{row},
						</span>
					))}
				</span>
			))}
			<span>4,</span>
			<span className="basis-full font-sans text-neutral-500 dark:text-neutral-400">frame {index + 1} of {LED_FRAMES.length}</span>
		</p>
	);
}

// The ball's equations of motion in MathML.
function Equation() {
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
		<div className={`space-y-3 overflow-x-auto bg-white/60 px-4 py-3 text-base text-neutral-800 ring-1 ring-neutral-900/5 dark:bg-white/5 dark:text-neutral-200 dark:ring-white/10`}>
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
