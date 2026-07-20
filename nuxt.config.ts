import { defineNuxtConfig } from 'nuxt/config'
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },
   modules: [
    'vuetify-nuxt-module',
    '@nuxtjs/i18n',
      '@pinia/nuxt'
  ],
   vuetify: {
    moduleOptions: {
     
    },
    vuetifyOptions: {
      theme: {
        defaultTheme: 'dark'}
      }
    },
  i18n: {
    defaultLocale: 'pl',
    strategy: 'no_prefix',
    langDir: 'locales',
    locales: [
      { code: 'pl', language: 'pl-PL', file: 'pl.json', name: 'Polski' },
      { code: 'en', language: 'en-US', file: 'en.json', name: 'English' }
    ]
  }
})
