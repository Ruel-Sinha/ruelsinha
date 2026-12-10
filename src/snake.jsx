import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import Multisnake from './components/Multisnake';
import Page from './components/Page';

// The snake game's page, served at /snake/ from snake/index.html.
createRoot(document.getElementById('root')).render(
	<StrictMode>
		<Page page="snake" active="snake">
			<Multisnake />
		</Page>
	</StrictMode>,
);
