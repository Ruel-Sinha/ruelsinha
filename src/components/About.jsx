import { motion } from 'framer-motion';
import { FileText, Github, Linkedin, Mail } from 'lucide-react';
import { HERO_DRAFT, LINKS, SHOW_DRAFTS } from '../data';
import { HERO_DEMOS, setHeroDemo, useHeroDemo } from '../heroDemo';
import LedCube from './demos/LedCube';
import SnakeLive from './demos/SnakeLive';
import { BUTTON, Draft, WIDTH } from './Section';
import SectionLink from './SectionLink';

// The two things a recruiter does next are buttons. The profiles are quieter links beside them.
const BUTTONS = [
	{ label: 'Resume', href: LINKS.resume, Icon: FileText },
	{ label: 'Email', href: LINKS.email, Icon: Mail },
];
const PROFILES = [
	{ label: 'GitHub', href: LINKS.github, Icon: Github },
	{ label: 'LinkedIn', href: LINKS.linkedin, Icon: Linkedin },
];

// Four things to know at a glance: [value, what it is, the id of the card or section that backs it up].
const HIGHLIGHTS = [
	['99.67%', 'admission average', 'education'],
	['1.91× speedup', 'on a C++ parallel benchmark', 'heat'],
	['Group I Honour Roll', 'CEMC Fryer Contest, 2023', 'awards-contests'],
	['Honour Orchestra', 'BC Provincial, 2024 and 2025', 'awards-music'],
];

// Where each part sits. On a wide screen: the text on the left and the demo on the right, in one row,
// so the last tile and the demo end on the same line; the Draft notes under them, in a row of their own.
// On a phone, one after another.
const AREAS =
	"[grid-template-areas:'text'_'note'_'demo'_'switch'] lg:grid-cols-[minmax(0,1fr)_minmax(0,22rem)] lg:[grid-template-areas:'text_demo'_'note_switch'_'strip_strip']";
const DEMO_WIDTH = 'mx-auto w-full min-w-0 max-w-sm lg:max-w-none';

export default function About({ id }) {
	const demo = useHeroDemo();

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
			<Draft className="max-w-2xl self-start [grid-area:note]">{HERO_DRAFT}</Draft>

			{/* The demo's frame is as tall as the text beside it. */}
			<div className={`flex flex-col [grid-area:demo] ${DEMO_WIDTH}`}>{demo === 'cube' ? <LedCube variant="hero" /> : <SnakeLive variant="hero" />}</div>
			{SHOW_DRAFTS && <HeroSwitch demo={demo} />}

			{/* Nothing is drawn here: the background canvas draws a snake wandering along its dots inside this strip (Background.jsx). */}
			<div data-dot-snake aria-hidden className="pointer-events-none hidden h-32 [grid-area:strip] lg:block" />
		</motion.section>
	);
}

// For the preview only: try either demo at the top of the page. The site itself gets one (HERO_DEMO in data.js).
function HeroSwitch({ demo }) {
	return (
		<div data-draft className={`flex flex-wrap items-center gap-x-3 gap-y-2 self-start [grid-area:switch] ${DEMO_WIDTH} border-2 border-dashed border-amber-500/70 bg-amber-50 px-3 py-2 text-sm text-amber-950 dark:bg-amber-400/10 dark:text-amber-100`}>
			<span className="text-xs font-bold uppercase tracking-wide">Draft</span>
			<span className="flex gap-1">
				{HERO_DEMOS.map(([id, label]) => (
					<button
						key={id}
						type="button"
						onClick={() => setHeroDemo(id)}
						aria-pressed={demo === id}
						className={`cursor-pointer px-2 py-0.5 font-semibold ring-1 ring-amber-700/40 transition-colors dark:ring-amber-300/40 ${
							demo === id ? 'bg-amber-500 text-amber-950' : 'hover:bg-amber-500/20'
						}`}
					>
						{label}
					</button>
				))}
			</span>
			<span className="basis-full text-xs">Ruel: which one goes here? This switch is for the preview only.</span>
		</div>
	);
}
