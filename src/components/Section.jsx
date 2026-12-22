import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';

// gradient and dot pattern in index.css.
export const CARD = 'card border border-neutral-900/10 dark:border-white/10 whitespace-pre-line';

export const BUTTON =
	'inline-flex items-center gap-2 bg-sky-100 px-5 py-2 font-semibold text-sky-950 ring-1 ring-sky-900/10 transition-colors hover:bg-sky-200 dark:bg-sky-950 dark:text-sky-50 dark:ring-white/10 dark:hover:bg-sky-900';

export const MUTED = 'text-neutral-500 dark:text-neutral-400';

// One width for the header, the top of the page, every section and every card, so their edges line up.
export const WIDTH = 'mx-auto w-full max-w-6xl px-4';

// One grid for every card that has a picture or a demo: the heading and the text on the left, the visual on the right,
// its top level with the heading. Under both, across the whole card, anything more ("How it works").
// On a phone they stack: heading, visual, text, more.
// The children take their places with HEAD, VISUAL, BODY and MORE. BODY is a column, so its last child can sit at its foot
// (mt-auto), level with the foot of the visual.
export const SPLIT =
	"grid gap-x-8 [grid-template-areas:'head'_'visual'_'body'_'more'] md:grid-cols-[minmax(0,1fr)_minmax(0,20rem)] md:grid-rows-[auto_1fr_auto] md:[grid-template-areas:'head_visual'_'body_visual'_'more_more'] lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)]";
export const HEAD = 'min-w-0 [grid-area:head]';
export const VISUAL = 'mt-5 min-w-0 [grid-area:visual] md:mt-0';
export const BODY = 'mt-5 flex min-w-0 flex-col [grid-area:body]';
export const MORE = 'min-w-0 [grid-area:more]';

// A link written as text: a card's link to the code or the paper, "Play it yourself".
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

// The button that opens a fold.
export function FoldButton({ open, onClick, controls, children }) {
	return (
		<button
			type="button"
			onClick={onClick}
			aria-expanded={open}
			aria-controls={controls}
			className="inline-flex cursor-pointer items-center gap-1.5 border border-sky-700/25 bg-sky-600/10 px-3 py-1.5 text-sm font-semibold text-sky-900 transition-colors hover:bg-sky-600/20 dark:border-sky-300/25 dark:bg-sky-300/10 dark:text-sky-100 dark:hover:bg-sky-300/20"
		>
			{children}
			<ChevronDown className={`h-4 w-4 transition-transform duration-300 ${open ? 'rotate-180' : ''}`} />
		</button>
	);
}

// The fold itself. It slides open and shut, stays in the page while shut, and is shown open without JavaScript (data-fold in index.css).
export function Fold({ id, open, instant, className = '', children }) {
	return (
		<div
			id={id}
			data-fold
			className={`grid ${instant ? '' : 'transition-[grid-template-rows,opacity,visibility] duration-300 ease-out motion-reduce:transition-none'} ${open ? 'grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0'} ${className}`}
		>
			<div className="min-h-0 overflow-hidden">{children}</div>
		</div>
	);
}
