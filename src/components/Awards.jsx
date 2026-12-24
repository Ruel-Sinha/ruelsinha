import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight } from 'lucide-react';
import { AWARDS } from '../data';
import Section, { CARD, Chip, ExternalLink, Logo, MUTED } from './Section';

const RULE = 'border-neutral-900/10 dark:border-white/10';
const LIST = 'divide-y divide-neutral-900/5 dark:divide-white/10';
const LINK = 'inline-flex items-center gap-1 font-medium text-sky-800 underline decoration-sky-700/30 underline-offset-4 hover:decoration-current dark:text-sky-200';

// One panel, four groups: exams, math contests, scholarships and school awards, music.
export default function Awards({ id, title }) {
	return (
		<Section id={id} title={title}>
			<div className={`grid md:grid-cols-2 ${CARD}`}>
				<Exams />
				<Contests />
				<Scholarships />
				<MusicAwards />
			</div>
		</Section>
	);
}

// A quarter of the panel, with thin rules between it and its neighbours.
function Group({ id, title, children }) {
	return (
		<div id={id} className={`flex scroll-mt-24 flex-col border-t p-6 first:border-t-0 md:p-8 md:odd:border-r md:nth-2:border-t-0 ${RULE}`}>
			<h3 className={`mb-4 text-sm font-semibold uppercase tracking-wider ${MUTED}`}>{title}</h3>
			{children}
		</div>
	);
}

// One award: its name on the left, an amount or a year on the right, and a line of detail.
function Row({ name, url, detail, right }) {
	return (
		<li className="py-3 first:pt-0 last:pb-0">
			<div className="flex items-baseline justify-between gap-4">
				<p className="font-semibold">
					<ExternalLink href={url}>{name}</ExternalLink>
				</p>
				{right && <span className={`shrink-0 text-sm ${MUTED}`}>{right}</span>}
			</div>
			{detail && <p className="mt-0.5 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{detail}</p>}
		</li>
	);
}

function Scholarships() {
	return (
		<Group title="Scholarships & school awards">
			<ul className={LIST}>
				{AWARDS.scholarships.map(({ name, url, detail, value, date }) => (
					<Row key={name} name={name} url={url} detail={detail} right={`${value} · ${date}`} />
				))}
			</ul>
		</Group>
	);
}

function Contests() {
	const { contests } = AWARDS;
	return (
		<Group id="awards-contests" title="Math contests">
			<div className="flex items-start justify-between">
				<div>
					<p className="text-lg font-semibold">
						<ExternalLink href={contests.url}>{contests.name}</ExternalLink>
					</p>
					<p className={`text-sm ${MUTED}`}>{contests.org}</p>
				</div>
				<Logo logo={contests.logo} size="h-12 w-12" />
			</div>
			<ul className={`mt-4 ${LIST}`}>
				{contests.results.map(({ result, contest, year, detail, url }) => (
					<li key={contest} className="py-3 last:pb-0">
						<div className="flex items-baseline justify-between gap-4">
							<p className="text-lg font-bold text-sky-700 dark:text-sky-300">{result}</p>
							<span className={`shrink-0 text-sm ${MUTED}`}>{`${contest} · ${year}`}</span>
						</div>
            <div className="flex">
              <p className="text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">
                {detail}.{' '}
              </p>
              <a href={url} target="_blank" rel="noopener noreferrer" className={`${LINK} whitespace-nowrap ml-auto`}>
                Results
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
					</li>
				))}
			</ul>
		</Group>
	);
}

// SAT: the total, with a bar for each section out of 800. Then the AP exams.
function Exams() {
	const { sat, ap } = AWARDS;
	return (
		<Group id="awards-exams" title="Exams">
			<div className="flex items-start justify-between">
				<div>
					<p className="text-lg font-semibold">SAT</p>
					<p className={`text-sm ${MUTED}`}>{sat.date}</p>
				</div>
				<Logo logo={sat.logo} size="h-12 w-12" />
			</div>
			<p className="mt-2 text-3xl font-bold tracking-tight">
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

			<div className={`mt-6 border-t pt-5 ${RULE}`}>
				<div className="flex items-baseline justify-between gap-4">
					<p className="text-lg font-semibold">AP Exams</p>
					<span className={`text-sm ${MUTED}`}>{ap.date}</span>
				</div>
				<p className="mt-1 text-neutral-700 dark:text-neutral-300">5/5 in each of:</p>
				<div className="mt-3 flex flex-wrap gap-2">
					{ap.subjects.map((s) => (
						<Chip key={s}>{s}</Chip>
					))}
				</div>
			</div>
		</Group>
	);
}

function MusicAwards() {
	const { music } = AWARDS;
	return (
		<Group id="awards-music" title="Music">
			<ul className={LIST}>
				{music.items.map(({ name, detail }) => (
					<Row key={name} name={name} right={detail} />
				))}
			</ul>
			<p className="mt-auto pt-6 text-sm leading-relaxed text-neutral-700 dark:text-neutral-300">{music.compositions}</p>
			<p className="mt-2">
				<a href="/music/" className={LINK}>
					Hear my compositions
					<ArrowRight className="h-4 w-4" />
				</a>
			</p>
		</Group>
	);
}
