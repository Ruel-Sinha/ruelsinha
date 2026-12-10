import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import './index.css';
import Page from './components/Page';

// The music page, served at /music/ from music/index.html. Empty for now.
createRoot(document.getElementById('root')).render(
	<StrictMode>
		<Page page="music" active="music">
			<section className="mx-auto w-full max-w-4xl px-4 py-14">
				<h1 className="text-3xl font-bold sm:text-4xl">Music</h1>
			</section>
		</Page>
	</StrictMode>,
);
