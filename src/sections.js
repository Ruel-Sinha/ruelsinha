import About from './components/About';
import Awards from './components/Awards';
import Education from './components/Education';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Skills from './components/Skills';
import Work from './components/Work';

// The main page, in order: the engineering first. The id is a section's URL hash (#projects).
export const SECTIONS = [
	{ id: 'about', title: 'About', Component: About },
	{ id: 'experience', title: 'Experience', Component: Experience },
	{ id: 'projects', title: 'Projects', Component: Projects },
	{ id: 'awards', title: 'Awards', Component: Awards },
	{ id: 'education', title: 'Education', Component: Education },
	{ id: 'skills', title: 'Skills', Component: Skills },
	{ id: 'work', title: 'Work and Volunteering', Component: Work },
];

// The header's tabs for the main page. A tab scrolls to its first section
// and is highlighted while any of its sections is being read.
// The header adds the Music page and the resume after these (see components/Header.jsx).
export const TABS = [
	{ label: 'Experience', sections: ['experience'] },
	{ label: 'Projects', sections: ['projects'] },
	{ label: 'Awards', sections: ['awards'] },
	{ label: 'Education', sections: ['education', 'skills', 'work'] },
];
