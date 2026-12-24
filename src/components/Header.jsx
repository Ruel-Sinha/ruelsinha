import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Menu, Moon, Sun, X } from 'lucide-react';
import { LINKS } from '../data';
import { TABS } from '../sections';
import { WIDTH } from './Section';
import SectionLink from './SectionLink';

const ICON_BUTTON = 'shrink-0 cursor-pointer p-2 text-neutral-500 transition-colors hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white';

const tabClass = (current) =>
	`shrink-0 px-3 py-1.5 font-medium transition-colors ${
		current ? 'bg-neutral-900/10 text-neutral-900 dark:bg-white/15 dark:text-white' : 'text-neutral-500 hover:text-neutral-900 dark:text-neutral-400 dark:hover:text-white'
	}`;

// The resume is not a section, so it is a button beside the name, not a tab.
const RESUME =
	'inline-flex shrink-0 items-center gap-1.5 border border-sky-700/40 px-3 py-1 font-semibold text-sky-800 transition-[opacity,visibility,background-color] duration-200 hover:bg-sky-500/10 dark:border-sky-300/40 dark:text-sky-200';

// A tab: a group of the main page's sections, or the Music page (/music/).
// On the main page section tabs scroll; on the other pages they go back to the main page.
function TabLink({ id, page, ...props }) {
	if (id === 'music') return <a href="/music/" {...props} />;
	if (page === 'home') return <SectionLink id={id} {...props} />;
	return <a href={id === 'about' ? '/' : `/#${id}`} {...props} />;
}

// `active` is the section being read, or the page's id on a separate page.
// The top of the main page and the Snake page highlight no tab.
export default function Header({ page, active, theme, toggleTheme }) {
	const tabs = [
		...TABS.map(({ label, sections }) => ({ id: sections[0], label, current: sections.includes(active) })),
		{ id: 'music', label: 'Music', current: active === 'music' },
	];
	const [collapsed, setCollapsed] = useState(false);
	const [open, setOpen] = useState(false);

	// The resume button appears once the buttons at the top of the main page have scrolled up out of view.
	// The other pages have no such buttons, so there it always shows.
	const [pastTop, setPastTop] = useState(page !== 'home');
	useEffect(() => {
		const links = document.getElementById('top-links');
		if (!links) return undefined;
		const observer = new IntersectionObserver(([entry]) => setPastTop(!entry.isIntersecting && entry.boundingClientRect.top < 64), { rootMargin: '-64px 0px 0px 0px' });
		observer.observe(links);
		return () => observer.disconnect();
	}, [page]);

	// When the tabs don't fit beside the name and the resume button, they move into a sidebar behind a menu button.
	// The tab row is always rendered (hidden when collapsed) so its full width can be measured.
	const rowRef = useRef(null);
	const nameRef = useRef(null);
	const tabsRef = useRef(null);
	const themeRef = useRef(null);

	useLayoutEffect(() => {
		const check = () => {
			const row = rowRef.current;
			const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
			const needed = nameRef.current.offsetWidth + tabsRef.current.offsetWidth + themeRef.current.offsetWidth + 2 * gap;
			setCollapsed(needed > row.clientWidth);
		};
		check();
		const observer = new ResizeObserver(check);
		observer.observe(rowRef.current);
		observer.observe(tabsRef.current);
		return () => observer.disconnect();
	}, []);

	const sidebarOpen = open && collapsed;
	const close = useCallback(() => setOpen(false), []);

	return (
		<>
			<header className="fixed inset-x-0 top-0 z-50 border-b border-neutral-900/10 bg-white/70 backdrop-blur-md dark:border-white/10 dark:bg-slate-900/60">
				<div className={WIDTH}>
					<div ref={rowRef} className="relative flex items-center gap-2 py-2.5">
						<div ref={nameRef} className="mr-auto flex shrink-0 items-center gap-3">
							<TabLink id="about" page={page} className="text-2xl font-bold">
								Ruel Sinha
							</TabLink>
							<a href={LINKS.resume} target="_blank" rel="noopener noreferrer" aria-label="Resume" className={`${RESUME} ${pastTop ? '' : 'invisible opacity-0'}`}>
								<FileText className="h-4 w-4" />
								<span className="max-[359px]:hidden">Resume</span>
							</a>
						</div>

						<nav
							ref={tabsRef}
							aria-hidden={collapsed || undefined}
							className={`flex w-max shrink-0 items-center gap-1 ${collapsed ? 'invisible absolute right-0' : ''}`}
						>
							{tabs.map(({ id, label, current }) => (
								<TabLink key={id} id={id} page={page} aria-current={current ? 'location' : undefined} className={tabClass(current)}>
									{label}
								</TabLink>
							))}
						</nav>

						{collapsed && (
							<button type="button" onClick={() => setOpen(true)} aria-label="Open sections menu" aria-expanded={sidebarOpen} className={ICON_BUTTON}>
								<Menu className="h-5 w-5" />
							</button>
						)}

						<button
							ref={themeRef}
							type="button"
							onClick={toggleTheme}
							aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
							className={ICON_BUTTON}
						>
							{theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
						</button>
					</div>
				</div>
			</header>

			{/* Outside the header: its backdrop blur would trap fixed elements inside it. */}
			<AnimatePresence>{sidebarOpen && <Sidebar tabs={tabs} page={page} close={close} />}</AnimatePresence>
		</>
	);
}

function Sidebar({ tabs, page, close }) {
	const closeRef = useRef(null);

	useEffect(() => {
		closeRef.current.focus();
		const onKeyDown = (e) => e.key === 'Escape' && close();
		window.addEventListener('keydown', onKeyDown);
		return () => window.removeEventListener('keydown', onKeyDown);
	}, [close]);

	return (
		<>
			<motion.div
				initial={{ opacity: 0 }}
				animate={{ opacity: 1 }}
				exit={{ opacity: 0 }}
				onClick={close}
				className="fixed inset-0 z-50 bg-neutral-900/30 backdrop-blur-sm"
			/>
			<motion.nav
				aria-label="Sections"
				initial={{ x: '100%' }}
				animate={{ x: 0 }}
				exit={{ x: '100%' }}
				transition={{ type: 'tween', duration: 0.25, ease: 'easeOut' }}
				className="fixed inset-y-0 right-0 z-50 flex w-64 max-w-[80vw] flex-col gap-1 border-l border-neutral-900/10 bg-[hsl(205_40%_97%)] p-4 dark:border-white/10 dark:bg-[hsl(224_45%_8%)]"
			>
				<button ref={closeRef} type="button" onClick={close} aria-label="Close sections menu" className={`mb-2 self-end ${ICON_BUTTON}`}>
					<X className="h-5 w-5" />
				</button>
				{tabs.map(({ id, label, current }) => (
					<TabLink key={id} id={id} page={page} onClick={close} aria-current={current ? 'location' : undefined} className={`text-lg ${tabClass(current)}`}>
						{label}
					</TabLink>
				))}
			</motion.nav>
		</>
	);
}
