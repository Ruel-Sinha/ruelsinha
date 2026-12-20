import { ArrowUp, ArrowUpRight, Play } from 'lucide-react';
import { PROJECTS, STUDIO } from '../data';
import { useHeroDemo } from '../heroDemo';
import BattleRobot from './demos/BattleRobot';
import DemoFrame from './demos/Frame';
import { PANEL } from './demos/shared';
import HeatDiffusion, { Stencil } from './demos/HeatDiffusion';
import LedCube from './demos/LedCube';
import Microgrid from './demos/Microgrid';
import SnakeLive from './demos/SnakeLive';
import ReactionTest from './ReactionTest';
import Section, { CARD, Chip, Draft, ExternalLink, Logo, MUTED } from './Section';
import SectionLink from './SectionLink';
import TrajectoryPlot from './Trajectory';

const LINK_BUTTON =
	'inline-flex items-center gap-1.5 border-2 border-sky-700/25 px-3 py-1 text-sm font-semibold text-sky-800 transition-colors hover:border-sky-700/50 hover:bg-sky-500/10 dark:border-sky-300/25 dark:text-sky-200 dark:hover:border-sky-300/50';

// Demos that go beside the text (they are about square); the others go under it, across the card.
const BESIDE = ['snake', 'cube', 'trajectory'];

export default function Projects({ id, title }) {
	const main = PROJECTS.filter((p) => !p.studio && !p.last);
	const studio = PROJECTS.filter((p) => p.studio);
	const last = PROJECTS.filter((p) => p.last);

	return (
		<Section id={id} title={title}>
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

function Cards({ projects }) {
	return (
		<div className="grid gap-6 md:grid-cols-2">
			{projects.map((p) => (
				<Project key={p.title} {...p} />
			))}
		</div>
	);
}

// A card: the heading, the text and, for most projects, a live demo.
// Small cards share a row. The others span it, with the demo beside the text or under it (see BESIDE).
function Project({ title, context, tags, date, icon, small, demo, link, text, mine, benchmark, draft }) {
	const heroDemo = useHeroDemo();
	const beside = BESIDE.includes(demo);
	const under = demo && !beside;

	const heading = (
		<div>
			<div className="flex items-start justify-between gap-4">
				<Logo icon={icon} size="h-12 w-12" />
				<span className={`text-sm ${MUTED}`}>{date}</span>
			</div>
			<h3 className={`mt-4 font-semibold ${small ? 'text-lg' : 'text-2xl'}`}>{title}</h3>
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
		</div>
	);

	const body = (
		<div>
			<div className="space-y-3 leading-relaxed text-neutral-700 dark:text-neutral-300">
				{text.map((t) => (
					<p key={t}>{t}</p>
				))}
			</div>
			{demo === 'trajectory' && <Equation />}
			{mine && <Mine mine={mine} />}
			<Draft>{draft}</Draft>
		</div>
	);

	// The demo that is playing at the top of the page is not played twice: its card points up to it.
	const view = demo === heroDemo ? <AtTheTop demo={demo} /> : <Demo demo={demo} />;

	if (small) {
		return (
			<article className={`flex flex-col gap-4 p-6 ${CARD}`}>
				{heading}
				{body}
				{under && <div className="mt-auto pt-1">{view}</div>}
			</article>
		);
	}

	return (
		<article className={`p-6 md:col-span-2 md:p-8 ${CARD}`}>
			{beside ? (
				<div className="grid items-start gap-6 md:grid-cols-2 md:gap-8">
					<div className="space-y-4">
						{heading}
						{body}
					</div>
					{view}
				</div>
			) : (
				<>
					<div className="grid gap-4 md:grid-cols-[2fr_3fr] md:gap-8">
						{heading}
						{body}
					</div>
					{benchmark && <Benchmark {...benchmark} />}
					{under && <div className="mt-6">{view}</div>}
				</>
			)}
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
			<DemoFrame label="Spinning ball · both models" caption="The solid line is the model with drag and spin, with the three forces on the ball. The dashed line is the plain parabola.">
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

// The benchmark result beside the stencil it timed. The times are the evaluator's, not the browser's.
function Benchmark({ reference, mine, source }) {
	const rows = [
		['Reference', reference, `about ${Math.round(reference)} ms`, 'bg-neutral-400/70 dark:bg-neutral-500/70'],
		['My submission', mine, `${mine.toFixed(1)} ms`, 'bg-linear-to-r from-sky-500 to-emerald-500'],
	];
	return (
		<div className={`mt-6 grid items-center gap-x-8 gap-y-5 p-4 sm:grid-cols-[auto_1fr] sm:p-5 ${PANEL}`}>
			<div className="flex items-center gap-4">
				<Stencil />
				<p className="max-w-44 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
					The stencil: each new cell is 4⁄8 of itself plus 1⁄8 of each neighbour.
				</p>
			</div>
			<div>
				<p className={`text-[11px] font-semibold uppercase tracking-wider ${MUTED}`}>Run time on the UWHPC evaluator</p>
				<div className="mt-2 space-y-2">
					{rows.map(([label, ms, shown, colour]) => (
						<div key={label} className="grid grid-cols-[7.5rem_1fr] items-center gap-3 text-sm">
							<span>{label}</span>
							<span className="flex items-center gap-2">
								<span className={`h-3 ${colour}`} style={{ width: `${(ms / reference) * 70}%` }} />
								<span className="whitespace-nowrap font-semibold tabular-nums">{shown}</span>
							</span>
						</div>
					))}
				</div>
				<p className={`mt-3 text-xs leading-relaxed ${MUTED}`}>
					{(reference / mine).toFixed(1)}× faster than the reference. Measured by the UWHPC evaluator on the{' '}
					<ExternalLink href={source}>pull request</ExternalLink>, not in your browser.
				</p>
			</div>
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
		<div className={`mt-4 space-y-3 overflow-x-auto bg-white/60 px-4 py-3 text-lg text-neutral-800 ring-1 ring-neutral-900/5 dark:bg-white/5 dark:text-neutral-200 dark:ring-white/10`}>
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
