import { useEffect, useState } from 'react';

// For the preview only (shown while SHOW_DRAFTS is on): a button in the corner that hides the Draft notes,
// to see the page as it will look once they are settled. It goes when SHOW_DRAFTS is turned off.
export default function DraftSwitch() {
	const [hidden, setHidden] = useState(false);

	// The notes carry data-draft; index.css hides them while the page has this class.
	useEffect(() => {
		document.documentElement.classList.toggle('no-drafts', hidden);
		return () => document.documentElement.classList.remove('no-drafts');
	}, [hidden]);

	return (
		<button
			type="button"
			onClick={() => setHidden(!hidden)}
			aria-pressed={hidden}
			className="fixed bottom-3 right-3 z-40 cursor-pointer border-2 border-dashed border-amber-500/70 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-950 shadow-md dark:bg-[hsl(40_35%_13%)] dark:text-amber-100"
		>
			{hidden ? 'Show Draft notes' : 'Hide Draft notes'}
		</button>
	);
}
