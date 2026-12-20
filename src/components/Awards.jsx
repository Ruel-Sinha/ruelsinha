import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AWARDS, MUSIC } from '../data';
import Section, { CARD, Chip, Draft, ExternalLink, Logo, MUTED } from './Section';

// Four groups: scholarships and school awards, math contests, exams, music.
export default function Awards({ id, title }) {
	return (
		<Section id={id} title={title}>
			<div className="grid gap-8 md:grid-cols-2">
				<Scholarships />
				<Contests />
				<Exams />
				<MusicAwards />
			</div>
		</Section>
	);
}

// A group's heading, above its card.
function Group({ id, title, children }) {
	return (
		<div id={id} className="flex scroll-mt-24 flex-col">
			<h3 className={`mb-3 text-sm font-semibold uppercase tracking-wider ${MUTED}`}>{title}</h3>
			{children}
		</div>
	);
}

// One award: what it is on the left (in bold), any amount or year on the right, and a line of detail.
function Row({ name, url, detail, right, children }) {
	return (
		<li className="py-3 first:pt-0 last:pb-0">
			<div className="flex items-baseline justify-between gap-4">
				<p className="font-semibold">
					<ExternalLink href={url}>{name}</ExternalLink>
				</p>
				{right && <span className={`shrink-0 text-sm ${MUTED}`}>{right}</span>}
			</div>
			{detail && <p className="mt-0.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{detail}</p>}
			{children}
		</li>
	);
}

const LIST = 'divide-y divide-neutral-900/5 dark:divide-white/10';

function Scholarships() {
	return (
		<Group title="Scholarships and school awards">
			<article className={`flex-1 p-6 md:p-8 ${CARD}`}>
				<ul className={LIST}>
					{AWARDS.scholarships.map(({ name, url, detail, value, date }) => (
						<Row key={name} name={name} url={url} detail={detail} right={`${value} · ${date}`} />
					))}
				</ul>
			</article>
		</Group>
	);
}

// Contest results, each in the CEMC's own wording and linked to its published results.
function Contests() {
	const { contests } = AWARDS;
	return (
		<Group id="awards-contests" title="Math contests">
			<article className={`flex-1 p-6 md:p-8 ${CARD}`}>
				<div className="flex items-center gap-4">
					<Logo logo={contests.logo} size="h-12 w-12" />
					<div>
						<p className="text-lg font-semibold">
							<ExternalLink href={contests.url}>{contests.name}</ExternalLink>
						</p>
						<p className={`text-sm ${MUTED}`}>{contests.org}</p>
					</div>
				</div>
				<ul className={`mt-4 ${LIST}`}>
					{contests.results.map(({ result, contest, year, detail, url, draft }) => (
						<li key={contest} className="py-3 last:pb-0">
							<div className="flex items-baseline justify-between gap-4">
								<p className="text-lg font-bold text-sky-700 dark:text-sky-300">{result}</p>
								<span className={`shrink-0 text-sm ${MUTED}`}>{year}</span>
							</div>
							<p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
								{contest}. {detail}.{' '}
								<a href={url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-0.5 whitespace-nowrap font-medium text-sky-800 underline decoration-sky-700/30 underline-offset-4 hover:decoration-current dark:text-sky-200">
									Results
									<ArrowUpRight className="h-3.5 w-3.5" />
								</a>
							</p>
							<Draft className="mt-2">{draft}</Draft>
						</li>
					))}
				</ul>
			</article>
		</Group>
	);
}

// SAT (the total, with a bar for each section out of 800) and the AP exams.
function Exams() {
	const { sat, ap } = AWARDS;
	return (
		<Group title="Exams">
			<article className={`flex-1 p-6 md:p-8 ${CARD}`}>
				<div className="flex items-start justify-between">
					<div>
						<p className="text-lg font-semibold">SAT</p>
						<p className={`text-sm ${MUTED}`}>{sat.date}</p>
					</div>
					<Logo logo={sat.logo} size="h-12 w-12" />
				</div>
				<p className="mt-2 text-4xl font-bold tracking-tight">
					{sat.score}
					<span className={`text-lg font-medium ${MUTED}`}> / 1600</span>
				</p>
				<div className="mt-4 space-y-3">
					{sat.parts.map(([label, score]) => (
						<div key={label}>
							<div className="flex justify-between text-sm">
								<span>{label}</span>
								<span className={MUTED}>{score}</span>
							</div>
							<div className="mt-1 h-2 overflow-hidden bg-neutral-900/10 dark:bg-white/10">
								<motion.div
									initial={{ width: 0 }}
									whileInView={{ width: `${(score / 800) * 100}%` }}
									viewport={{ once: true }}
									transition={{ duration: 1, ease: 'easeOut' }}
									className="h-full bg-linear-to-r from-sky-500 to-emerald-500"
								/>
							</div>
						</div>
					))}
				</div>

				<div className="mt-6 border-t border-neutral-900/5 pt-5 dark:border-white/10">
					<div className="flex items-baseline justify-between gap-4">
						<p className="text-lg font-semibold">AP Exams</p>
						<span className={`text-sm ${MUTED}`}>{ap.date}</span>
					</div>
					<p className="mt-1 text-neutral-700 dark:text-neutral-300">A 5 out of 5 in each of:</p>
					<div className="mt-3 flex flex-wrap gap-2">
						{ap.subjects.map((s) => (
							<Chip key={s}>{s}</Chip>
						))}
					</div>
				</div>
			</article>
		</Group>
	);
}

function MusicAwards() {
	const { music } = AWARDS;
	return (
		<Group id="awards-music" title="Music">
			<article className={`flex flex-1 flex-col p-6 md:p-8 ${CARD}`}>
				<ul className={LIST}>
					{music.items.map(({ name, detail }) => (
						<Row key={name} name={name} right={detail} />
					))}
				</ul>
				<p className="mt-4 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{MUSIC.summary}</p>
				<Draft>{music.draft}</Draft>
				<p className="mt-auto pt-5">
					<a href="/music/" className="inline-flex items-center gap-1.5 font-medium text-sky-800 underline decoration-sky-700/30 underline-offset-4 hover:decoration-current dark:text-sky-200">
						Hear my compositions
						<ArrowRight className="h-4 w-4" />
					</a>
				</p>
			</article>
		</Group>
	);
}
