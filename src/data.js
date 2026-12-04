// All site content lives here. Keep it in sync with the resume.
import { Bot, Box, ChartLine, Code, Compass, Cpu, Crosshair, Database, Gamepad2, HeartPulse, Sigma, Vote, Waves, Zap } from 'lucide-react';

export const LINKS = {
	email: 'mailto:ruel.sinha.can@gmail.com',
	github: 'https://github.com/Ruel-Sinha',
	linkedin: 'https://www.linkedin.com/in/ruel-sinha-21534a331',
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
			['99.67%', 'admission average'],
			['$2,000', 'entrance award'],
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
		{ icon: Compass, title: 'Movement function', text: 'Ends the robot facing a target heading, saving time over seperated turning moves.' },
		{ icon: Waves, title: 'Motion profile', text: 'An S-curve acceleration profile that allows for smoother motion.' },
		{ icon: Cpu, title: 'State Machine', text: 'Stores the state of the robot using internal code and field position and allocates current to corresponding motors.' },
		{ icon: Crosshair, title: 'Testing and tuning', text: 'Heavy testing and debugging on the robot along with refining odometry and PID.' },
	],
};

// In page order. `featured` and `wide` cards span the full width; the `equation` card spans two rows.
export const PROJECTS = [
	{
		title: 'Multiplayer Snake Game',
		tags: ['Python', 'Tkinter'],
		date: 'Apr 2025',
		icon: Gamepad2,
		text: [
			'A classic game of Snake with a twist:\nTwo players on one keyboard!',
        'It\'s programmed with new and unique apples\n(new features) that alter the game\'s mechanics.',
		],
	},
	{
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
		title: 'Microgrid Controller Model',
		context: 'Waterloo Engineering Competition (Programming)',
		tags: ['C++'],
		date: 'Nov 2026',
		icon: Zap,
		featured: true,
		link: { label: 'GitHub', url: 'https://github.com/Ruel-Sinha/wec-programming' },
		text: [
			'The challenge was to power simulated campus buildings at minimal cost given various power sources and random source failures.',
        'Three teammates and I collaborated effectively in order to combine our ideas and modules into a solution under the 7-hour time limit.',
			'I wrote an algorithm which predicts the energy demand in the following hour using linear models. Using binomial probabilities, it then calculates the chance that the given battery will be needed and charges it accordingly.',
		],
	},
	{
		title: 'Spinning Ball Trajectory Paper',
		tags: ['Multivariable calculus', 'Differential equations'],
		date: 'Jan 2026',
		icon: Sigma,  // integral icon (before, it was created manually)
		equation: true,
		link: { label: 'Paper', url: '/assets/projects/table-tennis-trajectory.pdf' },
		text: [
			'A partner and I tracked and modeled the trajectory of a spinning ping pong ball; sounds simple, right?',
        'We decided to compare a simple model with one which accounts for air-resistance and spin-force.',
        'I derived the closed-form solution by reducing the parametric equations to second-order ODEs.',
        'Fitted to the ball’s real trajectory, it matches almost exactly, as opposed to the quadratic model.',
		],
	},
	{
		title: 'Tethered Battle Robot',
		tags: ['Mechanical design'],
		date: 'Jan 2025',
		icon: Bot,
		text: [
			'A robot built for sumo-style battles; it\'s a sheet metal shell around a gearbox with two wheels.',
        'The wheels’ rims are attached to two hinged half-ramps in front. This converts the wheels’ torque into lift, lifting opponents into the air.',
		],
	},
	{
		title: '3D LED Cube',
		tags: ['Arduino', 'C++'],
		date: 'Oct 2024',
		icon: Box,
		text: ['Etched, drilled and soldered a PCB for a 4×4×4 LED cube.\nProgrammed unique light patterns for it in the Arduino IDE.'],
	},
	{
		title: 'Reaction Time Statistics Project',
		tags: ['Statistics'],
		date: 'Jan 2026',
		icon: ChartLine,
		wide: true,
		link: { label: 'Poster', url: '/assets/projects/ruel-stats-project.pdf' },
		text: [
        'A partner and I tested whether students’ reaction times slow down over the school day.',
        'We timed randomly sampled students in the morning and afternoon, then performed a paired t-test on the data.',
        'It is unlikely for there to be no correlation between time of day and reaction time.'
      ],
	},
];

// `icon` is either the name of a logo in public/assets/icons (from devicon, MIT license) or a lucide icon.
// Each language's `code` is shown around the page while it is hovered or dragged:
// `top` and `bottom` in bars at the top and bottom of the screen, `loop` beside the Languages heading.
// It is typed out in that order, and erased backwards.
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
	ap: {
		date: '2025 – 2026',
		logo: '/assets/logos/college_board.png',
		subjects: ['Computer Science A', 'Calculus BC', 'Statistics', 'Physics C: Mechanics', 'Physics C: Electricity & Magnetism'],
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
