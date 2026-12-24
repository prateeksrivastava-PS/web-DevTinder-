import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// Vite build configuration for React and Tailwind CSS.
export default defineConfig({
  plugins: [react(), tailwindcss(),],
})
