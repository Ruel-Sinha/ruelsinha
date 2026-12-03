import { motion } from 'framer-motion';
import { ArrowDown, FileText, Github, Linkedin, Mail } from 'lucide-react';
import { LINKS } from '../data';
import { BUTTON } from './Section';
import SectionLink from './SectionLink';

const BUTTONS = [
	{ label: 'Resume', href: LINKS.resume, Icon: FileText },
	{ label: 'GitHub', href: LINKS.github, Icon: Github },
	{ label: 'LinkedIn', href: LINKS.linkedin, Icon: Linkedin },
	{ label: 'Email', href: LINKS.email, Icon: Mail },
];

// Sections linked from the top of the page.
const QUICK_LINKS = ['projects', 'skills'];

export default function About({ id }) {
	return (
		<motion.section
			id={id}
			initial={{ opacity: 0, y: 20 }}
			animate={{ opacity: 1, y: 0 }}
			transition={{ duration: 0.6 }}
			className="mx-auto flex min-h-[70vh] w-full max-w-4xl scroll-mt-20 flex-col justify-center px-4 py-12"
		>
			<h1 className="text-5xl font-bold tracking-tight sm:text-6xl">Ruel Sinha</h1>

			<p className="mt-6 max-w-2xl text-xl leading-8 text-neutral-700 dark:text-neutral-300">
				I’m a Software Engineering student at the{' '}
				<a href="https://uwaterloo.ca/" target="_blank" rel="noopener noreferrer" className="font-medium underline underline-offset-4">
					University of Waterloo
				</a>
				.
			</p>
			<p className="mt-2 text-xl text-neutral-700 dark:text-neutral-300">I’m looking for a co-op position for May to August 2027.</p>

			<div className="mt-8 flex flex-wrap gap-3">
				{BUTTONS.map(({ label, href, Icon }) => (
					<a key={label} href={href} target={href.startsWith('mailto:') ? undefined : '_blank'} rel="noopener noreferrer" className={BUTTON}>
						<Icon className="h-5 w-5" />
						{label}
					</a>
				))}
			</div>

			<div className="mt-8 flex flex-wrap gap-x-7 gap-y-2 text-lg text-neutral-500 dark:text-neutral-400">
				{QUICK_LINKS.map((target) => (
					<SectionLink key={target} id={target} className="inline-flex items-center gap-1 transition-colors hover:text-neutral-900 dark:hover:text-white">
						<ArrowDown className="h-5 w-5" />
						See {target}
					</SectionLink>
				))}
			</div>
		</motion.section>
	);
}
