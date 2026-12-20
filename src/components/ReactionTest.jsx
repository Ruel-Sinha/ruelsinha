import { useEffect, useRef, useState } from 'react';
import DemoFrame from './demos/Frame';
import { MUTED } from './Section';

// Start, wait a random 0.5 to 1.5 seconds for green, then click as fast as possible.
const STATES = {
	ready: ['Start', 'bg-sky-600 hover:bg-sky-700'],
	waiting: ['Wait', 'bg-red-600'],
	go: ['Click!', 'bg-emerald-600'],
};

export default function ReactionTest() {
	const [state, setState] = useState('ready');
	const [result, setResult] = useState(null);
	const timer = useRef(null);
	const shownAt = useRef(0);

	// Time from when green is on screen, not from when it was asked for.
	useEffect(() => {
		if (state === 'go') shownAt.current = performance.now();
	}, [state]);

	useEffect(() => () => clearTimeout(timer.current), []);

	const press = () => {
		if (state === 'ready') {
			setResult(null);
			setState('waiting');
			timer.current = setTimeout(() => setState('go'), 750 + Math.random() * 1250);
		} else if (state === 'waiting') {
			clearTimeout(timer.current);
			setState('ready');
			setResult('Too soon');
		} else {
			setResult(`${Math.round(performance.now() - shownAt.current)} ms`);
			setState('ready');
		}
	};

	const [label, colour] = STATES[state];

	return (
		<DemoFrame label="Reaction time · try it" caption="Press Start, wait for green, then click as fast as you can. The project timed students this way, morning and afternoon.">
		<div className="flex items-center gap-3 px-3 py-5">
			<button
				type="button"
				onPointerDown={(e) => e.button === 0 && press()}
				onClick={(e) => e.detail === 0 && press()}
				className={`w-20 cursor-pointer touch-manipulation select-none py-1 text-sm font-semibold text-white transition-colors ${colour}`}
			>
				{label}
			</button>
			<span aria-live="polite" className={`text-sm ${MUTED}`}>
				{result}
			</span>
		</div>
		</DemoFrame>
	);
}
