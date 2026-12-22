import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  resolve: {
    alias: {
      '@': resolve(__dirname, './')
    },
  },
  css: {
    preprocessorOptions: {
      sass: {
        additionalData: (source: string, filename: string) => {
          if (filename.includes('variables.sass')) return source
          return `@use "@/assets/variables.sass" as *\n${source}`
        }
      }
    }
  },
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: './vitest.setup.ts',
  },
})
