import { MUSIC } from '../data';
import { Draft } from './Section';

export default function Music() {
	return (
		<section className="mx-auto w-full max-w-6xl px-4 py-14">
			<h1 className="text-3xl font-bold sm:text-4xl">Music</h1>
			<div className="mt-6 max-w-2xl whitespace-pre-wrap space-y-4 text-lg text-neutral-700 dark:text-neutral-300">
        <p>{'I enjoy classical music, and here I\'d like to share some of my own compositions with you. I also play the trombone, violin, and piano.'}</p>
			</div>

			<ul className="mt-6 flex max-w-3xl flex-wrap gap-2">
				{MUSIC.facts.map((fact) => (
					<li key={fact} className="bg-white/60 px-3 py-1.5 text-sm font-medium text-neutral-800 ring-1 ring-neutral-900/5 dark:bg-white/5 dark:text-neutral-200 dark:ring-white/10">
						{fact}
					</li>
				))}
			</ul>
			<Draft className="mt-4 max-w-3xl">{MUSIC.draft}</Draft>

			<div className="mt-12 grid gap-6 md:grid-cols-3">
				{MUSIC.videos.map(({ id, title }) =>
					id && (
						<figure key={id}>
							<figcaption className="mb-2 font-semibold">{title}</figcaption>
							<iframe
								title={title}
								src={`https://www.youtube-nocookie.com/embed/${id}`}
								loading="lazy"
								allow="encrypted-media; picture-in-picture"
								allowFullScreen
								className="aspect-video w-full border-neutral-300 dark:border-neutral-700"
							/>
						</figure>
					)
				)}
			</div>
		</section>
	);
}
