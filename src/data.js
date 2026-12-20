// All site content lives here. Keep it in sync with the resume.
import { Bot, Box, ChartLine, Code, Compass, Cpu, Crosshair, Database, Flame, Gamepad2, HeartPulse, Sigma, Vote, Waves, Zap } from 'lucide-react';

// DRAFTS. Some items below have a `draft` line: a question for Ruel, shown on the page in a dashed "Draft" note
// next to the item it is about. To settle one, fix the item and delete its `draft` line.
// A project with `draftCard` is a whole new card that is waiting for a yes or no.
// Set SHOW_DRAFTS to false to hide every note and draft card at once.
export const SHOW_DRAFTS = true;

// What plays at the top of the main page, beside the introduction: 'snake' (the C++ game, playing itself) or 'cube' (the LED cube).
// While SHOW_DRAFTS is on, a switch under it lets a reviewer try the other one. Choose one here before the site goes live.
export const HERO_DEMO = 'cube';

// A note for Ruel under the introduction at the top of the page.
export const HERO_DRAFT =
	'Your first sentence ("I’m a student at the University of Waterloo, studying Software Engineering (Honours, Co-op).") became the line under your name. The sentence under it is new. Rewrite both in your own words.';

export const LINKS = {
	email: 'mailto:ruel.sinha.can@gmail.com',
	github: 'https://github.com/Ruel-Sinha',
	linkedin: 'https://www.linkedin.com/in/ruel-sinha-21534a331',
	resume: '/assets/Ruel - Resume.pdf',
	media: 'https://drive.google.com/drive/folders/1XbML3RBa6BdaWXGFaCqieOFf1JNRcihN?usp=sharing',
};

// Shown in the footer, under the links.
export const LINKEDIN_DRAFT = 'The resume gives linkedin.com/in/ruel-sinha. This site links to linkedin.com/in/ruel-sinha-21534a331. Which one is right?';

export const EDUCATION = [
	{
		name: 'University of Waterloo',
		url: 'https://uwaterloo.ca/',
		degree: 'Bachelor of Software Engineering (Honours, Co-op)',
		date: 'Sep 2026 – Ongoing',
		logo: '/assets/logos/University_of_Waterloo_Seal.jpg',
		stats: [
			['96%', '1A average (expected)'],
			['99.67%', 'admission average'],
			['$2,000', 'President’s Scholarship of Distinction'],
		],
		courses: ['Calculus', 'Linear Algebra', 'Abstract Algebra', 'Programming', 'Software Engineering'],
	},
	{
		name: 'Vancouver Technical Secondary School',
		url: 'https://www.vsb.bc.ca/vancouver-technical',
		degree: 'Summit Mini School accelerated program',
		date: 'Sep 2021 – Jun 2026',
		logo: '/assets/logos/VanTech.jpg',
		text: '100% in AP Calculus 12, AP Statistics 12, Pre-Calculus 12, Chemistry 12 & Physics 12.',
	},
];

export const DESIGN_TEAM = {
	role: 'Software Subteam Programmer',
	team: 'UWAT VEXU Robotics Design Team',
	url: 'https://uwvexu.ca/',
	date: 'Sep 2026 – Ongoing',
	logo: '/assets/logos/UWAT_VEXU.png',
	intro: 'We program driver-controlled and autonomous robots in C++ in order to represent UWaterloo at various international VEX U robotics competitions. These are some items I worked on:',
	work: [
		{ icon: Compass, title: 'Movement function', text: 'Ends the robot facing a target heading, saving time over separate turning moves.' },
		{ icon: Waves, title: 'Motion profile', text: 'An S-curve acceleration profile that allows for smoother motion.' },
		{ icon: Cpu, title: 'State Machine', text: 'Stores the state of the robot using internal code and field position and allocates current to corresponding motors.' },
		{ icon: Crosshair, title: 'Testing and tuning', text: 'Heavy testing and debugging on the robot along with refining odometry and PID.' },
	],
	draft: 'Is there a result to add here? For example a competition placement, or how much time the movement function saves. And do the two drawings above match what your motion profile and movement function do?',
};

// In page order: the strongest first.
// `id` is the card's link (#heat), used by the strip under the Projects heading and the tiles at the top of the page; `short` is its name on the strip.
// `text` is what the card says by default: what it is, and the result. `mine` says which part is Ruel's own.
// `demo` puts a live demo beside the text (see components/Projects.jsx): 'heat', 'microgrid', 'snake', 'trajectory', 'cube', 'robot' or 'reaction'.
// `photo` is a real photograph of the build, with the file's width and height. `how` is extra detail, folded away under "How it works".
// `was` holds Ruel's own lines that `text` replaced; while SHOW_DRAFTS is on they are shown in the card's Draft note.
// `studio` puts a card under the Studio heading (see STUDIO below), and `last` after it.
export const PROJECTS = [
	{
		id: 'heat',
		short: 'Heat Diffusion',
		title: 'Parallel Heat Diffusion Benchmark',
		context: 'UWHPC onboarding problem',
		tags: ['C++17', 'OpenMP'],
		date: 'Sep 2026',
		icon: Flame,
		demo: 'heat',
		link: { label: 'Pull request', url: 'https://github.com/UWHPC/onboarding-template/pull/68' },
		text: [
			'My C++17 submission to the UWHPC onboarding benchmark. It passed the evaluator’s hidden tests.',
			'I keep the grid in one contiguous array, row after row, and split the rows between threads with OpenMP.',
		],
		mine: 'All of it: the Grid class and the stencil function.',
		// From the evaluator's comment on the pull request: 26.847 ms, score 1.906 (the reference's time divided by mine).
		benchmark: { reference: 51.17, mine: 26.847, source: 'https://github.com/UWHPC/onboarding-template/pull/68' },
		how: [
			'The task was to write a Grid class and a stencil function for a 2D heat diffusion benchmark. Each step, every cell becomes 4⁄8 of itself plus 1⁄8 of each of its four neighbours; the edges stay as they are.',
			'The score is the reference’s time divided by mine: 1.906, where 0.9 is a pass. The demo runs the same stencil in your browser on one thread; “Thread allocation” shows how OpenMP shares the rows out on the benchmark.',
		],
		draft: 'Written from your pull request. Check it is right, and rewrite it in your own words. The pull request is still open, so the card does not say it was merged or that you are on the UWHPC team.',
	},
	{
		id: 'microgrid',
		short: 'Microgrid',
		title: 'Microgrid Controller Model',
		context: 'Waterloo Engineering Competition (Programming)',
		tags: ['C++'],
		date: 'Nov 2026',
		icon: Zap,
		demo: 'microgrid',
		link: { label: 'GitHub', url: 'https://github.com/Ruel-Sinha/wec-programming' },
		text: [
			'Three teammates and I had seven hours to power a simulated campus at the lowest cost, with power sources failing at random.',
			'I wrote the battery-charging rule. It forecasts the next hour’s demand with linear models, works out the chance the battery will be needed, and charges it to match.',
		],
		mine: { text: 'The battery-charging rule,', label: 'charge_battery.cpp', url: 'https://github.com/Ruel-Sinha/wec-programming/blob/main/charge_battery.cpp' },
		how: [
			'Before noon the rule carries on in a straight line: next hour ≈ 2 × this hour − last hour. After noon it expects the day to mirror the morning.',
			'From 20:00 it scales the target by the chance the battery is still needed before midnight, 1 − (7/15)^(hours left). The battery holds 100 units.',
			'The demo runs that rule, ported line for line from the C++. Its loads, grid prices and battery use are sample values.',
		],
		was: [
			'The challenge was to power simulated campus buildings at minimal cost given various power sources and random source failures.',
			'Three teammates and I collaborated effectively in order to combine our ideas and modules into a solution under the 7-hour time limit.',
			'I wrote an algorithm which predicts the energy demand in the following hour using linear models. Using binomial probabilities, it then calculates the chance that the given battery will be needed and charges it accordingly.',
		],
		draft: 'The resume says "4 teammates". This card says "Three teammates and I". Which is right? Also, how did the team place?',
	},
	{
		id: 'snake',
		short: 'Snake',
		title: 'Multiplayer Snake Game',
		tags: ['C++', 'Emscripten', 'Python', 'Tkinter'],
		date: 'Apr 2025 / Dec 2026',
		icon: Gamepad2,
		demo: 'snake',
		link: { label: 'Source', url: 'https://github.com/Ruel-Sinha/ruelsinha/blob/main/snake/multisnake.cpp' },
		text: [
			'Two-player Snake on one keyboard, with apples that change the other player’s snake: one weakens its tail, one freezes it.',
			'I first wrote it in Python, then rewrote it in C++ and compiled it to WebAssembly with Emscripten, so it runs in the browser.',
		],
		was: ['A classic game of Snake with a twist! Here, there are two players on one keyboard.', 'It\'s programmed with new and unique apples (new features) that alter the game\'s mechanics.'],
		draft: 'The resume describes this as Python/Tkinter, Apr 2025. Should the resume change to the C++ version?',
	},
	{
		id: 'trajectory',
		short: 'Trajectory',
		title: 'Spinning Ball Trajectory Paper',
		tags: ['Calculus', 'Differential equations'],
		date: 'Jan 2026',
		icon: Sigma,
		demo: 'trajectory',
		studio: true,
		link: { label: 'Paper', url: '/assets/projects/table-tennis-trajectory.pdf' },
		text: [
			'A partner and I tracked a spinning ping pong ball in slow motion and modelled its path, with and without air resistance and spin.',
			'I derived the closed-form solution by reducing the equations of motion to second-order ODEs. Fitted to the tracked ball, it matches almost exactly; the plain parabola does not.',
		],
		mine: 'The closed-form solution.',
		figure: { src: '/assets/projects/trajectory-figure.jpg', width: 1100, height: 760, caption: 'Figure 1 of the paper: both models against the 68 tracked points.' },
		was: [
			'A partner and I tracked and modeled the trajectory of a spinning ping pong ball; sounds simple, right?',
			'We decided to compare a simple model with one which accounts for air-resistance and spin-force.',
			'I derived the closed-form solution by reducing the parametric equations to second-order ODEs.',
			'Fitted to the ball’s real trajectory, it matches almost exactly, as opposed to the quadratic model.',
		],
		draft: 'The paper is dated May 24, 2026. This card says Jan 2026. Which is right? The red points on the plot were read off the paper’s Figure 1; if you still have the tracked data, send it and the plot can use the exact numbers.',
	},
	{
		id: 'cube',
		short: 'LED Cube',
		title: '3D LED Cube',
		tags: ['Arduino', 'C++'],
		date: 'Oct 2024',
		icon: Box,
		demo: 'cube',
		studio: true,
		text: ['Etched, drilled and soldered a PCB for a 4×4×4 LED cube.\nProgrammed unique light patterns for it in the Arduino IDE.'],
		photo: { src: '/assets/projects/led-cube.jpg', width: 1200, height: 900, alt: 'The LED cube: 64 LEDs soldered into a 4 by 4 by 4 lattice on a blue circuit board, with a USB cable', caption: 'The real cube.' },
		how: ['Each frame of a pattern is 16 rows of four bits, one bit per LED. The cube plays its 128 frames at 80 ms apiece, lighting one layer at a time faster than the eye can follow. The demo replays the same table:'],
		draft: 'The demo replays the pattern table from your LED_TEST.ino (128 frames, "task 2 - snake"). The sketch’s second line says its code was "written by someone else", and the loop that drives the cube matches a public Instructables tutorial. Is the pattern table yours? If so, say here that your part was the PCB and the patterns. The photo is from your Drive folder.',
	},
	{
		id: 'robot',
		short: 'Battle Robot',
		title: 'Tethered Battle Robot',
		tags: ['Mechanical design'],
		date: 'Jan 2025',
		icon: Bot,
		demo: 'robot',
		studio: true,
		text: [
			'A robot built for sumo-style battles; it\'s a sheet metal shell around a gearbox with two wheels.',
        'The wheels’ rims are attached to two hinged half-ramps in front. This converts the wheels’ torque into lift, lifting opponents into the air.',
		],
		photo: { src: '/assets/projects/battle-robot.jpg', width: 1200, height: 900, alt: 'The battle robot from above: a black sheet metal body on two wooden wheels, with black ramps along the front and a ribbon cable running off to its control board', caption: 'The robot. The ribbon cable runs to its control board.' },
		draft: 'The photo is from your Drive folder. The drawing under "How it works" was made from your two sentences. Does the lift really work like that?',
	},
	{
		id: 'reaction',
		short: 'Reaction Time',
		title: 'Reaction Time Statistics Project',
		tags: ['Statistics'],
		date: 'Jan 2026',
		icon: ChartLine,
		studio: true,
		demo: 'reaction',
		link: { label: 'Poster', url: '/assets/projects/ruel-stats-project.pdf' },
		text: [
			'Students reacted 30.3 ms slower in the afternoon than in the morning (n = 30, paired t-test, one-sided p = 0.00062).',
			'A partner and I timed randomly sampled students at both times of day, to test whether reaction times slow down over the school day.',
		],
		was: [
			'A partner and I tested whether students’ reaction times slow down over the school day.',
			'We timed randomly sampled students in the morning and afternoon, then performed a paired t-test on the data.',
			'On average, students were 30.3 ms slower in the afternoon (n = 30, one-sided p = 0.00062), so we rejected the hypothesis of no difference.',
		],
		draft: 'The chart is drawn from the table of 30 students on your poster (src/reactionData.js). Its numbers give your mean, 30.3 ms. Check that the chart is right.',
	},
	{
		id: 'thumbnet',
		title: 'Thumbnet',
		tags: ['React', 'Supabase'],
		date: 'In progress',
		icon: Code,
		last: true,
		text: [
      'A freelance marketplace web app I\'m building with a partner.',
      'I’ve implemented frontend pages and features, as well as backend functions for database handling.',
    ],
		draft: 'There is no link yet. Ship it with a link, or cut this card?',
	},
];

// The heading in the Projects section over the `studio` projects.
export const STUDIO = {
	title: 'Studio',
	intro: 'Older projects from before Waterloo.',
};

export const SKILLS = {
	languages: [
		{
			name: 'C/C++',
			icon: 'cplusplus',
			code: {
				top: ['#include <stdio.h>', 'int main(void) {'],
				bottom: ['    return 0;', '}'],
				loop: ['void showLanguages(struct Collection skills) {', '    for (int i = 0; i < skills.n; i++) {', '        printf("%s", skills.languages[i]);', '    }', '}'],
			},
		},
		{
			name: 'Python',
			icon: 'python',
			code: {
				top: ['from data import skills', 'def main():'],
				bottom: ['if __name__ == "__main__":', '    main()'],
				loop: ['def show_languages(skills):', '    for language in skills.languages:', '        print(language)'],
			},
		},
		{
			name: 'Java',
			icon: 'java',
			code: {
				top: ['public class Main {', '    public static void main(String[] args) {'],
				bottom: ['    }', '}'],
				loop: ['static void showLanguages(Skills skills) {', '    for (String language : skills.languages) {', '        System.out.println(language);', '    }', '}'],
			},
		},
		{
			name: 'JavaScript',
			icon: 'javascript',
			code: {
				top: ["import { skills } from './data.js';", 'function main() {'],
				bottom: ['}', 'main();'],
				loop: ['function showLanguages(skills) {', '  for (const language of skills.languages) {', '    console.log(language);', '  }', '}'],
			},
		},
		{
			name: 'SQL',
			icon: Database,
			code: {
				top: ['USE ruelsinha;', 'BEGIN;'],
				bottom: ['COMMIT;'],
				loop: ['CREATE VIEW languages AS', '    SELECT name', '    FROM skills', "    WHERE type = 'language';"],
			},
		},
		{
			name: 'HTML/CSS',
			icon: 'html5',
			code: {
				top: ['<!DOCTYPE html>', '<html lang="en"><body>'],
				bottom: ['</body>', '</html>'],
				loop: ['<ul class="languages">', '  <li>HTML/CSS</li>', '</ul>'],
			},
		},
	],
	// Left to right. A group without a heading is used for both of its neighbours, so it sits between them.
	areas: [
		{
			heading: 'Web',
			items: [
				{ name: 'React', icon: 'react' },
				{ name: 'Tailwind CSS', icon: 'tailwindcss' },
			],
		},
		{ items: [{ name: 'Node.js', icon: 'nodejs' }] },
		{
			heading: 'Backend',
			items: [
				{ name: 'Flask', icon: 'flask' },
				{ name: 'MySQL', icon: 'mysql' },
			],
		},
		{ items: [{ name: 'Supabase', icon: 'supabase' }] },
		{
			heading: 'Cloud',
			items: [
				{ name: 'AWS S3', icon: 'amazonwebservices' },
				{ name: 'Google Cloud', icon: 'googlecloud' },
			],
		},
	],
	tools: [
		{ name: 'Git', icon: 'git' },
		{ name: 'Linux (Ubuntu on WSL)', icon: 'ubuntu' },
		{ name: 'SSH (PuTTY)', icon: 'putty' },
		// { name: 'PROS', icon: Bot },
		// { name: 'Eclipse', icon: 'eclipse' },
		{ name: 'LaTeX', icon: 'latex' },
	],
	draft: 'Two outside reviews asked what backs up Java, Node.js, Flask, MySQL, AWS S3 and Google Cloud. Keep the ones you can show work for or talk about in an interview, and cut the rest.',
};

export const EXPERIENCE = [
	{
		role: 'Math and Physics Tutor',
		org: 'Vancouver Technical Secondary School',
		date: 'Nov 2025 – Jun 2026',
		logo: '/assets/logos/VanTech.jpg',
		text: 'The school selected me to tutor 1–2 students each semester in math and physics, spanning 2–4 hours per week.',
		draft: 'LinkedIn gives Sep 2024 to 2026 for this. Which dates are right?',
	},
	{
		role: 'Volunteer Patient',
		org: 'Vancouver General Hospital',
		date: '2021 – 2026',
		icon: HeartPulse,
		text: 'Volunteered as a patient for UBC medical students\' practice in medical examinations. Accumulated 300+ hours.',
	},
	{
		role: 'Election Officer',
		org: 'Elections BC',
		date: 'Oct 2024',
		icon: Vote,
		text: 'Guided voters through the voting process and helped process ballots.',
		draft: 'LinkedIn says "Elections Officer". Which title is right?',
	},
];

// The Awards section, in four groups. Each contest result links to the CEMC's published results, which is where its wording comes from.
export const AWARDS = {
	scholarships: [
		{
			name: 'President’s Scholarship of Distinction',
			detail: 'University of Waterloo. For an admission average of 95% or higher.',
			value: '$2,000',
			date: '2026',
			url: 'https://uwaterloo.ca/future-students/financing/scholarships',
		},
		{ name: 'Math Award', detail: 'Vancouver Technical Secondary. Top student across math courses.', value: '$300', date: 'Jun 2026' },
		{ name: 'Science Award', detail: 'Vancouver Technical Secondary. Top student across science courses.', value: '$300', date: 'Jun 2026' },
	],
	contests: {
		name: 'CEMC Math Contests',
		org: 'University of Waterloo',
		url: 'https://cemc.uwaterloo.ca/',
		logo: '/assets/logos/CEMC.png',
		results: [
			{
				result: 'Group I Honour Roll',
				contest: 'Fryer Contest',
				year: '2023',
				detail: '39 or 40 out of 40',
				url: 'https://cemc.uwaterloo.ca/sites/default/files/documents/2023/2023FGHResults.pdf',
				draft: 'This said "2nd place". The CEMC results list you in Group I (39 or 40 out of 40), with 20 names. In their rank table a 40 is rank 1 and a 39 is rank 8, so neither is 2nd. Which score did you get? Put the exact score here.',
			},
			{
				result: 'Rank 150',
				contest: 'Cayley Contest',
				year: '2024',
				detail: '142 out of 150, among 17,998 contestants',
				url: 'https://cemc.uwaterloo.ca/sites/default/files/documents/2024/2024CayleyResults.pdf',
			},
			{
				result: 'Group IV Honour Roll',
				contest: 'Fermat Contest',
				year: '2025',
				detail: '137 to 141 out of 150, among 16,065 contestants',
				url: 'https://cemc.uwaterloo.ca/sites/default/files/documents/2025/2025FermatResults.pdf',
				draft: 'This said "Top 300". The CEMC results list you in Group IV (137 to 141). Their rank table gives rank 295 or better for 138 and up, but 508 for 137. If your score was 138 or more, put the score and "Top 300" back.',
			},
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
	ap: {
		date: '2025 – 2026',
		logo: '/assets/logos/college_board.png',
		subjects: ['Computer Science A', 'Calculus BC', 'Statistics', 'Physics C: Mechanics', 'Physics C: Electricity & Magnetism'],
	},
	music: {
		items: [
			{ name: 'BC Provincial Honour Orchestra', detail: '2024 and 2025' },
			{ name: 'RCM Piano', detail: 'Level 6' },
			{ name: 'Principal Trombonist', detail: 'School jazz band' },
		],
		draft: 'These three come from the Music line of your 12 Dec resume. They were not on the site before. Check them, and add the instrument you played in the Honour Orchestra.',
	},
};

export const MUSIC = {
	// Shown under the introduction on the Music page.
	facts: ['BC Provincial Honour Orchestra, 2024 and 2025', 'RCM Piano, Level 6', 'Principal Trombonist, school jazz band'],
	draft: 'Two changes here. "Hey, I’d say I’m a fair enjoyer of classical music" became "I enjoy classical music"; put it back or reword it if you like. The three facts under it come from your 12 Dec resume.',
	// The titles are the ones on the YouTube videos.
	videos: [
		{ id: 'pan-Vk-0ans', title: 'String Quartet No. 1 in A-flat major' },
		{ id: 'o6NpJrgMbcg', title: 'Sonata for Violin and Piano in A minor' },
		{ id: 'Eeb-roGxVk4', title: 'Piano Scherzo No. 1 in C minor' },
	],
	// One line for the main page and the Awards section.
	summary: 'Three compositions so far: a string quartet, a sonata for violin and piano, and a piano scherzo.',
};
