import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { idFromLocation, urlFor } from './nav';
import Background from './components/Background';
import Header from './components/Header';
import Footer from './components/Footer';
import About from './components/About';
import Education from './components/Education';
import DesignTeam from './components/DesignTeam';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Experience from './components/Experience';
import Awards from './components/Awards';
// Hidden for now. To show it, uncomment this import and its line in SECTIONS.
// import Music from './components/Music';

// Page order. `label` gives a section a header tab; the id is its URL hash (#projects).
const SECTIONS = [
	{ id: 'about', label: 'About', title: 'About', Component: About },
	{ id: 'education', label: 'Education', title: 'Education', Component: Education },
	{ id: 'design-team', title: 'Design Team', Component: DesignTeam },
	{ id: 'projects', label: 'Projects', title: 'Projects', Component: Projects },
	{ id: 'skills', label: 'Skills', title: 'Skills', Component: Skills },
	{ id: 'experience', label: 'Experience', title: 'Experience', Component: Experience },
	{ id: 'awards', label: 'Awards', title: 'Contests, Exams & Awards', Component: Awards },
	// { id: 'music', label: 'Music', title: 'Music', Component: Music },
];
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

	// index.html sets the initial class before React loads, to avoid a flash of the wrong theme.
	const [theme, setTheme] = useState(() => (document.documentElement.classList.contains('dark') ? 'dark' : 'light'));

	useEffect(() => {
		document.documentElement.classList.toggle('dark', theme === 'dark');
		localStorage.setItem('theme', theme);
	}, [theme]);

	return (
		// reducedMotion="user" turns off animations for people who ask their system for less motion.
		<MotionConfig reducedMotion="user">
			<Background theme={theme} />
			<Header sections={SECTIONS} active={active} theme={theme} toggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')} />
			<main className="pt-16">
				{SECTIONS.map(({ Component, ...section }) => (
					<Component key={section.id} {...section} />
				))}
			</main>
			<Footer />
		</MotionConfig>
	);
}
