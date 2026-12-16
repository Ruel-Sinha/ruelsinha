import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowDown, FileText, Github, Linkedin, Mail, MoveLeft } from 'lucide-react';
import { IN_BROWSER } from '../browser';
import { LINKS } from '../data';
import { BUTTON } from './Section';
import SectionLink from './SectionLink';

const BUTTONS = [
	{ label: 'Resume', href: LINKS.resume, Icon: FileText },
	{ label: 'GitHub', href: LINKS.github, Icon: Github },
	{ label: 'LinkedIn', href: LINKS.linkedin, Icon: Linkedin },
	{ label: 'Email', href: LINKS.email, Icon: Mail },
];

const HINT_KEY = 'snake-hint-seen';

// Quick facts under the introduction: [label, value].
const FACTS = [
	['Graduating', 'Apr 2031'],
	['1A average', 'About 96% (expected)'],
	['Co-op term', 'May 10 – Aug 20, 2027'],
];

const QUICK_LINK = 'inline-flex items-center gap-1 text-lg text-neutral-500 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white';

export default function About({ id }) {
	// The first-visit hint (like the one in Skills): an arrow pointing at the snake, which glows until the area is hovered.
	const [hint, setHint] = useState(() => IN_BROWSER && !localStorage.getItem(HINT_KEY));
	const seen = () => {
		if (!hint) return;
		setHint(false);
		localStorage.setItem(HINT_KEY, '1');
	};

	return (
		<motion.section
			id={id}
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.6 }}
			className="mx-auto flex min-h-[70vh] w-full max-w-4xl scroll-mt-20 flex-col justify-center gap-10 px-4 py-12 md:flex-row md:items-center md:justify-between"
		>
			<div className="min-w-0">
				<h1 className="text-5xl font-bold tracking-tight sm:text-6xl">Ruel Sinha</h1>

				<p className="mt-6 max-w-2xl text-xl leading-8 text-neutral-700 dark:text-neutral-300">
					I’m a student at the{' '}
					<a href="https://uwaterloo.ca/" target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">
						University of Waterloo
					</a>
					, studying Software Engineering (Honours, Co-op).
				</p>
				<p className="mt-2 max-w-2xl text-xl leading-8 text-neutral-700 dark:text-neutral-300">
					I program competition robots in C++ on Waterloo’s VEX&nbsp;U design team, and I wrote a two-player Snake in C++ that runs in the browser.
				</p>
				<p className="mt-2 text-xl text-neutral-700 dark:text-neutral-300">I’m looking for a co-op position for May to August 2027.</p>

				<dl className="mt-6 flex flex-wrap gap-x-8 gap-y-3">
					{FACTS.map(([label, value]) => (
						<div key={label}>
							<dt className="text-sm text-neutral-500 dark:text-neutral-400">{label}</dt>
							<dd className="font-medium">{value}</dd>
						</div>
					))}
				</dl>

				<div className="mt-8 flex flex-wrap gap-3">
					{BUTTONS.map(({ label, href, Icon }) => (
						<a key={label} href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer" className={BUTTON}>
							<Icon className="h-5 w-5" />
							{label}
						</a>
					))}
				</div>

				<SectionLink id="skills" className={`mt-8 ${QUICK_LINK}`}>
					<ArrowDown className="h-5 w-5" />
					See skills
				</SectionLink>
			</div>

			<div className="flex shrink-0 flex-col items-center gap-3 lg:-mr-10 xl:-mr-32">
				{/* Nothing is drawn here: the background canvas colours the dots behind it and draws a snake
				    wandering along them (Background.jsx). The coloured dots reach a little further, behind the text. */}
				<div className="relative w-full">
					<div data-dot-highlight className="pointer-events-none absolute inset-x-0 -inset-y-[26px] md:-left-[78px]" />
					<a
						href="/snake/"
						data-dot-snake
						aria-label="Play Multiplayer Snake"
						data-glow={hint || undefined}
						onPointerEnter={seen}
						onFocus={seen}
						className="relative block h-72 w-full outline-offset-4 focus-visible:outline-2 focus-visible:outline-emerald-500 md:size-80 lg:size-88 xl:size-104"
					>
						<AnimatePresence>
							{hint && (
								<motion.span
									key="arrow"
									aria-hidden
									initial={{ opacity: 0 }}
									animate={{ opacity: 1, x: [3, 0, 3] }}
									exit={{ opacity: 0 }}
									transition={{ x: { duration: 1.2, repeat: Infinity, ease: 'easeInOut' } }}
									className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-1 text-sm font-medium text-red-500 lg:-right-11"
								>
									<MoveLeft className="h-6 w-6" />
									click
								</motion.span>
							)}
						</AnimatePresence>
					</a>
				</div>
				<SectionLink id="projects" className={QUICK_LINK}>
					<ArrowDown className="h-5 w-5" />
					See more projects
				</SectionLink>
			</div>
		</motion.section>
	);
}
