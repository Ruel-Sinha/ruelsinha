import About from './components/About';
import Awards from './components/Awards';
import DesignTeam from './components/DesignTeam';
import Education from './components/Education';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Skills from './components/Skills';

// The main page, in order: the strongest work first. The id is a section's URL hash (#projects).
export const SECTIONS = [
	{ id: 'about', title: 'About', Component: About },
	{ id: 'design-team', title: 'Design Team', Component: DesignTeam },
	{ id: 'projects', title: 'Projects', Component: Projects },
	{ id: 'education', title: 'Education', Component: Education },
	{ id: 'skills', title: 'Skills', Component: Skills },
	{ id: 'awards', title: 'Contests, Exams & Awards', Component: Awards },
	{ id: 'experience', title: 'Experience', Component: Experience },
];

// The header's tabs for the main page. A tab scrolls to its first section
// and is highlighted while any of its sections is being read.
// The header adds the Music page and the resume after these (see components/Header.jsx).
export const TABS = [
	{ label: 'Work', sections: ['design-team', 'projects'] },
	{ label: 'About', sections: ['education', 'skills', 'awards', 'experience'] },
];
