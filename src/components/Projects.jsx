import { ArrowUpRight, Images } from 'lucide-react';
import { LINKS, PROJECTS } from '../data';
import Section, { BUTTON, CARD, Chip, Logo, MUTED, Stack } from './Section';

export default function Projects({ id, title }) {
	const mediaLink = (
		<a href={LINKS.media} target="_blank" rel="noopener noreferrer" className={BUTTON}>
			<Images className="h-5 w-5" />
			Photos & videos
		</a>
	);

	return (
		<Section id={id} title={title} action={mediaLink}>
			<div className="grid gap-6 md:grid-cols-2">
				{PROJECTS.main.map((p) => (
					<Project key={p.title} {...p} />
				))}
			</div>

			<Stack count={PROJECTS.more.length} preview={<Project {...PROJECTS.more[0]} small />}>
				<div className="grid gap-4 md:grid-cols-3">
					{PROJECTS.more.map((p) => (
						<Project key={p.title} {...p} small />
					))}
				</div>
			</Stack>
		</Section>
	);
}

// A card with a soft light that follows the cursor.
// The featured card spans the full width; the equation card spans two rows so the cards beside it stack.
function Project({ title, context, tags, date, icon, featured, equation, link, text, small }) {
	const onMouseMove = (e) => {
		const r = e.currentTarget.getBoundingClientRect();
		e.currentTarget.style.setProperty('--x', `${e.clientX - r.left}px`);
		e.currentTarget.style.setProperty('--y', `${e.clientY - r.top}px`);
	};

	return (
		<article
			onMouseMove={onMouseMove}
			className={`spotlight group relative flex flex-col overflow-hidden ${small ? 'p-5' : 'p-6'} ${CARD} ${
				featured ? 'md:col-span-2 md:grid md:grid-cols-[2fr_3fr] md:gap-8 md:p-8' : equation ? 'md:row-span-2' : ''
			}`}
		>
			<div>
				<div className="flex items-start justify-between gap-4">
					<Logo icon={icon} size={small ? 'h-10 w-10' : 'h-12 w-12'} />
					<span className={`text-sm ${MUTED}`}>{date}</span>
				</div>
				<h3 className={`mt-4 font-semibold ${featured ? 'text-2xl' : small ? 'text-base' : 'text-lg'}`}>{title}</h3>
				{context && <p className="text-neutral-600 dark:text-neutral-400">{context}</p>}
				<div className="mt-3 flex flex-wrap gap-2">
					{tags.map((t) => (
						<Chip key={t}>{t}</Chip>
					))}
				</div>
			</div>

			<div className="flex flex-1 flex-col">
				<div className={`mt-4 space-y-3 leading-relaxed text-neutral-700 dark:text-neutral-300 ${small ? 'text-sm' : ''} ${featured ? 'md:mt-0' : ''}`}>
					{text.map((t) => (
						<p key={t}>{t}</p>
					))}
				</div>
				{equation && <Equation />}
				{link && <ProjectLink {...link} className="mt-auto self-start pt-5" />}
			</div>
		</article>
	);
}

function ProjectLink({ label, url, className }) {
	return (
		<a
			href={url}
			target="_blank"
			rel="noopener noreferrer"
			className={`inline-flex items-center gap-1 text-sm font-semibold text-sky-700 hover:text-sky-900 dark:text-sky-300 dark:hover:text-sky-100 ${className}`}
		>
			{label}
			<ArrowUpRight className="h-4 w-4" />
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
		<div className="mt-4 space-y-3 overflow-x-auto rounded-lg bg-white/60 px-4 py-3 text-lg text-neutral-800 ring-1 ring-neutral-900/5 dark:bg-white/5 dark:text-neutral-200 dark:ring-white/10">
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
