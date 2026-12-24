import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import tailwindcss from '@tailwindcss/vite'

// Configure Vite to transform JSX and compile Tailwind CSS utilities/plugins.
export default defineConfig({
  plugins: [react(), tailwindcss(),],
})
