import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The main page (index.html) and the snake game's page (snake/index.html, served at /snake/).
// The music page (music/index.html) is hidden for now.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        snake: 'snake/index.html',
        // music: 'music/index.html',
      },
    },
  },
})
