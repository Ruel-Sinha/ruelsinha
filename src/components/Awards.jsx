import { motion } from 'framer-motion';
import { AWARDS } from '../data';
import Section, { CARD, Chip, ExternalLink, Logo, MUTED, Stack } from './Section';

export default function Awards({ id, title }) {
	const { contests, sat } = AWARDS;

	return (
		<Section id={id} title={title}>
			<div className="grid gap-6 md:grid-cols-[3fr_2fr]">
				{/* Contests: a ranked list, the one place a list reads better than prose. */}
				<article className={`p-6 ${CARD}`}>
					<div className="flex items-center gap-4">
						<Logo logo={contests.logo} size="h-12 w-12" />
						<h3 className="text-xl font-semibold">
							<ExternalLink href={contests.url}>{contests.name}</ExternalLink>
						</h3>
					</div>
					<ol className="mt-5 divide-y divide-neutral-900/5 dark:divide-white/10">
						{contests.results.map(({ result, contest, year }) => (
							<li key={contest} className="flex items-baseline gap-4 py-3">
								<span className="w-28 shrink-0 text-xl font-bold text-sky-700 dark:text-sky-300">{result}</span>
								<span className="flex-1">{contest}</span>
								<span className={`text-sm ${MUTED}`}>{year}</span>
							</li>
						))}
					</ol>
				</article>

				{/* SAT: the total, with a bar for each section out of 800. */}
				<article className={`p-6 ${CARD}`}>
					<div className="flex items-start justify-between">
						<div>
							<h3 className="text-xl font-semibold">SAT</h3>
							<p className={`text-sm ${MUTED}`}>{sat.date}</p>
						</div>
						<Logo logo={sat.logo} size="h-12 w-12" />
					</div>
					<p className="mt-4 text-5xl font-bold tracking-tight">
						{sat.score}
						<span className={`text-lg font-medium ${MUTED}`}> / 1600</span>
					</p>
					<div className="mt-5 space-y-3">
						{sat.parts.map(([label, score]) => (
							<div key={label}>
								<div className="flex justify-between text-sm">
									<span>{label}</span>
									<span className={MUTED}>{score}</span>
								</div>
								<div className="mt-1 h-2 overflow-hidden rounded-full bg-neutral-900/10 dark:bg-white/10">
									<motion.div
										initial={{ width: 0 }}
										whileInView={{ width: `${(score / 800) * 100}%` }}
										viewport={{ once: true }}
										transition={{ duration: 1, ease: 'easeOut' }}
										className="h-full rounded-full bg-linear-to-r from-sky-500 to-emerald-500"
									/>
								</div>
							</div>
						))}
					</div>
				</article>
			</div>

			<Stack count={2} preview={<AP />}>
				<div className="grid gap-6 md:grid-cols-2">
					<AP />
					<Graduation />
				</div>
			</Stack>
		</Section>
	);
}

function AP() {
	const { ap } = AWARDS;
	return (
		<article className={`p-6 ${CARD}`}>
			<div className="flex items-start justify-between">
				<div>
					<h3 className="text-xl font-semibold">AP Exams</h3>
					<p className={`text-sm ${MUTED}`}>{ap.date}</p>
				</div>
				<Logo logo={ap.logo} size="h-12 w-12" />
			</div>
			<p className="mt-4 text-neutral-700 dark:text-neutral-300">A 5 out of 5 in each of:</p>
			<div className="mt-3 flex flex-wrap gap-2">
				{ap.subjects.map((s) => (
					<Chip key={s}>{s}</Chip>
				))}
			</div>
		</article>
	);
}

function Graduation() {
	const { graduation } = AWARDS;
	return (
		<article className={`p-6 ${CARD}`}>
			<h3 className="text-xl font-semibold">Graduation Awards</h3>
			<p className={`text-sm ${MUTED}`}>
				{graduation.school} · {graduation.date}
			</p>
			<div className="mt-4 space-y-3">
				{graduation.awards.map(([award, reason]) => (
					<div key={award}>
						<p className="font-semibold">{award}</p>
						<p className="text-sm text-neutral-700 dark:text-neutral-300">{reason}</p>
					</div>
				))}
			</div>
		</article>
	);
}
