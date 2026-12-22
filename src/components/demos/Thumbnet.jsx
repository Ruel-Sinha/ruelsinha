import { PANEL } from './shared';

// Three parts of the app so far, cut from screenshots and laid over each other: sign-in, a freelancer's card and the settings menu.
// Each picture's width and height are the file's own.
const SHOTS = [
	{ src: '/assets/projects/thumbnet-freelancer.jpg', width: 420, height: 331, alt: 'A freelancer’s card with a rating and a view count', place: 'right-[5%] top-[14%] w-[40%] rotate-2 brightness-125' },
	{ src: '/assets/projects/thumbnet-settings.jpg', width: 420, height: 354, alt: 'The settings menu: Public Profile, Account, Connections, Billing, Security', place: 'bottom-[5%] left-[48%] w-[36%] -rotate-1' },
	{ src: '/assets/projects/thumbnet-sign-in.jpg', width: 600, height: 667, alt: 'The sign-in form', place: 'left-[5%] top-[16%] w-[45%] -rotate-2' },
];

export default function Thumbnet() {
	return (
		<figure className={`min-w-0 ${PANEL}`}>
			<div className="relative aspect-[4/3] overflow-hidden bg-linear-to-br from-[#0b0b1e] to-[#15153f]">
				<img src="/assets/projects/thumbnet-bar.jpg" alt="" width="644" height="50" loading="lazy" className="absolute left-0 top-0 h-[9%] w-auto max-w-none" />
				{SHOTS.map(({ src, width, height, alt, place }) => (
					<img key={src} src={src} alt={alt} width={width} height={height} loading="lazy" className={`absolute h-auto rounded-md shadow-xl shadow-black/60 ring-1 ring-white/15 ${place}`} />
				))}
			</div>
			<figcaption className="border-t border-neutral-900/5 px-3 py-2 text-sm text-neutral-700 dark:border-white/10 dark:text-neutral-300">Sign-in, a freelancer’s card and the settings menu, from the app so far.</figcaption>
		</figure>
	);
}
