import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { SECTIONS } from '../sections';
import Background from './Background';
import Footer from './Footer';
import Header from './Header';

// What every page shares: the theme, the dot background, the header and the footer.
// `page` is 'home' for the main page, or 'snake' or 'music' for those pages.
export default function Page({ page = 'home', active, children }) {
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
			<Header
				sections={SECTIONS}
				page={page}
				active={active}
				theme={theme}
				toggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
			/>
			<main className="pt-16">{children}</main>
			<Footer />
		</MotionConfig>
	);
}
