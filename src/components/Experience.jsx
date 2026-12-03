import { EXPERIENCE } from '../data';
import Section, { Logo, MUTED, Stack } from './Section';

// A vertical timeline: dates on the left, a line with a marker per role, and the role on the right.
export default function Experience({ id, title }) {
	return (
		<Section id={id} title={title}>
			<Timeline items={EXPERIENCE.main} />
			<Stack count={EXPERIENCE.more.length} preview={<Timeline items={EXPERIENCE.more.slice(0, 1)} />}>
				<Timeline items={EXPERIENCE.more} />
			</Stack>
		</Section>
	);
}

function Timeline({ items }) {
	return (
		<ol className="relative ml-6 border-l-2 border-sky-500/30 sm:ml-48 dark:border-sky-300/25">
			{items.map(({ role, org, date, logo, icon, text }) => (
				<li key={role} className="relative pb-10 pl-10 last:pb-2">
					<div className="absolute -left-[1.6rem] top-0 rounded-xl bg-white p-0.5 shadow-md ring-4 ring-sky-100 dark:bg-slate-900 dark:ring-slate-800">
						<Logo logo={logo} icon={icon} size="h-11 w-11" />
					</div>
					<p className={`text-sm font-medium uppercase tracking-wide sm:absolute sm:-left-48 sm:top-3 sm:w-36 sm:whitespace-nowrap sm:text-right sm:normal-case sm:tracking-normal ${MUTED}`}>
						{date}
					</p>
					<h3 className="text-xl font-semibold sm:pt-1">{role}</h3>
					<p className="text-neutral-600 dark:text-neutral-400">{org}</p>
					<p className="mt-2 max-w-xl leading-relaxed text-neutral-700 dark:text-neutral-300">{text}</p>
				</li>
			))}
		</ol>
	);
}
