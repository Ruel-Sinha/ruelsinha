import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { PROJECTS, STUDIO } from '../data';
import BattleRobot from './demos/BattleRobot';
import LedCube from './demos/LedCube';
import Microgrid from './demos/Microgrid';
import { PANEL } from './demos/shared';
import SnakeLive from './demos/SnakeLive';
import ReactionTest from './ReactionTest';
import Section, { BODY, CARD, Chip, HEAD, MORE, MUTED, SPLIT, TEXT_LINK, VISUAL } from './Section';
import SectionLink from './SectionLink';
import Trajectory, { Equations } from './Trajectory';

export default function Projects({ id, title }) {
	return (
		<Section id={id} title={title}>
			<nav aria-label="Projects" className="-mt-3 mb-8 flex flex-wrap gap-x-5 gap-y-1.5">
				{PROJECTS.map(({ id, short }) => (
					<SectionLink key={id} id={id} className={TEXT_LINK}>
						{short}
					</SectionLink>
				))}
			</nav>
			<Cards projects={PROJECTS.filter((p) => !p.studio)} />
			<div className={`mb-3 mt-12 flex flex-wrap items-baseline gap-x-3 gap-y-1 text-sm ${MUTED}`}>
				<h3 className="font-semibold uppercase tracking-wider">{STUDIO.title}</h3>
				<p>{STUDIO.intro}</p>
			</div>
			<Cards projects={PROJECTS.filter((p) => p.studio)} headed />
		</Section>
	);
}

// A link to the first card under a heading stops a little higher, so the heading stays in view.
function Cards({ projects, headed }) {
	return (
		<div className="grid gap-8">
			{projects.map((p, i) => (
				<Project key={p.id} {...p} underHeading={headed && i === 0} />
			))}
		</div>
	);
}

// Left: the heading, the tags, the text and the links. Right: a demo or a photo.
// "How it works" opens under both, across the whole card.
function Project({ id, title, context, tags, date, icon: Icon, demo, links, text, photo, how, underHeading }) {
	const [open, setOpen] = useState(false);
	const words = [how?.map((t) => <p key={t}>{t}</p>), demo === 'trajectory' && <Equations key="equations" />].flat().filter(Boolean);
	const picture = demo === 'robot' && <BattleRobot />;
	const folded = words.length > 0 || picture;

	return (
		<article id={id} className={`p-6 md:p-8 ${underHeading ? 'scroll-mt-36' : 'scroll-mt-24'} ${CARD} ${demo ? SPLIT : ''}`}>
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

			{demo && (
				<div className={VISUAL}>
					<Visual demo={demo} photo={photo} />
				</div>
			)}

			<div className={`${BODY} ${demo ? '' : 'max-w-3xl'}`}>
				<div className="space-y-3 leading-relaxed text-neutral-700 dark:text-neutral-300">
					{text.map((t) => (
						<p key={t}>{t}</p>
					))}
				</div>

				{(links || folded) && (
					<div className="mt-auto flex flex-wrap items-center gap-x-6 gap-y-2 pt-5">
						{links?.map(({ label, url }) => (
							<a key={label} href={url} target="_blank" rel="noopener noreferrer" className={TEXT_LINK}>
								{label}
								<ArrowUpRight className="h-4 w-4" />
							</a>
						))}
						{folded && (
							<button type="button" onClick={() => setOpen(!open)} aria-expanded={open} aria-controls={`${id}-how`} className={TEXT_LINK}>
								How it works
								<ChevronDown className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`} />
							</button>
						)}
					</div>
				)}
			</div>

			{folded && (
				// Stays in the page while shut, and is shown open without JavaScript (data-fold in index.css).
				<div id={`${id}-how`} data-fold className={`${MORE} ${open ? '' : 'hidden'}`}>
					<div className={`mt-6 border-t border-neutral-900/10 pt-5 text-sm leading-relaxed text-neutral-700 dark:border-white/10 dark:text-neutral-300 ${words.length && picture ? 'grid items-start gap-x-8 gap-y-5 lg:grid-cols-2' : ''}`}>
						{words.length > 0 && <div className="min-w-0 max-w-3xl space-y-4">{words}</div>}
						{picture && <div className="min-w-0 max-w-xl">{picture}</div>}
					</div>
				</div>
			)}
		</article>
	);
}

function Visual({ demo, photo }) {
	if (demo === 'snake') return <SnakeLive />;
	if (demo === 'microgrid') return <Microgrid />;
	if (demo === 'trajectory') return <Trajectory />;
	if (demo === 'cube') return <LedCube photo={photo} />;
	if (demo === 'reaction') return <ReactionTest />;
	if (demo === 'robot') return <Photo {...photo} />;
	return null;
}

// The width and height are the file's own, so the page keeps the picture's place while it loads.
function Photo({ src, alt, caption, width, height }) {
	return (
		<figure className={`min-w-0 ${PANEL}`}>
			<img src={src} alt={alt} width={width} height={height} loading="lazy" className="block h-auto w-full" />
			{caption && <figcaption className="border-t border-neutral-900/5 px-3 py-2 text-sm text-neutral-700 dark:border-white/10 dark:text-neutral-300">{caption}</figcaption>}
		</figure>
	);
}
