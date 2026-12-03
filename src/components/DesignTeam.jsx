import { DESIGN_TEAM as team } from '../data';
import Section, { CARD, ExternalLink, Logo, MUTED } from './Section';

export default function DesignTeam({ id, title }) {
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

				<div className="mt-6 grid gap-3 sm:grid-cols-2">
					{team.work.map(({ icon: Icon, title, text }) => (
						<div
							key={title}
							className="rounded-lg bg-white/60 p-4 ring-1 ring-neutral-900/5 transition hover:-translate-y-0.5 hover:ring-sky-500/30 dark:bg-white/5 dark:ring-white/10 dark:hover:ring-sky-300/30"
						>
							<div className="flex items-center gap-2">
								<Icon className="h-5 w-5 text-sky-700 dark:text-sky-300" />
								<h4 className="font-semibold">{title}</h4>
							</div>
							<p className="mt-2 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{text}</p>
						</div>
					))}
				</div>
			</article>
		</Section>
	);
}
