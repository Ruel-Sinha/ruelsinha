// Not used yet: the embedded videos, kept for the music page (src/music.jsx).
import { MUSIC_VIDEOS } from '../data';
import Section from './Section';

export default function Music() {
	return (
		<Section id="music" title="Music">
			{MUSIC_VIDEOS.map(({ instrument, ids }) => (
				<div key={instrument}>
					<h3 className="mb-4 text-xl font-semibold">{instrument}</h3>
					<div className="grid gap-4 sm:grid-cols-2">
						{ids.map((id) => (
							<iframe
								key={id}
								src={`https://www.youtube-nocookie.com/embed/${id}`}
								title={`${instrument} performance`}
								loading="lazy"
								allow="encrypted-media; picture-in-picture"
								allowFullScreen
								className="aspect-video w-full border border-neutral-300 dark:border-neutral-700"
							/>
						))}
					</div>
				</div>
			))}
		</Section>
	);
}
