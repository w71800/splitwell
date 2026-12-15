import { resolve } from 'path'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  app: {
    head: {
      title: 'Self-Made Splitwise',
      link: [
        {
          rel: 'icon',
          type: 'image/x-icon',
          href: '/auth/logo.png'
        }
      ]
    }
  },
  ssr: false,
  compatibilityDate: '2024-04-03',
  devtools: { enabled: false },
  alias: {
    '@': resolve(__dirname, './')
  },
  css: ['@/assets/global.sass'], // 在每一個頁面中的 head 都引入 global.sass 作為全局樣式
  modules: [
    '@pinia/nuxt',
    '@vueuse/nuxt'
  ],
  vite: {
    css: {
      preprocessorOptions: {
        sass: {
          additionalData: '@use "@/assets/variables.sass" as *\n' // 將每一個 sass 的開頭都引入變數檔案
        }
      }
    }
  },
  routeRules: {
    '/search': { redirect: '/records' }
  },
  nitro: {
    externals: {
      external: ['@libsql/client']
    }
  }
})
