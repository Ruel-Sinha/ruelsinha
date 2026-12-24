import { useEffect, useState } from 'react';
import { idFromLocation, scrollToSection, urlFor } from './nav';
import { PROJECTS } from './data';
import { SECTIONS } from './sections';
import { ArrowRight, Music } from 'lucide-react';
import Page from './components/Page';
import { BUTTON, WIDTH } from './components/Section';

const IDS = SECTIONS.map((s) => s.id);
const CARD_IDS = PROJECTS.map((p) => p.id);

// The one being read: of the elements with these ids, the lowest whose top has passed `line`.
function passed(ids, line) {
	let found = null;
	let foundTop = -Infinity;
	for (const id of ids) {
		const top = document.getElementById(id)?.getBoundingClientRect().top;
		if (top <= line && top > foundTop) [found, foundTop] = [id, top];
	}
	return found;
}

// Tracks the section, and inside Projects the card, whose top has passed a line a third of the way down the screen.
// It is worked out from where the page is on every scroll, so a jump, a late picture or a resize cannot leave it stale.
function useReading() {
	const [reading, setReading] = useState({ section: null, card: null });

	useEffect(() => {
		let frame = 0;
		const measure = () => {
			frame = 0;
			// Never above where a link to a card stops (see scroll-mt on the cards), however short the window,
			// and never so low that Experience counts as being read before a tall window has scrolled.
			const line = Math.min(Math.max(window.innerHeight * 0.3, 160), 480);
			const section = passed(IDS, line) ?? IDS[0];
			const card = section === 'projects' ? passed(CARD_IDS, line) : null;
			setReading((old) => (old.section === section && old.card === card ? old : { section, card }));
		};
		// At most once a frame, however many scroll events arrive.
		const schedule = () => {
			frame ||= requestAnimationFrame(measure);
		};
		measure();
		window.addEventListener('scroll', schedule, { passive: true });
		window.addEventListener('resize', schedule);
		return () => {
			cancelAnimationFrame(frame);
			window.removeEventListener('scroll', schedule);
			window.removeEventListener('resize', schedule);
		};
	}, []);

	return reading;
}

// The main page: every section in one scroll.
export default function App() {
	// Open the page at the section or the card in the URL. This runs before the first measurement below.
	useEffect(() => {
		scrollToSection(idFromLocation(), 'instant');
	}, []);

	// Typing a hash into the address bar later scrolls too, including the old #/projects form.
	useEffect(() => {
		const onHashChange = () => scrollToSection(idFromLocation());
		window.addEventListener('hashchange', onHashChange);
		return () => window.removeEventListener('hashchange', onHashChange);
	}, []);

	const { section, card } = useReading();
	const active = section ?? IDS[0];

	// Keep the URL on the section, or the project card, being read.
	useEffect(() => {
		if (section) window.history.replaceState(null, '', urlFor(card ?? section));
	}, [section, card]);

	return (
		<Page active={active}>
			{SECTIONS.map(({ Component, ...section }) => (
				<Component key={section.id} {...section} />
			))}

			{/* The background turns more of its dots into notes as this section scrolls into view (data-music-notes). */}
			<section data-music-notes className={`pb-4 pt-10 ${WIDTH}`}>
				<div className="flex flex-col items-center gap-4 text-center">
					<h2 className="text-3xl font-bold sm:text-4xl">Music</h2>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-3">
            <p className="max-w-xl text-lg text-neutral-700 dark:text-neutral-300">
              Along with playing, I sometimes compose music:
            </p>
            <a href="/music/" className={BUTTON}>
              <Music className="h-5 w-5" />
              Hear my compositions
              <ArrowRight className="h-5 w-5" />
            </a>
          </div>
				</div>
			</section>
		</Page>
	);
}
