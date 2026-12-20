import { Pause, Play } from 'lucide-react';
import { PANEL } from './shared';

// The frame every project demo sits in.

const ICON_BUTTON =
	'inline-flex h-7 cursor-pointer items-center gap-1 px-1.5 text-xs font-semibold text-neutral-600 transition-colors hover:bg-neutral-900/5 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white';

// The frame: a label and a pause button above the demo, and a caption below that says what it shows.
// `controls` are extra buttons beside the pause button; `note` is small print under the caption.
// A label written "name · detail" drops the detail in a narrow frame, so the top row stays on one line.
// Without a label there is no top row, and the pause button sits beside the caption (the demo at the top of the page).
export default function DemoFrame({ label, paused, onToggle, controls, caption, note, className = '', children }) {
	const [name, detail] = (label ?? '').split(' · ');
	const pause = onToggle && (
		<button type="button" onClick={onToggle} aria-label={paused ? 'Play the animation' : 'Pause the animation'} className={ICON_BUTTON}>
			{paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
		</button>
	);
	return (
		<figure className={`@container min-w-0 ${PANEL} ${className}`}>
			{label && (
				<div className="flex min-h-9 items-center justify-between gap-3 border-b border-neutral-900/5 py-1 pl-3 pr-1.5 dark:border-white/10">
					<p className="whitespace-nowrap text-[11px] font-semibold uppercase tracking-wider text-neutral-500 dark:text-neutral-400">
						{name}
						{detail && <span className="hidden @[21rem]:inline"> · {detail}</span>}
					</p>
					<div className="flex shrink-0 items-center gap-0.5">
						{controls}
						{pause}
					</div>
				</div>
			)}
			{children}
			{(caption || note) && (
				<figcaption className={`border-t border-neutral-900/5 py-2 pl-3 text-sm leading-relaxed text-neutral-700 dark:border-white/10 dark:text-neutral-300 ${label ? 'pr-3' : 'flex items-start justify-between gap-3 pr-1.5'}`}>
					<div className="min-w-0">
						{caption}
						{note && <span className="mt-1 block text-xs text-neutral-500 dark:text-neutral-400">{note}</span>}
					</div>
					{!label && pause}
				</figcaption>
			)}
		</figure>
	);
}

// A small text button for a demo's header (a toggle when `pressed` is given).
export function DemoButton({ pressed, onClick, children, ...props }) {
	return (
		<button
			type="button"
			onClick={onClick}
			aria-pressed={pressed}
			className={`${ICON_BUTTON} ${pressed ? 'bg-sky-600/15 text-sky-900! dark:bg-sky-300/20 dark:text-sky-100!' : ''}`}
			{...props}
		>
			{children}
		</button>
	);
}
