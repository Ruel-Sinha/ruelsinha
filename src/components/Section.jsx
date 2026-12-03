import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronUp } from 'lucide-react';

// `.card` (in index.css) draws the gradient and dot pattern.
export const CARD =
	'card rounded-xl shadow-[0_6px_24px_-10px_rgb(15_23_42/0.25)] ring-1 ring-neutral-900/5 dark:shadow-[0_6px_24px_-10px_rgb(0_0_0/0.7)] dark:ring-white/10';

export const BUTTON =
	'inline-flex items-center gap-2 rounded-full bg-sky-100 px-5 py-2 font-semibold text-sky-950 ring-1 ring-sky-900/10 transition-colors hover:bg-sky-200 dark:bg-sky-950 dark:text-sky-50 dark:ring-white/10 dark:hover:bg-sky-900';

export const MUTED = 'text-neutral-500 dark:text-neutral-400';

// A page section with an id that the header tabs and the URL point to.
export default function Section({ id, title, action, children }) {
	return (
		<motion.section
			id={id}
			initial={{ opacity: 0, y: 20 }}
			whileInView={{ opacity: 1, y: 0 }}
			viewport={{ once: true, margin: '-80px' }}
			transition={{ duration: 0.5, ease: 'easeOut' }}
			className="mx-auto w-full max-w-4xl scroll-mt-20 px-4 py-14"
		>
			<div className="mb-8 flex flex-wrap items-center justify-between gap-4">
				<h2 className="text-3xl font-bold sm:text-4xl">{title}</h2>
				{action}
			</div>
			{children}
		</motion.section>
	);
}

// Less important items. They sit behind the section, small and blurred, until clicked.
// `preview` is drawn in the background; `children` is what appears when it opens.
export function Stack({ count, preview, children }) {
	const [open, setOpen] = useState(false);

	return (
		<AnimatePresence initial={false} mode="popLayout">
			{open ? (
				<motion.div
					key="open"
					initial={{ opacity: 0, y: -30, scale: 0.94, filter: 'blur(4px)' }}
					animate={{ opacity: 1, y: 0, scale: 1, filter: 'blur(0px)' }}
					exit={{ opacity: 0, y: -20, scale: 0.94, filter: 'blur(4px)' }}
					transition={{ duration: 0.4, ease: 'easeOut' }}
					className="mt-8"
				>
					{children}
					<button
						type="button"
						onClick={() => setOpen(false)}
						className={`mx-auto mt-4 flex cursor-pointer items-center gap-1 px-3 py-1 text-xs transition-colors hover:text-neutral-900 dark:hover:text-white ${MUTED}`}
					>
						<ChevronUp className="h-4 w-4" />
						Collapse
					</button>
				</motion.div>
			) : (
				// A div rather than a button, because the preview can contain links.
				<motion.div
					key="closed"
					role="button"
					tabIndex={0}
					aria-label={`Show ${count} more`}
					onClick={() => setOpen(true)}
					onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), setOpen(true))}
					initial={{ opacity: 0 }}
					animate={{ opacity: 1 }}
					exit={{ opacity: 0 }}
					className="group relative mx-auto mt-10 w-[85%] cursor-pointer rounded-xl"
				>
					<div
						inert
						className="max-h-32 origin-top scale-95 overflow-hidden opacity-35 blur-[2px] transition duration-300 mask-[linear-gradient(to_bottom,black_20%,transparent)] group-hover:scale-[0.97] group-hover:opacity-55 group-hover:blur-[1px]"
					>
						{preview}
					</div>
					<span className="absolute left-1/2 top-10 -translate-x-1/2 rounded-full bg-white/50 px-3 py-1 text-xs font-medium text-neutral-600/50 backdrop-blur transition group-hover:text-neutral-900 dark:bg-slate-800/50 dark:text-neutral-300/50 dark:group-hover:text-white">
						see more
					</span>
				</motion.div>
			)}
		</AnimatePresence>
	);
}

export function Chip({ children }) {
	return (
		<span className="rounded-full bg-sky-900/5 px-2.5 py-0.5 text-xs font-medium text-sky-950 ring-1 ring-sky-900/10 dark:bg-sky-300/10 dark:text-sky-100 dark:ring-sky-200/15">
			{children}
		</span>
	);
}

// A logo image or a lucide icon, on a small tile.
export function Logo({ logo, icon: Icon, size = 'h-14 w-14' }) {
	return (
		<div
			className={`flex shrink-0 items-center justify-center overflow-hidden rounded-lg p-1 ring-1 ring-neutral-900/5 dark:ring-white/10 ${size} ${
				logo ? 'bg-white' : 'bg-sky-100/70 text-sky-900 dark:bg-sky-300/10 dark:text-sky-200'
			}`}
		>
			{logo ? <img src={logo} alt="" loading="lazy" className="h-full w-full rounded-md object-contain" /> : <Icon className="h-1/2 w-1/2" />}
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
