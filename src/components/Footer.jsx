import { LINKEDIN_DRAFT, LINKS } from '../data';
import { Draft } from './Section';

const FOOTER_LINKS = [
	['ruel.sinha.can@gmail.com', LINKS.email],
	['GitHub', LINKS.github],
	['LinkedIn', LINKS.linkedin],
	['Resume', LINKS.resume],
];

export default function Footer() {
	return (
		<footer className="mt-16 border-t border-neutral-900/10 py-10 dark:border-white/10">
			<ul className="flex flex-wrap justify-center gap-x-8 gap-y-2 px-4 text-neutral-600 dark:text-neutral-400">
				{FOOTER_LINKS.map(([label, href]) => (
					<li key={label}>
						<a
							href={href}
							target={href.startsWith('mailto:') ? undefined : '_blank'}
							rel="noopener noreferrer"
							className="hover:text-neutral-900 dark:hover:text-white"
						>
							{label}
						</a>
					</li>
				))}
			</ul>
			<Draft className="mx-auto mt-6 w-fit max-w-[calc(100%-2rem)]">{LINKEDIN_DRAFT}</Draft>
		</footer>
	);
}
