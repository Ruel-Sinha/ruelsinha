import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { IN_BROWSER } from '../browser';
import { SHOW_DRAFTS } from '../data';
import Background from './Background';
import DraftSwitch from './DraftSwitch';
import Footer from './Footer';
import Header from './Header';

// What every page shares: the theme, the dot background, the header and the footer.
// `page` is 'home' for the main page, or 'snake' or 'music' for those pages.
export default function Page({ page = 'home', active, children }) {
	// index.html sets the initial class before React loads, to avoid a flash of the wrong theme.
	const [theme, setTheme] = useState(() => (IN_BROWSER && document.documentElement.classList.contains('dark') ? 'dark' : 'light'));

	useEffect(() => {
		document.documentElement.classList.toggle('dark', theme === 'dark');
		localStorage.setItem('theme', theme);
	}, [theme]);

	return (
		// reducedMotion="user" turns off animations for people who ask their system for less motion.
		<MotionConfig reducedMotion="user">
			{/* More of the background's dots turn into music notes on the Music page. */}
			<Background theme={theme} notes={page === 'music' ? 7 : 26} />
			<Header
				page={page}
				active={active}
				theme={theme}
				toggleTheme={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
			/>
			<main className="pt-16">{children}</main>
			<Footer />
			{/* Not in the copy for readers without JavaScript: there it could do nothing. */}
			{SHOW_DRAFTS && IN_BROWSER && <DraftSwitch />}
		</MotionConfig>
	);
}
