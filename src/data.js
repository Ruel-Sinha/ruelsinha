// All site content lives here. Keep it in sync with the resume.
import { Bot, Box, ChartLine, Code, Compass, Cpu, Crosshair, Database, Gamepad2, HeartPulse, Sigma, Vote, Waves, Zap } from 'lucide-react';

export const LINKS = {
	email: 'mailto:ruel.sinha.can@gmail.com',
	github: 'https://github.com/Ruel-Sinha',
	linkedin: 'https://www.linkedin.com/in/ruel-sinha',
	resume: '/assets/Ruel - Resume.pdf',
	media: 'https://drive.google.com/drive/folders/1XbML3RBa6BdaWXGFaCqieOFf1JNRcihN?usp=sharing',
};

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
};

// In page order, the same as on the resume.
// `id` is the card's link (#snake) and `short` its name in the list under the Projects heading.
// `links` go to the code or the paper. `demo` puts a demo beside the text (see components/Projects.jsx).
// `photo` is a photograph of the build, with the file's width and height.
// `how` is more detail, folded away under "How it works". `studio` puts a card under the Studio heading.
export const PROJECTS = [
	{
		id: 'snake',
		short: 'Snake',
		title: 'Multiplayer Snake Game',
		tags: ['C++', 'Emscripten', 'Python', 'Tkinter'],
		date: 'Apr 2025 / Dec 2026',
		icon: Gamepad2,
		demo: 'snake',
		links: [{ label: 'Source', url: 'https://github.com/Ruel-Sinha/ruelsinha/blob/main/snake/multisnake.cpp' }],
		text: [
			'A local two-player Snake game with simultaneous controls and wraparound edges.',
			'I first built it in Python with Tkinter, then refactored it in C++ and compiled it to WebAssembly with Emscripten, so it runs in the browser.',
		],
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
		links: [
			{ label: 'GitHub', url: 'https://github.com/Ruel-Sinha/wec-programming' },
			{ label: 'charge_battery.cpp', url: 'https://github.com/Ruel-Sinha/wec-programming/blob/main/charge_battery.cpp' },
		],
		text: [
			'A controller that supplies simulated campus buildings at the lowest cost, despite random source failures.',
			'I wrote the battery logic. It predicts energy demand with linear models for the morning rise, mirrored for the evening decline, and uses binomial probability to decide how much energy to reserve.',
			'Three teammates and I integrated our modules into one solution under the 7-hour time limit.',
		],
		how: [
			'Before noon the forecast is a straight line through the last two readings: next hour ≈ 2 × this hour − last hour. After noon it takes the matching hour of the morning.',
			'From 20:00 the target is multiplied by the chance that the battery is needed in at least one of the hours left, 1 − (7/15)^(hours left). The battery holds 100 units.',
		],
	},
	{
		id: 'trajectory',
		short: 'Trajectory',
		title: 'Spinning Ball Trajectory Paper',
		tags: ['Calculus', 'Differential equations'],
		date: 'Jan 2026',
		icon: Sigma,
		demo: 'trajectory',
		links: [{ label: 'Paper', url: '/assets/projects/table-tennis-trajectory.pdf' }],
		text: [
			'My partner tracked a spinning ping pong ball in slow motion, and I modelled its flight with air resistance and spin-induced (Magnus) force.',
			'I derived a closed-form solution by reducing the system to second-order non-homogeneous ODEs. It matches the tracked data closely, where a simple quadratic model does not.',
		],
	},
	{
		id: 'thumbnet',
		short: 'Thumbnet',
		title: 'Thumbnet',
		tags: ['React', 'Supabase'],
		date: 'In progress',
		icon: Code,
		text: [
      'A freelance marketplace web app I\'m building with a partner.',
      'I’ve implemented frontend pages and features, as well as backend functions for database handling.',
    ],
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
		photo: { src: '/assets/projects/led-cube.jpg', width: 1200, height: 900, alt: 'The LED cube: 64 LEDs soldered into a 4 by 4 by 4 lattice on a blue circuit board, with a USB cable' },
		how: [
			'A pattern is a table of frames. Each frame is 16 rows of four bits, one bit per LED, and the cube plays its 128 frames at 80 ms each, one layer at a time. The animation replays that table.',
			'The loop that drives the LEDs came from a template our robotics teacher gave us. The PCB and the patterns are mine.',
		],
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
		photo: { src: '/assets/projects/battle-robot.jpg', width: 1200, height: 900, alt: 'The battle robot from above: a black sheet metal body on two wooden wheels, with black ramps along the front and a ribbon cable running off to its control board', caption: 'The ribbon cable runs to its control board.' },
	},
	{
		id: 'reaction',
		short: 'Reaction Time',
		title: 'Reaction Time Statistics Project',
		tags: ['Statistics'],
		date: 'Jan 2026',
		icon: ChartLine,
		demo: 'reaction',
		studio: true,
		links: [{ label: 'Poster', url: '/assets/projects/ruel-stats-project.pdf' }],
		text: [
			'A partner and I tested whether students’ reaction times slow down over the school day.',
			'My partner timed randomly sampled students in the morning and afternoon. I ran a paired t-test on the data and made the poster.',
			'On average, students were 30.3 ms slower in the afternoon (n = 30, one-sided p = 0.00062), so we rejected the hypothesis of no difference.',
		],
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
};

export const EXPERIENCE = [
	{
		role: 'Math and Physics Tutor',
		org: 'Vancouver Technical Secondary School',
		date: 'Nov 2025 – Jun 2026',
		logo: '/assets/logos/VanTech.jpg',
		text: 'The school selected me to tutor 1–2 students each semester in math and physics, spanning 2–4 hours per week.',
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
	},
];

// The Awards section, in four groups. Each contest result links to the CEMC's published results.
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
				result: 'Tied for 8th',
				contest: 'Fryer Contest',
				year: '2023',
				detail: '39 out of 40, among more than 5,500 contestants',
				url: 'https://cemc.uwaterloo.ca/sites/default/files/documents/2023/2023FGHResults.pdf',
			},
			{
				result: 'Top 150',
				contest: 'Cayley Contest',
				year: '2024',
				detail: '142 out of 150, among 17,998 contestants',
				url: 'https://cemc.uwaterloo.ca/sites/default/files/documents/2024/2024CayleyResults.pdf',
			},
			{
				result: 'Top 300',
				contest: 'Fermat Contest',
				year: '2025',
				detail: '138 out of 150, among 16,065 contestants',
				url: 'https://cemc.uwaterloo.ca/sites/default/files/documents/2025/2025FermatResults.pdf',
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
		selfStudied: 'I self-studied Computer Science A and both Physics C exams.',
	},
	music: {
		items: [
			{ name: 'BC Provincial Honour Orchestra', detail: '2024 and 2025' },
			{ name: 'RCM Piano', detail: 'Level 6' },
			{ name: 'Principal Trombonist', detail: 'School jazz band' },
		],
	},
};

export const MUSIC = {
	// Shown under the introduction on the Music page.
	facts: ['BC Provincial Honour Orchestra, 2024 and 2025', 'RCM Piano, Level 6', 'Principal Trombonist, school jazz band'],
	// The titles are the ones on the YouTube videos.
	videos: [
		{ id: 'pan-Vk-0ans', title: 'String Quartet No. 1 in A-flat major' },
		{ id: 'o6NpJrgMbcg', title: 'Sonata for Violin and Piano in A minor' },
		{ id: 'Eeb-roGxVk4', title: 'Piano Scherzo No. 1 in C minor' },
	],
	// One line for the main page and the Awards section.
	summary: 'Three compositions so far: a string quartet, a sonata for violin and piano, and a piano scherzo.',
};
