import { renderToStaticMarkup } from 'react-dom/server';
import App from './App';
import Music from './components/Music';
import Page from './components/Page';

// Used only at build time, by scripts/prerender.js: the pages to write into their built HTML files, by file.
// They match main.jsx and music.jsx. The Snake page is left out: it is a game, so it needs JavaScript anyway.
const PAGES = {
	'index.html': <App />,
	'music/index.html': (
		<Page page="music" active="music">
			<Music />
		</Page>
	),
};

export const FILES = Object.keys(PAGES);

// eslint-disable-next-line react-refresh/only-export-components -- not part of the browser bundle, so fast refresh does not apply
export const render = (file) => renderToStaticMarkup(PAGES[file]);
