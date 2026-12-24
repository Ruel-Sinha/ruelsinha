# ruelsinha.com

My personal website: projects, experience, resume, a playable two-player Snake game and a music page.

![Home page](docs/screenshot.jpg)

## Stack

- Vite, React and Tailwind CSS
- framer-motion for the section animations, lucide-react for icons
- Snake: C++ compiled to WebAssembly with Emscripten

## Layout

- `src/data.js`: all the page content (links, education, projects, skills, experience, awards, music)
- `src/components/`: one component per section (About, Experience, Projects, Awards, Education, Skills, Work, Music, Header, Footer). `Section.jsx` holds what they share: one page width (`WIDTH`) and one card grid (`SPLIT`: text on the left, a demo or a photo on the right, and "How it works" across the whole card under them), and the fold that "How it works" opens (`FoldButton`, `Fold`, with its state in `src/useFold.js`)
- `src/components/demos/`: the demos on the project cards, and the Snake game at the top of the page, each beside the data it uses. `Frame.jsx` is the frame they share (with tabs when a demo has more than one view), and `shared.js` their colours and whose turn it is to move: only the demo nearest the middle of the screen runs
  - `microgridController.js`: the microgrid battery-charging rule from `charge_battery.cpp`, in JavaScript for its demo
  - `ledFrames.js`: the LED cube's pattern table, copied from its Arduino sketch
  - `trajectoryData.js`: the trajectory paper's tracked points, read off its Figure 1
  - `reactionData.js`: the reaction-time project's 30 pairs of times, copied from the table on its poster
- `src/sections.js`: the order of the home page's sections, and the header's tabs
- `src/nav.js`: links to a section (`#projects`) or a project card (`#snake`), and scrolling to them
- `snake/multisnake.cpp`: the Snake game in C++
- `snake/index.html` and `music/index.html`: the separate pages served at `/snake/` and `/music/`
- `public/assets/`: resume PDF, logos, icons and project files

## Run it locally

Needs Node.js 20 or later.

```
npm install
npm run dev
```

`npm run build` writes the site to `dist/`. `npm run preview` serves that build.

The build has two steps. `vite build` bundles the site, then `scripts/prerender.js` renders the home and Music pages to HTML and writes that copy into `dist/index.html` and `dist/music/index.html`. Link previews, search tools and browsers without JavaScript read the copy. Browsers with JavaScript never show it: React draws the page as usual.

## How the Snake build works

The game logic is in `snake/multisnake.cpp`. It uses Embind (`EMSCRIPTEN_BINDINGS`) to expose `play`, `loop`, `handleEvent`, `getState` and a few other functions to JavaScript.

With the Emscripten SDK installed and on the path:

```
npm run build:snake
```

This runs `em++` with `-sMODULARIZE -sEXPORT_ES6 -sSINGLE_FILE` and writes `snake/build/multisnake.js`, an ES module with the WebAssembly embedded in it. `src/components/Multisnake.jsx` imports that module, calls it each tick and draws the grid with React. `src/components/demos/SnakeLive.jsx` runs the same module on the home page, with two simple bots pressing the keys, and can slow a move down to draw it one cell at a time, in the order the C++ sends the cells. The built file is committed, so the site builds without Emscripten unless you change the C++.
