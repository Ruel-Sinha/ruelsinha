import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// The main page (index.html) and the snake game's and music pages (snake/index.html and music/index.html, served at /snake/ and /music/).
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      input: {
        main: 'index.html',
        snake: 'snake/index.html',
        music: 'music/index.html',
      },
    },
  },
})
