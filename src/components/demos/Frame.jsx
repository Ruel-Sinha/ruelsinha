import { Pause, Play } from 'lucide-react';
import { PANEL } from './shared';

// The frame every project demo sits in.

const ICON_BUTTON =
	'inline-flex h-7 cursor-pointer items-center gap-1 px-1.5 text-xs font-semibold text-neutral-600 transition-colors hover:bg-neutral-900/5 hover:text-neutral-900 dark:text-neutral-300 dark:hover:bg-white/10 dark:hover:text-white';

const TAB = 'relative -mb-px cursor-pointer border-r border-neutral-900/10 px-3.5 py-2 text-sm font-semibold transition-colors dark:border-white/10';
const TAB_ON = 'bg-white/80 text-sky-900 shadow-[inset_0_2px_0_var(--color-sky-600)] dark:bg-white/10 dark:text-sky-100 dark:shadow-[inset_0_2px_0_var(--color-sky-300)]';
const TAB_OFF = 'text-neutral-600 hover:bg-white/60 hover:text-neutral-900 dark:text-neutral-400 dark:hover:bg-white/5 dark:hover:text-white';

// The caption of the tab that is showing (`show`), out of `texts`, one for each tab.
// It takes the room of the longest one, so the frame keeps its height when the tab changes.
export function Captions({ texts, show }) {
	return (
		<span className="grid">
			{Object.entries(texts).map(([id, text]) => (
				<span key={id} aria-hidden={id !== show} className={`[grid-area:1/1] ${id === show ? '' : 'invisible'}`}>
					{text}
				</span>
			))}
		</span>
	);
}

// The frame: the demo, with a caption below that says what it shows. `note` is small print under the caption.
// `tabs` are the demo's views, as [id, name] pairs: a row of tabs above it, with `tab` the one showing.
// `extra` sits at the end of that row, before the pause button. Without tabs, the pause button sits beside the caption.
export default function DemoFrame({ tabs, tab, onTab, extra, paused, onToggle, caption, note, className = '', children }) {
	const pause = onToggle && (
		<button type="button" onClick={onToggle} aria-label={paused ? 'Play the animation' : 'Pause the animation'} className={ICON_BUTTON}>
			{paused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
		</button>
	);
	return (
		<figure className={`@container min-w-0 ${PANEL} ${className}`}>
			{tabs && (
				<div className="flex items-stretch justify-between border-b border-neutral-900/10 bg-neutral-900/[0.04] dark:border-white/10 dark:bg-black/20">
					<div role="tablist" className="flex">
						{tabs.map(([id, name]) => (
							<button key={id} type="button" role="tab" aria-selected={id === tab} onClick={() => onTab(id)} className={`${TAB} ${id === tab ? TAB_ON : TAB_OFF}`}>
								{name}
							</button>
						))}
					</div>
					<div className="flex shrink-0 items-center gap-0.5 pr-1.5">
						{extra}
						{pause}
					</div>
				</div>
			)}
			{children}
			{(caption || note) && (
				<figcaption className={`grow border-t border-neutral-900/5 py-2 pl-3 text-sm leading-relaxed text-neutral-700 dark:border-white/10 dark:text-neutral-300 ${tabs || !pause ? 'pr-3' : 'flex items-start justify-between gap-3 pr-1.5'}`}>
					<div className="min-w-0">
						{caption}
						{note && <span className="mt-1 block text-xs text-neutral-500 dark:text-neutral-400">{note}</span>}
					</div>
					{!tabs && pause}
				</figcaption>
			)}
		</figure>
	);
}
