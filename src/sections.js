import About from './components/About';
import Awards from './components/Awards';
import DesignTeam from './components/DesignTeam';
import Education from './components/Education';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Skills from './components/Skills';

// The main page, in order: the strongest work first. `label` gives a section a header tab; the id is its URL hash (#projects).
// The header also links to the separate pages (see PAGES in components/Header.jsx).
export const SECTIONS = [
	{ id: 'about', label: 'About', title: 'About', Component: About },
	{ id: 'design-team', title: 'Design Team', Component: DesignTeam },
	{ id: 'projects', label: 'Projects', title: 'Projects', Component: Projects },
	{ id: 'education', label: 'Education', title: 'Education', Component: Education },
	{ id: 'awards', label: 'Awards', title: 'Contests, Exams & Awards', Component: Awards },
	{ id: 'skills', label: 'Skills', title: 'Skills', Component: Skills },
	{ id: 'experience', label: 'Experience', title: 'Experience', Component: Experience },
];
