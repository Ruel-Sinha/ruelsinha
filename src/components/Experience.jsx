import { DESIGN_TEAM as team, EXPERIENCE } from '../data';
import VexMotion from './demos/VexMotion';
import Section, { CARD, Draft, ExternalLink, Logo, MUTED } from './Section';

// The design team first, with its demo, then the other roles on a timeline.
export default function Experience({ id, title }) {
	return (
		<Section id={id} title={title}>
			<DesignTeam />
			<div className="mt-12">
				<Timeline items={EXPERIENCE} />
			</div>
		</Section>
	);
}

function DesignTeam() {
	return (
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
					<div key={title} className="bg-white/60 p-4 ring-1 ring-neutral-900/5 dark:bg-white/5 dark:ring-white/10">
						<div className="flex items-center gap-2">
							<Icon className="h-5 w-5 text-sky-700 dark:text-sky-300" />
							<h4 className="font-semibold">{title}</h4>
						</div>
						<p className="mt-2 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{text}</p>
					</div>
				))}
			</div>

			<div className="mt-6">
				<VexMotion />
			</div>
			<Draft className="mt-6">{team.draft}</Draft>
		</article>
	);
}

// A vertical timeline: dates on the left, a line with a marker per role, and the role on the right.
function Timeline({ items }) {
	return (
		<ol className="relative ml-6 border-l-2 border-sky-500/30 sm:ml-48 dark:border-sky-300/25">
			{items.map(({ role, org, date, logo, icon, text, draft }) => (
				<li key={role} className="relative pb-10 pl-10 last:pb-2">
					<div className="absolute -left-[1.6rem] top-0 bg-white p-0.5 shadow-md ring-4 ring-sky-100 dark:bg-slate-900 dark:ring-slate-800">
						<Logo logo={logo} icon={icon} size="h-11 w-11" />
					</div>
					<p className={`text-sm font-medium uppercase tracking-wide sm:absolute sm:-left-48 sm:top-3 sm:w-36 sm:whitespace-nowrap sm:text-right sm:normal-case sm:tracking-normal ${MUTED}`}>
						{date}
					</p>
					<h3 className="text-xl font-semibold sm:pt-1">{role}</h3>
					<p className="text-neutral-600 dark:text-neutral-400">{org}</p>
					<p className="mt-2 max-w-xl leading-relaxed text-neutral-700 dark:text-neutral-300">{text}</p>
					<Draft className="mt-3 max-w-xl">{draft}</Draft>
				</li>
			))}
		</ol>
	);
}
