import { useEffect, useRef } from 'react';
import { Moon, Sun } from 'lucide-react';
import SectionLink from './SectionLink';

export default function Header({ sections, active, theme, toggleTheme }) {
	// Sections without a tab (like Design Team) highlight the tab before them.
	const activeIndex = sections.findIndex((s) => s.id === active);
	const activeTab = sections.slice(0, activeIndex + 1).findLast((s) => s.label)?.id;

	// On narrow screens the tabs scroll sideways; keep the active one in view.
	const navRef = useRef(null);
	useEffect(() => {
		const nav = navRef.current;
		const tab = nav.querySelector('[aria-current]');
		if (tab) nav.scrollTo({ left: tab.offsetLeft - (nav.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' });
	}, [activeTab]);

	return (
		<header className="fixed inset-x-0 top-0 z-50 border-b border-neutral-900/10 bg-white/70 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/60">
			<div className="flex w-full items-center gap-2 px-4 py-2.5 sm:px-6">
				<SectionLink id="about" className="mr-auto hidden shrink-0 text-2xl font-bold md:block">
					Ruel Sinha
				</SectionLink>

				<nav ref={navRef} className="relative flex min-w-0 flex-1 items-center gap-1 overflow-x-auto [scrollbar-width:none] md:flex-none">
					{sections
						.filter((s) => s.label)
						.map(({ id, label }) => (
							<SectionLink
								key={id}
								id={id}
								aria-current={activeTab === id ? 'location' : undefined}
								className={`shrink-0 rounded-md px-2 py-1.5 text-sm font-medium transition-colors sm:px-3 sm:text-base ${
									activeTab === id
										? 'bg-neutral-900/10 text-neutral-900 dark:bg-white/15 dark:text-white'
										: 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
								}`}
							>
								{label}
							</SectionLink>
						))}
				</nav>

				<button
					type="button"
					onClick={toggleTheme}
					aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
					className="shrink-0 cursor-pointer p-2 text-neutral-500 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white"
				>
					{theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
				</button>
			</div>
		</header>
	);
}
