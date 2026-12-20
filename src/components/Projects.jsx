import { useEffect, useState } from 'react';
import { ArrowUp, ArrowUpRight, ChevronDown, Play } from 'lucide-react';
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
import Section, { CARD, Chip, Draft, ExternalLink, Logo, MUTED } from './Section';
import SectionLink from './SectionLink';
import TrajectoryPlot, { Solutions } from './Trajectory';

const LINK_BUTTON =
	'inline-flex items-center gap-1.5 border-2 border-sky-700/25 px-3 py-1 text-sm font-semibold text-sky-800 transition-colors hover:border-sky-700/50 hover:bg-sky-500/10 dark:border-sky-300/25 dark:text-sky-200 dark:hover:border-sky-300/50';

export default function Projects({ id, title }) {
	const main = PROJECTS.filter((p) => !p.studio && !p.last);
	const studio = PROJECTS.filter((p) => p.studio);
	const last = PROJECTS.filter((p) => p.last);

	return (
		<Section id={id} title={title}>
			<Jump />
			<Cards projects={main} />

			{/* The Studio: the older projects, in one tinted box. */}
			<div className="mt-6 border-2 border-sky-900/10 bg-sky-200/40 p-4 sm:p-6 dark:border-sky-200/10 dark:bg-sky-400/10">
				<h3 className="text-2xl font-semibold">{STUDIO.title}</h3>
				<p className="mb-5 mt-1 text-neutral-600 dark:text-neutral-400">{STUDIO.intro}</p>
				<Cards projects={studio} />
			</div>

			<div className="mt-6">
				<Cards projects={last} />
			</div>
		</Section>
	);
}

// A strip of links to the projects. It stays under the header while the section is being read.
function Jump() {
	return (
		<nav
			aria-label="Projects"
			className="sticky top-[3.6rem] z-20 -mx-4 mb-6 flex gap-1 overflow-x-auto border-y border-neutral-900/10 bg-white/80 px-4 py-1.5 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/75"
		>
			{PROJECTS.filter((p) => p.short).map(({ id, short }) => (
				<SectionLink key={id} id={id} className="shrink-0 px-2.5 py-1 text-sm font-medium text-neutral-600 transition-colors hover:bg-neutral-900/5 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white">
					{short}
				</SectionLink>
			))}
		</nav>
	);
}

function Cards({ projects }) {
	return (
		<div className="grid gap-6">
			{projects.map((p) => (
				<Project key={p.id} {...p} />
			))}
		</div>
	);
}

// A card: on the left the heading, what it is and the result; on the right a demo or a photo.
// The longer explanation is folded away under "How it works".
function Project({ id, title, context, tags, date, icon, demo, link, text, mine, benchmark, photo, figure, how, was, draft }) {
	const heroDemo = useHeroDemo();
	// The demo that is playing at the top of the page is not played twice: its card points up to it.
	const view = demo === heroDemo ? <AtTheTop demo={demo} /> : <Demo demo={demo} />;
	// The battle robot's photo is its main picture; its drawing is the detail.
	const robot = demo === 'robot';
	// A photo also takes the right-hand side when the card's demo is playing at the top of the page.
	const photoRight = photo && (robot || demo === heroDemo);
	const right = photoRight ? <Photo {...photo} /> : view;
	const folded = how || figure || demo === 'trajectory' || robot;
	// Where the card's text replaced Ruel's own lines, the Draft note shows them, so he can put them back.
	const rewritten = was && `The text above is new: shorter, with the result first. Your lines were: ${was.map((line) => `“${line}”`).join(' ')} Put any back, or rewrite it in your own words.`;

	return (
		<article id={id} className={`scroll-mt-32 p-6 md:p-8 ${CARD}`}>
			<div className={right ? 'grid items-start gap-6 md:grid-cols-2 md:gap-8' : ''}>
				<div className="min-w-0">
					<div className="flex items-start justify-between gap-4">
						<Logo icon={icon} size="h-12 w-12" />
						<span className={`text-sm ${MUTED}`}>{date}</span>
					</div>
					<h3 className="mt-4 text-2xl font-semibold">{title}</h3>
					{context && <p className="text-neutral-600 dark:text-neutral-400">{context}</p>}
					{/* Tags on the left, the link (if any) on the right. */}
					<div className="mt-3 flex flex-wrap items-center justify-between gap-2">
						<div className="flex flex-wrap gap-2">
							{tags.map((t) => (
								<Chip key={t}>{t}</Chip>
							))}
						</div>
						{link && <ProjectLink {...link} />}
					</div>

					{benchmark && <Benchmark {...benchmark} />}
					<div className="mt-4 space-y-3 leading-relaxed text-neutral-700 dark:text-neutral-300">
						{text.map((t) => (
							<p key={t}>{t}</p>
						))}
					</div>
					{mine && <Mine mine={mine} />}
					{photo && !photoRight && <Photo {...photo} className="mt-5" />}
					{photoRight && !robot && <div className="mt-5">{view}</div>}

					{folded && (
						<Fold>
							{how?.map((t) => (
								<p key={t}>{t}</p>
							))}
							{demo === 'heat' && <Stencil />}
							{demo === 'cube' && <TableRow />}
							{demo === 'trajectory' && (
								<>
									<Equation />
									<Solutions />
								</>
							)}
							{figure && <Photo src={figure.src} alt={figure.caption} caption={figure.caption} light />}
							{robot && view}
						</Fold>
					)}

					{(draft || rewritten) && (
						<Draft>
							{draft}
							{rewritten && <span className={draft ? 'mt-2 block' : ''}>{rewritten}</span>}
						</Draft>
					)}
				</div>
				{right}
			</div>
		</article>
	);
}

function Demo({ demo }) {
	if (demo === 'heat') return <HeatDiffusion />;
	if (demo === 'microgrid') return <Microgrid />;
	if (demo === 'snake') return <SnakeLive />;
	if (demo === 'cube') return <LedCube />;
	if (demo === 'robot') return <BattleRobot />;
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

// In place of a demo that is already playing at the top of the page.
function AtTheTop({ demo }) {
	return (
		<div className={`flex flex-col items-start gap-3 p-4 ${PANEL}`}>
			<p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
				{demo === 'snake' ? 'The game is playing at the top of this page.' : 'The cube is running at the top of this page.'}
			</p>
			<div className="flex flex-wrap gap-2">
				<SectionLink id="about" className={LINK_BUTTON}>
					<ArrowUp className="h-4 w-4" />
					Watch it
				</SectionLink>
				{demo === 'snake' && (
					<a href="/snake/" className={`${LINK_BUTTON} hidden [@media(hover:hover)]:inline-flex`}>
						<Play className="h-4 w-4" />
						Play
					</a>
				)}
			</div>
		</div>
	);
}

// Which part of the project was Ruel's own. `mine` is a sentence, or { text, label, url } to end it with a link to the code.
function Mine({ mine }) {
	return (
		<p className="mt-4 border-l-4 border-emerald-600/50 pl-3 text-sm leading-relaxed text-neutral-700 dark:border-emerald-300/50 dark:text-neutral-300">
			<span className="font-semibold text-neutral-900 dark:text-white">My part: </span>
			{typeof mine === 'string' ? (
				mine
			) : (
				<>
					{mine.text} <ExternalLink href={mine.url}>{mine.label}</ExternalLink>.
				</>
			)}
		</p>
	);
}

// The longer explanation, shut until asked for. A <details> element opens without any script.
function Fold({ children }) {
	return (
		<details className="group/how mt-5 border-t border-neutral-900/10 pt-3 dark:border-white/10">
			<summary className="flex w-fit cursor-pointer list-none items-center gap-1.5 text-sm font-semibold text-sky-800 dark:text-sky-200 [&::-webkit-details-marker]:hidden">
				How it works
				<ChevronDown className="h-4 w-4 transition-transform group-open/how:rotate-180" />
			</summary>
			<div className="mt-3 space-y-4 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{children}</div>
		</details>
	);
}

// A photograph (or the paper's figure) with a caption. `light` gives it a white ground, for a figure made on white.
function Photo({ src, alt, caption, light, className = '' }) {
	return (
		<figure className={`min-w-0 ${PANEL} ${className}`}>
			<img src={src} alt={alt} loading="lazy" className={`block w-full ${light ? 'bg-white' : ''}`} />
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
		<div className={`mt-5 p-4 ${PANEL}`}>
			<p className="flex items-baseline gap-2">
				<span className="bg-linear-to-r from-sky-600 to-emerald-600 bg-clip-text text-4xl font-bold tracking-tight text-transparent dark:from-sky-300 dark:to-emerald-300">
					{(reference / mine).toFixed(2)}×
				</span>
				<span className="font-semibold">faster than the reference</span>
			</p>
			<div className="mt-3 space-y-1.5">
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
			<p className={`mt-3 text-xs leading-relaxed ${MUTED}`}>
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
