// All site content lives here. Keep it in sync with the resume.
// `more` lists hold the less important items, which start in the background until clicked.
import { Bot, Box, ChartLine, Code, Compass, Cpu, Crosshair, Database, Gamepad2, HeartPulse, Sigma, Vote, Waves, Zap } from 'lucide-react';

export const LINKS = {
	email: 'mailto:ruel.sinha.can@gmail.com',
	github: 'https://github.com/Ruel-Sinha',
	linkedin: 'https://www.linkedin.com/in/ruel-sinha-21534a331',
	resume: '/assets/Ruel - Resume.pdf',
	media: 'https://drive.google.com/drive/folders/1XbML3RBa6BdaWXGFaCqieOFf1JNRcihN?usp=sharing',
};

export const EDUCATION = {
	main: {
		name: 'University of Waterloo',
		url: 'https://uwaterloo.ca/',
		degree: 'Bachelor of Software Engineering (Honours, Co-op)',
		date: 'Sep 2026 – Ongoing',
		logo: '/assets/logos/University_of_Waterloo_Seal.jpg',
		stats: [
			['99.67%', 'admission average'],
			['$2,000', 'entrance award'],
		],
		courses: ['Calculus', 'Linear Algebra', 'Abstract Algebra', 'Programming', 'Software Engineering'],
	},
	more: [
		{
			name: 'Vancouver Technical Secondary School',
			url: 'https://www.vsb.bc.ca/vancouver-technical',
			degree: 'Summit Mini School accelerated program',
			date: 'Sep 2021 – Jun 2026',
			logo: '/assets/logos/VanTech.jpg',
			text: '100% in AP Calculus 12, AP Statistics 12, Pre-Calculus 12, Chemistry 12 & Physics 12.',
		},
	],
};

export const DESIGN_TEAM = {
	role: 'Software Subteam Programmer',
	team: 'UWAT VEXU Robotics Design Team',
	url: 'https://uwvexu.ca/',
	date: 'Sep 2026 – Ongoing',
	logo: '/assets/logos/UWAT_VEXU.png',
	intro: 'We program driver-controlled and autonomous robots in C++ in order to represent UWaterloo at various international VEX U robotics competitions. These are some items I worked on:',
	work: [
		// { icon: Compass, title: 'Movement function', text: 'Ends the robot facing a target heading, saving time over multiple moves.' }, will add back later
		{ icon: Waves, title: 'Motion profile', text: 'An S-curve acceleration profile that allows for smoother moves.' },
		// { icon: Cpu, title: 'State Machine', text: 'A state machine that shares motor current based on the robot’s movement and field position.' }, will add back later
		{ icon: Crosshair, title: 'Testing and tuning', text: 'Heavy testing and debugging on the robot while refining odometry and PID.' },
	],
};

export const PROJECTS = {
	main: [
		{
			title: 'Microgrid Controller Model',
			context: 'Waterloo Engineering Competition',
			tags: ['C++'],
			date: 'Nov 2026',
			icon: Zap,
			featured: true,
			link: { label: 'GitHub', url: 'https://github.com/Ruel-Sinha/wec-programming' },
			text: [
				'With 4 teammates and a 7-hour time limit, we built a controller that supplies simulated campus buildings at minimum cost while power sources randomly fail.',
				'It predicts demand with linear models of the morning ramp, mirrored for the evening decline, and uses binomial probability to decide how much energy to keep in reserve based on price and failure risk.',
			],
		},
		{
			title: 'Spinning Ball Trajectory Paper',
			tags: ['Multivariable calculus', 'Differential equations'],
			date: 'Feb 2026',
			icon: Sigma,
			equation: true,
			link: { label: 'Paper', url: '/assets/projects/table-tennis-trajectory.pdf' },
			text: [
				'A model of a spinning ping pong ball’s flight, with air resistance and the spin-induced Magnus force. I derived a closed-form solution by reducing the system to second-order non-homogeneous ODEs, then compared it against tracked trajectory data and a drag-free model.',
			],
		},
		{
			title: 'Multiplayer Snake Game',
			tags: ['Python', 'Tkinter'],
			date: 'Apr 2025',
			icon: Gamepad2,
			text: [
				'A local two-player Snake game with simultaneous controls, wraparound edges and win counters. I designed two power-ups: a speed boost, and a “slice” apple that lets a snake shorten its opponent.',
			],
		},
		{
			title: 'Tethered Battle Robot',
			tags: ['Mechanical design'],
			date: 'Jan 2025',
			icon: Bot,
			text: [
				'A gearbox-driven robot for sumo-style matches, with a metal shell and two hinged front ramps. A metal bar linked to the wheels’ rim raises the ramps, turning wheel torque into lift.',
			],
		},
	],
	more: [
		{
			title: 'Thumbnet',
			tags: ['React', 'Supabase'],
			date: 'In progress',
			icon: Code,
			text: ['A freelance marketplace I’m building with a teammate as a full-stack web app. I’ve built frontend pages and features, as well as backend functions and database handling.'],
		},
		{
			title: '3D LED Cube',
			tags: ['Arduino', 'C++'],
			date: 'Oct 2024',
			icon: Box,
			text: ['I etched, drilled and soldered a PCB for a 4×4×4 cube of 64 LEDs, then programmed light patterns for it in the Arduino IDE.'],
		},
		{
			title: 'Reaction Time Statistics Project',
			tags: ['Statistics'],
			date: 'Jan 2026',
			icon: ChartLine,
			link: { label: 'Poster', url: '/assets/projects/ruel-stats-project.pdf' },
			text: ['With a partner, I ran a statistical inference study on reaction times using a randomly sampled survey.'],
		},
	],
};

// `icon` is either the name of a logo in public/assets/icons (from devicon, MIT license) or a lucide icon.
export const SKILLS = {
	languages: [
		{ name: 'C/C++', icon: 'cplusplus' },
		{ name: 'Python', icon: 'python' },
		{ name: 'Java', icon: 'java' },
		{ name: 'JavaScript', icon: 'javascript' },
		{ name: 'SQL', icon: Database },
		{ name: 'HTML/CSS', icon: 'html5' },
	],
	// Drawn as a Venn diagram: web only, both, backend only.
	web: [
		{ name: 'React', icon: 'react' },
		{ name: 'Tailwind CSS', icon: 'tailwindcss' },
	],
	both: [
		{ name: 'Node.js', icon: 'nodejs' },
		{ name: 'Supabase', icon: 'supabase' },
	],
	backend: [
		{ name: 'Flask', icon: 'flask' },
		{ name: 'MySQL', icon: 'mysql' },
		{ name: 'AWS S3', icon: 'amazonwebservices' },
		{ name: 'Google Cloud', icon: 'googlecloud' },
	],
	tools: [
		{ name: 'Git', icon: 'git' },
		{ name: 'Linux (Ubuntu on WSL)', icon: 'ubuntu' },
		{ name: 'SSH (PuTTY)', icon: 'putty' },
		{ name: 'PROS', icon: Bot },
		{ name: 'Eclipse', icon: 'eclipse' },
		{ name: 'LaTeX', icon: 'latex' },
	],
};

export const EXPERIENCE = {
	main: [
		{
			role: 'Math and Physics Tutor',
			org: 'Vancouver Technical Secondary School',
			date: 'Nov 2025 – Jun 2026',
			logo: '/assets/logos/VanTech.jpg',
			text: 'The school selected me to tutor 1–2 students each semester in math and physics, for 2–4 hours a week.',
		},
	],
	more: [
		{
			role: 'Volunteer Patient',
			org: 'Vancouver General Hospital',
			date: '2021 – 2026',
			icon: HeartPulse,
			text: 'I acted as a patient for UBC medical students practising check-ups, for over 300 hours.',
		},
		{
			role: 'Election Officer',
			org: 'Elections BC',
			date: 'Oct 2024',
			icon: Vote,
			text: 'I guided voters and processed ballots.',
		},
	],
};

export const AWARDS = {
	contests: {
		name: 'CEMC Math Contests',
		url: 'https://cemc.uwaterloo.ca/',
		logo: '/assets/logos/CEMC.png',
		results: [
			{ result: '2nd place', contest: 'Fryer Contest', year: '2023' },
			{ result: 'Top 150', contest: 'Cayley Contest', year: '2024' },
			{ result: 'Top 300', contest: 'Fermat Contest', year: '2025' },
		],
	},
	sat: {
		score: 1570,
		date: 'Aug 2025',
		logo: '/assets/logos/college_board.png',
		parts: [
			['Math', 790],
			['Reading & Writing', 780],
		],
	},
	// Less important: shown in the background until clicked.
	ap: {
		date: '2025 – 2026',
		logo: '/assets/logos/college_board.png',
		subjects: ['Computer Science A', 'Calculus BC', 'Statistics', 'Physics C'],
	},
	graduation: {
		school: 'Vancouver Technical Secondary School',
		date: 'Jun 2026',
		awards: [
			['$300 Math Award', 'Top student across math courses'],
			['$300 Science Award', 'Top student across science courses'],
		],
	},
};

export const MUSIC_VIDEOS = [
	{
		instrument: 'Viola',
		ids: ['VfyGz8qMKKY', 'DgQMnKGY11k', 'MTGSLDGjelo', 'UnKShjLkYxM', 'RAwwGKC_rm4', 'assBEaWDncw', 'Fm9XCTGxAus', 'W3q31xQzz0o', 'Kicxaie9gHs'],
	},
	{
		instrument: 'Trombone',
		ids: ['paTO-4uLxbg', '300-PbgokkU', 'VM7pkzw86xs', '2bGKn0zpKF0', 'viKnyasxeD8', 'fxdqxb5m5SA'],
	},
	{
		instrument: 'Piano',
		ids: ['NOfVVBp2a0I', 'YwpU26PrDLc'],
	},
];
