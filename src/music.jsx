import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import Music from './components/Music';
import Page from './components/Page';

// The music page, served at /music/ from music/index.html.
createRoot(document.getElementById('root')).render(
	<StrictMode>
		<Page page="music" active="music">
			<Music />
		</Page>
	</StrictMode>,
);
