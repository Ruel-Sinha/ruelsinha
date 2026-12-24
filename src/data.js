import { Bot, Box, ChartLine, Code, Compass, Cpu, Crosshair, Database, Gamepad2, HeartPulse, Sigma, Vote, Waves, Zap } from 'lucide-react';

export const LINKS = {
	email: 'mailto:ruel.sinha.can@gmail.com',
	github: 'https://github.com/Ruel-Sinha',
	linkedin: 'https://www.linkedin.com/in/ruel-sinha',
	resume: '/assets/Ruel - Resume.pdf',
};

export const EDUCATION = [
	{
		name: 'University of Waterloo',
		url: 'https://uwaterloo.ca/',
		degree: 'Bachelor of Software Engineering (Honours, Co-op)',
		date: 'Sep 2026 – Apr 2031',
		logo: '/assets/logos/University_of_Waterloo_Seal.jpg',
		stats: [
			['96%', '1A average (expected)'],
			['99.67%', 'Admission average'],
			['$2,000', 'President’s Scholarship of Distinction'],
		],
		courses: ['Calculus', 'Linear Algebra', 'Abstract Algebra', 'Programming', 'Software Engineering', 'Data Abstraction', 'Digital Circuits', 'Linear Circuits'],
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
		{ icon: Cpu, title: 'State machine', text: 'Stores the state of the robot using internal code and field position; allocates current to corresponding motors.' },
		{ icon: Crosshair, title: 'Testing and tuning', text: 'Refined odometry and PID through repeated testing down to an end heading error of 5\u00B0.' },
	],
};

export const PROJECTS = [
	{
		id: 'snake',
		short: 'Snake',
		title: 'Multiplayer Snake',
		tags: ['C++', 'Emscripten', 'Python', 'Tkinter'],
		date: 'Apr 2025 / Dec 2026',
		icon: Gamepad2,
		demo: 'snake',
		links: [{ label: 'Source', url: 'https://github.com/Ruel-Sinha/ruelsinha/blob/main/snake/multisnake.cpp' }],
		text: [
			'A classic game of snake with a twist! There are now two players competing against each other. ',
      'The game was first programmed in Python using Tkinter, then ported to C++ and refactored. I used Emscripten to compile it into WebAssembly, so you can play it on this website.',
      'The snakes here are implemented as dynamically allocated linked lists rather than vectors so I can store position data more conveniently. To be more efficient, only updated cells are passed to React every frame.'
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
			'The Waterloo Engineering Competition took place over 7 hours. Three teammates and I were tasked with building a controller that supplies simulated buildings with energy.',
			'We were given a semi-accurate forecast of random energy source failures. We were also told that energy demand would be highest at noon and given a range for random price fluctuations.',
      'I wrote the program that decides how much to charge the given battery using binomial probability and by predicting future energy demand.',
		],
		how: [
			'Before noon, the program assumes a linear increase of energy demand. The actual energy demand is stored in an array, which is used for the predictions after noon.',
			'Near the end, the target is scaled by the chance that the battery is needed at least once before the end. This is to save on the cost of charging the battery.',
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
			'Modelled the trajectory of a spinning ping pong ball with air resistance and spin-induced (Magnus) force.',
			'I derived a closed-form solution by reducing the system to second-order non-homogeneous ODEs. It closely matches the data tracked by my teammate, where a simple quadratic model does not.',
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
			'A freelance marketplace that I’m developing with a teammate as a full-stack web app.',
			'I designed the software architecture and built the login modals. I’m now working on user profile pages.',
			'I also wrote backend functions that fetch profile data and update user statistics using a Google API.',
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
		text: [
      'Etched, drilled and soldered a PCB for a 4×4×4 LED cube.',
      'Programmed unique light patterns for it in the Arduino IDE.'
    ],
		photo: { src: '/assets/projects/led-cube.jpg', width: 1200, height: 900, alt: 'The LED cube: 64 LEDs soldered into a 4 by 4 by 4 lattice on a blue circuit board, with a USB cable' },
	},
	{
		id: 'robot',
		short: 'Battle Robot',
		title: 'Tethered Battle Robot',
		tags: ['Mechanical design'],
		date: 'Jan 2025',
		icon: Bot,
		demo: 'robot',
		text: [
			'A robot built for sumo-style battles; it\'s a sheet metal shell around a gearbox with two wheels.',
        'The wheels’ rims are attached to two hinged half-ramps in front. This converts the wheels’ torque into lift, lifting opponents into the air.',
		],
		photo: { src: '/assets/projects/battle-robot.jpg', width: 1200, height: 900, alt: 'The battle robot from above: a black sheet metal body on two wooden wheels, with black ramps along the front and a ribbon cable running off to its control board', caption: 'The ribbon cable runs to its control board.' },
	},
	{
		id: 'reaction',
		short: 'Stats Project',
		title: 'Reaction Time Statistics Project',
		tags: ['Statistics'],
		date: 'Jan 2026',
		icon: ChartLine,
		demo: 'reaction',
		links: [{ label: 'Poster', url: '/assets/projects/ruel-stats-project.pdf' }],
		text: [
			'A teammate and I tested whether students’ reaction times slow down over the school day.',
			'My teammate timed randomly sampled students in the morning and afternoon. I ran a paired t-test on the data and made the poster.',
			'On average, students were 30.3 ms slower in the afternoon. Since p = 0.00062, we reject the null hypothesis: there is strong evidence that students react more slowly in the afternoon.',
		],
	},
];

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
		{ name: 'Emscripten', icon: 'emscripten' },
		{ name: 'SSH (PuTTY)', icon: 'putty' },
		{ name: 'PROS', icon: 'pros' },
		{ name: 'Arduino', icon: 'arduino' },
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
			detail: 'University of Waterloo.',
			value: '$2,000',
			date: 'Sep 2026',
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
				result: 'Rank 8',
				contest: 'Fryer Contest',
				year: '2023',
				detail: 'Score: 39/40  \u00B7 5,500+ contestants',
				url: 'https://cemc.uwaterloo.ca/sites/default/files/documents/2023/2023FGHResults.pdf',
			},
			{
				result: 'Top 150',
				contest: 'Cayley Contest',
				year: '2024',
				detail: 'Score: 142/150  \u00B7 17,998 contestants',
				url: 'https://cemc.uwaterloo.ca/sites/default/files/documents/2024/2024CayleyResults.pdf',
			},
			{
				result: 'Top 300',
				contest: 'Fermat Contest',
				year: '2025',
				detail: 'Score: 138/150  \u00B7 16,065 contestants',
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
	},
	music: {
		items: [
			{ name: 'BC Provincial Honour Orchestra', detail: '2024, 2025' },
			{ name: 'Piano', detail: 'RCM Level 6' },
			{ name: 'Principal Trombonist', detail: 'School jazz band' },
		],
    compositions: "I also like to compose classical-style music:"
	},
};

export const MUSIC = {
	videos: [
		{ id: 'pan-Vk-0ans', title: 'String Quartet No. 1 in A-flat major' },
		{ id: 'o6NpJrgMbcg', title: 'Sonata for Violin and Piano in A minor' },
		{ id: 'Eeb-roGxVk4', title: 'Piano Scherzo No. 1 in C minor' },
	]
};
