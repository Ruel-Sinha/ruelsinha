import { useEffect, useState } from 'react';
import { flushSync } from 'react-dom';

// The state of a fold on a card: content that opens and shuts under a button.
// It shuts by itself once the card (`cardRef`) has scrolled out of view.
export default function useFold(cardRef) {
	const [open, setOpen] = useState(false);
	const [instant, setInstant] = useState(false);

	useEffect(() => {
		if (!open) return undefined;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) return;
			// Out of view, so shut at once, without the slide. If the card is above the screen, everything under it
			// moves up by the height that went, so the page is scrolled by as much and the reader's place stays put.
			// (The browser's own scroll anchoring is off meanwhile: it does this only some of the time.)
			const card = cardRef.current;
			const root = document.documentElement;
			root.style.overflowAnchor = 'none';
			const before = card.getBoundingClientRect().bottom;
			flushSync(() => {
				setInstant(true);
				setOpen(false);
			});
			const moved = card.getBoundingClientRect().bottom - before;
			if (before <= 0 && moved) window.scrollBy({ top: moved, behavior: 'instant' });
			root.style.overflowAnchor = '';
		});
		observer.observe(cardRef.current);
		return () => observer.disconnect();
	}, [open, cardRef]);

	const toggle = () => {
		setInstant(false);
		setOpen((was) => !was);
	};
	return { open, instant, toggle };
}
