import { motion } from 'framer-motion';
import { FileText, Github, Linkedin, Mail } from 'lucide-react';
import { LINKS } from '../data';
import SnakeLive from './demos/SnakeLive';
import { BUTTON, WIDTH } from './Section';
import SectionLink from './SectionLink';

const BUTTONS = [
	{ label: 'Resume', href: LINKS.resume, Icon: FileText },
	{ label: 'Email', href: LINKS.email, Icon: Mail },
];
const PROFILES = [
	{ label: 'GitHub', href: LINKS.github, Icon: Github },
	{ label: 'LinkedIn', href: LINKS.linkedin, Icon: Linkedin },
];

// [value, what it is, the id of the section that backs it up]
const HIGHLIGHTS = [
	['99.67%', 'admission average', 'education'],
	['5/5 on five AP exams', 'CS A and both Physics C self-studied', 'awards-exams'],
	['Tied for 8th', 'CEMC Fryer Contest 2023, 5,500+ contestants', 'awards-contests'],
	['Honour Orchestra', 'BC Provincial, 2024 and 2025', 'awards-music'],
];

// On a wide screen the text and the game share one row, so the last tile and the game end on the same line.
// On a phone, one after the other.
const AREAS = "[grid-template-areas:'text'_'demo'] lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:[grid-template-areas:'text_demo'_'strip_strip']";

export default function About({ id }) {
	return (
		<motion.section
			id={id}
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.6 }}
			className={`grid scroll-mt-20 content-center gap-x-12 gap-y-6 pb-4 pt-10 md:min-h-[calc(100dvh_-_4rem)] ${AREAS} ${WIDTH}`}
		>
			<div className="min-w-0 [grid-area:text]">
				<p className="text-sm font-semibold text-emerald-800 dark:text-emerald-300">
					<span aria-hidden className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500 align-middle" />
					Looking for a 4-month co-op: May 10 – Aug 20, 2027
				</p>

				<h1 className="mt-3 text-5xl font-bold tracking-tight sm:text-6xl">Ruel Sinha</h1>
				<p className="mt-3 text-xl font-medium text-neutral-800 dark:text-neutral-200">
					Software Engineering ·{' '}
					<a href="https://uwaterloo.ca/" target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
						University of Waterloo
					</a>
				</p>

				<p className="mt-4 max-w-2xl text-xl leading-8 text-neutral-700 dark:text-neutral-300">
					I program competition robots in C++, build mathematical models and write classical music.
				</p>

				<div className="mt-7 flex flex-wrap items-center gap-x-3 gap-y-3">
					{BUTTONS.map(({ label, href, Icon }) => (
						<a key={label} href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer" className={BUTTON}>
							<Icon className="h-5 w-5" />
							{label}
						</a>
					))}
					{PROFILES.map(({ label, href, Icon }) => (
						<a
							key={label}
							href={href}
							target="_blank"
							rel="noopener noreferrer"
							className="inline-flex items-center gap-1.5 px-2 py-2 font-medium text-neutral-600 underline-offset-4 transition-colors hover:text-neutral-900 hover:underline dark:text-neutral-400 dark:hover:text-white"
						>
							<Icon className="h-5 w-5" />
							{label}
						</a>
					))}
				</div>

				<ul className="mt-8 grid max-w-2xl grid-cols-2 gap-3">
					{HIGHLIGHTS.map(([value, label, target]) => (
						<li key={value}>
							<SectionLink
								id={target}
								className="block h-full bg-white/60 px-4 py-3 ring-1 ring-neutral-900/5 transition-colors hover:bg-white/90 dark:bg-white/5 dark:ring-white/10 dark:hover:bg-white/10"
							>
								<span className="block bg-linear-to-r from-sky-600 to-emerald-600 bg-clip-text text-lg font-bold text-transparent sm:text-xl dark:from-sky-300 dark:to-emerald-300">
									{value}
								</span>
								<span className="mt-0.5 block text-sm leading-snug text-neutral-600 dark:text-neutral-400">{label}</span>
							</SectionLink>
						</li>
					))}
				</ul>
			</div>

			<div className="mx-auto flex w-full min-w-0 max-w-sm flex-col [grid-area:demo] lg:max-w-none">
				<SnakeLive hero />
			</div>

			{/* Nothing is drawn here: the background canvas draws a snake wandering along its dots inside this strip (Background.jsx). */}
			<div data-dot-snake aria-hidden className="pointer-events-none hidden h-32 [grid-area:strip] lg:block" />
		</motion.section>
	);
}
