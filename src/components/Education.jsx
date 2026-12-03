import { EDUCATION } from '../data';
import Section, { CARD, Chip, ExternalLink, Logo, MUTED, Stack } from './Section';

export default function Education({ id, title }) {
	const uw = EDUCATION.main;

	return (
		<Section id={id} title={title}>
			<article className={`relative z-10 overflow-hidden ${CARD}`}>
				<div className="flex items-center gap-5 p-6">
					<Logo logo={uw.logo} size="h-16 w-16 sm:h-20 sm:w-20" />
					<div className="flex-1">
						<h3 className="text-xl font-semibold sm:text-2xl">
							<ExternalLink href={uw.url}>{uw.name}</ExternalLink>
						</h3>
						<p className="mt-1 text-neutral-700 dark:text-neutral-300">{uw.degree}</p>
						<p className={`mt-1 text-sm ${MUTED}`}>{uw.date}</p>
					</div>
				</div>

				<div className="grid grid-cols-2 border-y border-neutral-900/5 dark:border-white/10">
					{uw.stats.map(([value, label], i) => (
						<div key={label} className={`px-6 py-5 flex ${i > 0 ? 'border-l border-neutral-900/5 dark:border-white/10' : ''}`}>
							<p className="bg-linear-to-r from-sky-600 to-emerald-600 bg-clip-text text-2xl font-bold text-transparent sm:text-3xl dark:from-slate-400 dark:to-sky-200">
								{value}
							</p>
							<p className={`ml-3 self-center text-lg ${MUTED}`}>{label}</p>
						</div>
					))}
				</div>

				<div className="flex flex-wrap items-center gap-2 p-6">
					<span className={`mr-1 text-sm ${MUTED}`}>Current Courses</span>
					{uw.courses.map((c) => (
						<Chip key={c}>{c}</Chip>
					))}
				</div>
			</article>

			<Stack count={EDUCATION.more.length} preview={<School {...EDUCATION.more[0]} />}>
				{EDUCATION.more.map((school) => (
					<School key={school.name} {...school} />
				))}
			</Stack>
		</Section>
	);
}

function School({ name, url, degree, date, logo, text }) {
	return (
		<article className={`flex gap-5 p-6 ${CARD}`}>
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
