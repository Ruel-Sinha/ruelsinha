import { MUSIC } from '../data';

export default function Music() {
	return (
		<section className="mx-auto w-full max-w-6xl px-4 py-14">
			<h1 className="text-3xl font-bold sm:text-4xl">Music</h1>
			<div className="mt-6 max-w-2xl whitespace-pre-wrap space-y-4 text-lg text-neutral-700 dark:text-neutral-300">
        <p>{'Hey, I\'d say I\'m a fair enjoyer of classical music, and here I\'d like to share some of my own compositions with you. I do also play the trombone, violin, and piano.'}</p>
			</div>

			<div className="mt-12 grid gap-6 md:grid-cols-3">
				{MUSIC.videos.map(({ id }) =>
					id && (
						<iframe
							key={id}
							src={`https://www.youtube-nocookie.com/embed/${id}`}
							loading="lazy"
							allow="encrypted-media; picture-in-picture"
							allowFullScreen
							className="aspect-video w-full border-neutral-300 dark:border-neutral-700"
						/>
					)
				)}
			</div>
		</section>
	);
}
