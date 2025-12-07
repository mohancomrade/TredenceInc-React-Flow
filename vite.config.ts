import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

// API Base URL
export const API_BASE_URL = "https://69350ecafa8e704dafbcc562.mockapi.io/api/v1"

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  environments: {
    api: API_BASE_URL
  } as any
})
