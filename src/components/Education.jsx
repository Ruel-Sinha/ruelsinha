import { EDUCATION } from '../data';
import Section, { CARD, Chip, ExternalLink, Logo, MUTED } from './Section';

export default function Education({ id, title }) {
	const [uw, ...schools] = EDUCATION;

	return (
		<Section id={id} title={title}>
			<article className={`relative z-10 overflow-hidden ${CARD}`}>
				<div className="flex items-center gap-5 p-6 md:px-8">
					<Logo logo={uw.logo} size="h-16 w-16 sm:h-20 sm:w-20" />
					<div className="flex-1">
						<h3 className="text-xl font-semibold sm:text-2xl">
							<ExternalLink href={uw.url}>{uw.name}</ExternalLink>
						</h3>
						<p className="mt-1 text-neutral-700 dark:text-neutral-300">{uw.degree}</p>
						<p className={`mt-1 text-sm ${MUTED}`}>{uw.date}</p>
					</div>
				</div>

				<div className="grid border-y border-neutral-900/5 md:grid-cols-3 dark:border-white/10">
					{/* text-box trims each line to the height of its capitals, so the number and its label line up through their middles. */}
					{uw.stats.map(([value, label], i) => (
						<div key={label} className={`flex items-center gap-4 px-6 py-5.5 md:px-8 ${i > 0 ? 'border-t border-neutral-900/5 md:border-t-0 md:border-l dark:border-white/10' : ''}`}>
							<p className="shrink-0 text-2xl font-bold [text-box:trim-both_cap_alphabetic] sm:text-3xl">
								<span className="bg-linear-to-r from-teal-600 to-emerald-600 bg-clip-text text-transparent dark:from-slate-300 dark:to-sky-200">{value}</span>
							</p>
							<p className={`text-lg leading-snug [text-box:trim-both_cap_alphabetic] ${MUTED}`}>{label}</p>
						</div>
					))}
				</div>

				<div className="flex flex-wrap items-center gap-2 p-6 md:px-8">
					<span className={`mr-1 text-sm ${MUTED}`}>Relevant first-year courses</span>
					{uw.courses.map((c) => (
						<Chip key={c}>{c}</Chip>
					))}
				</div>
			</article>

			{schools.map((school) => (
				<School key={school.name} {...school} />
			))}
		</Section>
	);
}

function School({ name, url, degree, date, logo, text }) {
	return (
		<article className={`mt-8 flex gap-5 p-6 md:px-8 ${CARD}`}>
			<Logo logo={logo} />
			<div className="flex-1">
				<div className="flex flex-wrap items-baseline justify-between gap-x-4">
					<h3 className="text-lg font-semibold">
						<ExternalLink href={url}>{name}</ExternalLink>
					</h3>
					<span className={`text-sm ${MUTED}`}>{date}</span>
				</div>
				<p className="text-sm text-neutral-600 dark:text-neutral-400">{degree}</p>
				<p className="mt-3 leading-relaxed text-neutral-700 dark:text-neutral-300">{text}</p>
			</div>
		</article>
	);
}
