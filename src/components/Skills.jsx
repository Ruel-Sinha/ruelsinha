import { motion } from 'framer-motion';
import { SKILLS } from '../data';
import Section from './Section';

// Small, fixed offsets so items look scattered but never overlap or move between visits.
const SCATTER = [
	[0, -14],
	[10, 12],
	[-8, -4],
	[6, 18],
	[-12, -10],
	[8, 6],
];

export default function Skills({ id, title }) {
	return (
		<Section id={id} title={title}>
			<Group heading="Languages" items={SKILLS.languages} />
			<Venn />
			<Group heading="Tools" items={SKILLS.tools} />
		</Section>
	);
}

function Group({ heading, items }) {
	return (
		<div className="py-8">
			<h3 className="text-center text-2xl font-semibold">{heading}</h3>
			<div className="mt-8 flex flex-wrap justify-center gap-x-10 gap-y-8 sm:gap-x-14">
				{items.map((item, i) => (
					<Skill key={item.name} {...item} index={i} />
				))}
			</div>
		</div>
	);
}

// Web and backend as two overlapping circles, with the skills used for both in the middle.
function Venn() {
	const columns = [
		['Web', SKILLS.web, 'left-[13%]'],
		['Both', SKILLS.both, 'left-1/2 -translate-x-1/2'],
		['Backend', SKILLS.backend, 'right-[13%]'],
	];

	return (
		<div className="py-8">
			{/* Wide screens: the diagram. */}
			<div className="relative mx-auto hidden h-[28rem] max-w-3xl md:block">
				{/* <div className="absolute left-[33%] top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sky-400/10 ring-1 ring-sky-500/30 dark:bg-sky-300/[0.07] dark:ring-sky-300/25" />
				<div className="absolute left-[67%] top-1/2 h-[26rem] w-[26rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-emerald-400/10 ring-1 ring-emerald-500/30 dark:bg-emerald-300/[0.07] dark:ring-emerald-300/25" /> */}
				<h3 className="absolute left-[9%] top-2 text-2xl font-semibold">Web</h3>
				<h3 className="absolute right-[8%] top-2 text-2xl font-semibold">Backend</h3>

				{columns.map(([label, items, position]) => (
					<div key={label} className={`absolute top-1/2 flex -translate-y-1/2 flex-col gap-9 ${position}`}>
						{items.map((item, i) => (
							<Skill key={item.name} {...item} index={i + label.length} column />
						))}
					</div>
				))}
			</div>

			{/* Narrow screens: the same groups, one after another. */}
			<div className="md:hidden">
				{columns.map(([label, items]) => (
					<Group key={label} heading={label === 'Both' ? 'Web and backend' : label} items={items} />
				))}
			</div>
		</div>
	);
}

// In a Venn column the items are stacked, so they only scatter sideways.
function Skill({ name, icon: Icon, index, column }) {
	const [x, scatterY] = SCATTER[index % SCATTER.length];
	const y = column ? 0 : scatterY;

	return (
		// The outer div holds the scatter offset; the inner one floats gently up and down.
		<div style={{ transform: `translate(${x}px, ${y}px)` }}>
			<motion.div
				animate={{ y: [0, -5, 0] }}
				transition={{ duration: 4 + (index % 3), repeat: Infinity, ease: 'easeInOut', delay: index * 0.3 }}
				className="flex items-center gap-2.5"
			>
				<span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-white p-1.5 shadow-sm ring-1 ring-neutral-900/10">
					{typeof Icon === 'string' ? (
						<img src={`/assets/icons/${Icon}.svg`} alt="" className="h-full w-full object-contain" />
					) : (
						<Icon className="h-full w-full text-slate-700" />
					)}
				</span>
				<span className="font-medium">{name}</span>
			</motion.div>
		</div>
	);
}
