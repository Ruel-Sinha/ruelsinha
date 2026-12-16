// Runs after `vite build` (see "build" in package.json).
//
// The site is drawn by React in the browser, so the built HTML files hold an empty <div id="root">.
// Anything that reads a page without running JavaScript (link previews, search and screening tools,
// a browser with scripts off) gets a blank page.
//
// This script renders each page to HTML once, here, and writes that copy into the built file.
// Browsers that run JavaScript never show the copy (see `data-prerendered` in src/index.css):
// React draws the page exactly as before.
import { readFile, writeFile } from 'node:fs/promises';
import { createServer } from 'vite';

const ROOT = '<div id="root"></div>';

// Vite loads src/prerender.jsx for Node, with the same JSX and imports as the site itself.
const vite = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });

try {
	const { FILES, render } = await vite.ssrLoadModule('/src/prerender.jsx');

	for (const file of FILES) {
		const path = `dist/${file}`;
		const html = await readFile(path, 'utf8');
		if (!html.includes(ROOT)) throw new Error(`${path} has no ${ROOT} to fill`);
		await writeFile(path, html.replace(ROOT, () => `<div id="root"><div data-prerendered>${render(file)}</div></div>`));
		console.log(`prerendered ${path}`);
	}
} finally {
	await vite.close();
}
