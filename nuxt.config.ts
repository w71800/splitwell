import { resolve } from 'path'
import { brandName, brandTagline, siteUrl } from './utils/brand'
import pkg from './package.json'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  app: {
    head: {
      title: brandName,
      htmlAttrs: { lang: 'zh-Hant' },
      meta: [
        // Android 會遵守；iOS Safari 會忽略 user-scalable／maximum-scale，實際封鎖另靠 CSS 與手勢攔截。
        { name: 'viewport', content: 'width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no' },
        { name: 'theme-color', content: '#527D70' },
        { name: 'apple-mobile-web-app-capable', content: 'yes' },
        { name: 'apple-mobile-web-app-title', content: brandName },
        { name: 'description', content: brandTagline },
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: brandName },
        { property: 'og:title', content: brandName },
        { property: 'og:description', content: brandTagline },
        { property: 'og:url', content: siteUrl },
        { property: 'og:locale', content: 'zh_TW' },
        { property: 'og:image', content: `${siteUrl}/og-image.png` },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { property: 'og:image:alt', content: `${brandName}｜${brandTagline}` },
        { name: 'twitter:card', content: 'summary_large_image' }
      ],
      link: [
        { rel: 'icon', href: '/favicon.ico?v=a3-2', sizes: '16x16 32x32 48x48' },
        { rel: 'icon', href: '/favicon.svg?v=a3-2', type: 'image/svg+xml', sizes: 'any' },
        { rel: 'apple-touch-icon', sizes: '180x180', href: '/apple-touch-icon.png?v=a3-2' },
        { rel: 'manifest', href: '/site.webmanifest?v=a3-2' }
      ]
    }
  },
  ssr: false,
  runtimeConfig: {
    public: {
      appVersion: pkg.version
    }
  },
  compatibilityDate: '2024-04-03',
  // Keep `nuxt build` / `nuxt generate` from overwriting the running dev server's `.nuxt`.
  buildDir: process.argv.includes('build') || process.argv.includes('generate')
    ? 'node_modules/.cache/nuxt/.nuxt'
    : '.nuxt',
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
    '/': { redirect: '/records' },
    '/account': { redirect: '/settings' }
  },
  nitro: {
    externals: {
      external: ['@libsql/client']
    }
  }
})
