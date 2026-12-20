import { useEffect, useState } from 'react';
import { idFromLocation, urlFor } from './nav';
import { MUSIC } from './data';
import { SECTIONS } from './sections';
import { ArrowRight, Music } from 'lucide-react';
import Page from './components/Page';
import { BUTTON } from './components/Section';

const IDS = SECTIONS.map((s) => s.id);

// Tracks which section is crossing the upper third of the screen.
function useActiveSection(initial) {
	const [active, setActive] = useState(initial);

	useEffect(() => {
		const observer = new IntersectionObserver(
			(entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
			{ rootMargin: '-30% 0px -70% 0px' },
		);
		IDS.forEach((id) => observer.observe(document.getElementById(id)));
		return () => observer.disconnect();
	}, []);

	return active;
}

// The main page: every section in one scroll.
export default function App() {
	const [initialId] = useState(() => idFromLocation(IDS));

	// Open the page at the section in the URL. This runs before the observer below starts.
	useEffect(() => {
		if (initialId !== 'about') document.getElementById(initialId).scrollIntoView({ behavior: 'instant' });
	}, [initialId]);

	// Typing a hash into the address bar later scrolls too, including the old #/projects form.
	useEffect(() => {
		const onHashChange = () => {
			const id = idFromLocation(IDS);
			if (window.location.hash) document.getElementById(id).scrollIntoView();
		};
		window.addEventListener('hashchange', onHashChange);
		return () => window.removeEventListener('hashchange', onHashChange);
	}, []);

	const active = useActiveSection(initialId);

	// Keep the URL on the section being read.
	useEffect(() => {
		window.history.replaceState(null, '', urlFor(active));
	}, [active]);

	return (
		<Page active={active}>
			{SECTIONS.map(({ Component, ...section }) => (
				<Component key={section.id} {...section} />
			))}

			{/* The background turns more of its dots into notes as this section scrolls into view (data-music-notes). */}
			<section data-music-notes className="mx-auto w-full max-w-4xl px-4 pb-4 pt-10">
				<div className="flex flex-col items-center gap-4 text-center">
					<h2 className="text-3xl font-bold sm:text-4xl">Music</h2>
					<p className="max-w-xl text-lg text-neutral-700 dark:text-neutral-300">
						I also write classical music, and play the trombone, violin and piano. {MUSIC.summary}
					</p>
					<a href="/music/" className={BUTTON}>
						<Music className="h-5 w-5" />
						Hear my compositions
						<ArrowRight className="h-5 w-5" />
					</a>
				</div>
			</section>
		</Page>
	);
}
