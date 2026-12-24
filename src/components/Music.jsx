import { MUSIC } from '../data';
import { WIDTH } from './Section';

export default function Music() {
	return (
		<section className={`py-14 ${WIDTH}`}>
			<h1 className="text-3xl font-bold sm:text-4xl">Music</h1>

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
