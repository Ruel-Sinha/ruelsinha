import { DESIGN_TEAM as team } from '../data';
import VexMotion from './demos/VexMotion';
import Section, { CARD, Draft, ExternalLink, Logo, MUTED } from './Section';

// The design team: what it is and what Ruel worked on, with drawings of two of the ideas beside it.
// (Tutoring, volunteering and other work are further down the page: components/Work.jsx.)
export default function Experience({ id, title }) {
	return (
		<Section id={id} title={title}>
			<article className={`p-6 sm:p-8 ${CARD}`}>
				<div className="flex items-center gap-5">
					<Logo logo={team.logo} size="h-16 w-16" />
					<div className="flex-1">
						<h3 className="text-xl font-semibold">{team.role}</h3>
						<p className="text-neutral-700 dark:text-neutral-300">
							<ExternalLink href={team.url}>{team.team}</ExternalLink>
						</p>
						<p className={`mt-1 text-sm ${MUTED}`}>{team.date}</p>
					</div>
				</div>

				<p className="mt-6 text-lg leading-relaxed text-neutral-700 dark:text-neutral-300">{team.intro}</p>

				<div className="mt-6 grid items-start gap-6 md:grid-cols-2 md:gap-8">
					<div className="grid gap-3">
						{team.work.map(({ icon: Icon, title, text }) => (
							<div key={title} className="bg-white/60 p-4 ring-1 ring-neutral-900/5 dark:bg-white/5 dark:ring-white/10">
								<div className="flex items-center gap-2">
									<Icon className="h-5 w-5 text-sky-700 dark:text-sky-300" />
									<h4 className="font-semibold">{title}</h4>
								</div>
								<p className="mt-2 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{text}</p>
							</div>
						))}
					</div>
					<VexMotion />
				</div>
				<Draft className="mt-6">{team.draft}</Draft>
			</article>
		</Section>
	);
}
