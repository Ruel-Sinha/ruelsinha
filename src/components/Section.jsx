import { motion } from 'framer-motion';
import { SHOW_DRAFTS } from '../data';

// gradient and dot pattern in index.css.
export const CARD = 'card border-2 border-neutral-900/10 dark:border-white/10 whitespace-pre-line';

export const BUTTON =
	'inline-flex items-center gap-2 bg-sky-100 px-5 py-2 font-semibold text-sky-950 ring-1 ring-sky-900/10 transition-colors hover:bg-sky-200 dark:bg-sky-950 dark:text-sky-50 dark:ring-white/10 dark:hover:bg-sky-900';

export const MUTED = 'text-neutral-500 dark:text-neutral-400';

// One width for the header, the top of the page, every section and every card, so their edges line up.
export const WIDTH = 'mx-auto w-full max-w-6xl px-4';

// One grid for every card that has a picture or a demo: the heading and the text on the left, the visual on the right,
// its top level with the heading. Under both, across the whole card, anything more (the longer explanation, a Draft note).
// On a phone they stack: heading, visual, text, more.
// The children take their places with HEAD, VISUAL, BODY and MORE. BODY is a column, so its last child can sit at its foot
// (mt-auto), level with the foot of the visual.
export const SPLIT =
	"grid gap-x-8 [grid-template-areas:'head'_'visual'_'body'_'more'] md:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] md:grid-rows-[auto_1fr_auto] md:[grid-template-areas:'head_visual'_'body_visual'_'more_more'] lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]";
export const HEAD = 'min-w-0 [grid-area:head]';
export const VISUAL = 'mt-5 min-w-0 [grid-area:visual] md:mt-0';
export const BODY = 'mt-5 flex min-w-0 flex-col [grid-area:body]';
export const MORE = 'min-w-0 [grid-area:more]';

// A link or a toggle written as text: the evidence link on a card, "How it works", "Play it yourself".
export const TEXT_LINK =
	'inline-flex cursor-pointer items-center gap-1 text-sm font-semibold text-sky-800 underline-offset-4 hover:underline dark:text-sky-200';

// A page section with an id that the header tabs and the URL point to.
export default function Section({ id, title, action, children }) {
	return (
		<motion.section
			id={id}
			initial={{ opacity: 0, y: 20 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: '-80px' }}
			transition={{ duration: 0.5, ease: 'easeOut' }}
			className={`scroll-mt-20 py-14 ${WIDTH}`}
		>
			<div className="mb-8 flex flex-wrap items-center justify-between gap-4">
				<h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
				{action}
			</div>
			{children}
		</motion.section>
	);
}

export function Chip({ children }) {
	return (
		<span className="bg-sky-900/5 px-2.5 py-0.5 text-xs font-medium text-sky-950 ring-1 ring-sky-900/10 dark:bg-sky-300/10 dark:text-sky-100 dark:ring-sky-200/15">
			{children}
		</span>
	);
}

// A logo image or a lucide icon, on a small tile.
export function Logo({ logo, icon: Icon, size = 'h-14 w-14' }) {
	return (
		<div
			className={`flex shrink-0 items-center justify-center overflow-hidden p-1 ring-1 ring-neutral-900/5 dark:ring-white/10 ${size} ${
				logo ? 'bg-white' : 'bg-sky-100/70 text-sky-900 dark:bg-sky-300/10 dark:text-sky-200'
			}`}
		>
			{logo ? <img src={logo} alt="" loading="lazy" className="h-full w-full object-contain" /> : <Icon className="h-1/2 w-1/2" />}
		</div>
	);
}

// A question for Ruel about the item it sits in, until it is settled (see DRAFTS in data.js).
export function Draft({ children, className = 'mt-4' }) {
	if (!SHOW_DRAFTS || !children) return null;
	return (
		<p data-draft className={`border-2 border-dashed border-amber-500/70 bg-amber-50 px-3 py-2 text-sm leading-relaxed text-amber-950 dark:bg-amber-400/10 dark:text-amber-100 ${className}`}>
			<span className="mr-2 text-xs font-bold uppercase tracking-wide">Draft</span>
			{children}
		</p>
	);
}

export function ExternalLink({ href, className = '', children }) {
	if (!href) return children;
	return (
		<a
			href={href}
			target="_blank"
			rel="noopener noreferrer"
			className={`underline decoration-neutral-400/60 underline-offset-4 transition-colors hover:decoration-current ${className}`}
		>
			{children}
		</a>
	);
}
