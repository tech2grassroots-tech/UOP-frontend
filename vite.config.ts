import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { realpathSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

// The project folder with its real letter case. Windows paths ignore case, but
// Vite and Rolldown do not: started from "...\desktop\..." when the folder is
// "Desktop", the dev server pre-bundled React twice and every hook failed
// ("Invalid hook call"), leaving a blank page. Using the real path makes the
// spelling in the terminal irrelevant.
const root = realpathSync.native(dirname(fileURLToPath(import.meta.url)))

export default defineConfig({
  root,
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: {
      '@': join(root, 'src'),
    },
  },
})
