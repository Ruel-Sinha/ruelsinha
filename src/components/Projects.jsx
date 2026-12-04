import { ArrowUpRight } from 'lucide-react';
import { PROJECTS } from '../data';
import Section, { CARD, Chip, Logo, MUTED } from './Section';

export default function Projects({ id, title }) {
	// const mediaLink = (
	// 	<a href={LINKS.media} target="_blank" rel="noopener noreferrer" className={BUTTON}>
	// 		<Images className="h-5 w-5" />
	// 		Photos & videos
	// 	</a>
	// );

	return (
		<Section id={id} title={title}>
			<div className="grid gap-6 md:grid-cols-2">
				{PROJECTS.map((p) => (
					<Project key={p.title} {...p} />
				))}
			</div>
		</Section>
	);
}

// Featured and wide cards span the full width, with the text beside the title.
// The equation card spans two rows so the cards beside it stack.
function Project({ title, context, tags, date, icon, featured, wide, equation, link, text }) {
	const full = featured || wide;
	return (
		<article
			className={`relative flex flex-col overflow-hidden p-6 ${CARD} ${
				full ? 'md:col-span-2 md:grid md:grid-cols-[2fr_3fr] md:gap-8 md:p-8' : equation ? 'md:row-span-2' : ''
			}`}
		>
			<div>
				<div className="flex items-start justify-between gap-4">
					<Logo icon={icon} size="h-12 w-12" />
					<span className={`text-sm ${MUTED}`}>{date}</span>
				</div>
				<h3 className={`mt-4 font-semibold ${featured ? 'text-2xl' : 'text-lg'}`}>{title}</h3>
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

			<div className="flex flex-1 flex-col">
				<div className={`mt-4 space-y-3 leading-relaxed text-neutral-700 dark:text-neutral-300 ${full ? 'md:mt-0' : ''}`}>
					{text.map((t) => (
						<p key={t}>{t}</p>
					))}
				</div>
				{equation && <Equation />}
			</div>
		</article>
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

// The ball's equations of motion, with drag (k_D) and Magnus lift (k_L), in MathML.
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
		<div className="mt-4 space-y-3 overflow-x-auto bg-white/60 px-4 py-3 text-lg text-neutral-800 ring-1 ring-neutral-900/5 dark:bg-white/5 dark:text-neutral-200 dark:ring-white/10">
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
