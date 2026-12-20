import { DESIGN_TEAM as team } from '../data';
import VexMotion from './demos/VexMotion';
import Section, { BODY, CARD, Draft, ExternalLink, HEAD, Logo, MUTED, MORE, SPLIT, VISUAL } from './Section';

// The design team: what it is and what Ruel worked on, with drawings of two of the ideas beside it.
// The card is laid out like a project card (see SPLIT in Section.jsx).
// (Tutoring, volunteering and other work are further down the page: components/Work.jsx.)
export default function Experience({ id, title }) {
	return (
		<Section id={id} title={title}>
			<article className={`p-6 md:p-8 ${CARD} ${SPLIT}`}>
				<header className={HEAD}>
					<div className="flex items-center gap-4">
						<Logo logo={team.logo} />
						<div className="min-w-0">
							<h3 className="text-2xl font-semibold">{team.role}</h3>
							<p className={`mt-1 ${MUTED}`}>
								<ExternalLink href={team.url}>{team.team}</ExternalLink> · {team.date}
							</p>
						</div>
					</div>
					<p className="mt-5 leading-relaxed text-neutral-700 dark:text-neutral-300">{team.intro}</p>
				</header>

				<div className={VISUAL}>
					<VexMotion />
				</div>

				<div className={BODY}>
					<dl className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
						{team.work.map(({ icon: Icon, title, text }) => (
							<div key={title}>
								<dt className="flex items-center gap-2 font-semibold">
									<Icon aria-hidden className="h-5 w-5 shrink-0 text-sky-700 dark:text-sky-300" />
									{title}
								</dt>
								<dd className="mt-1 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{text}</dd>
							</div>
						))}
					</dl>
				</div>

				<div className={MORE}>
					<Draft className="mt-6">{team.draft}</Draft>
				</div>
			</article>
		</Section>
	);
}
