export default defineNuxtConfig({
    compatibilityDate: '2025-07-15',
    devtools: {enabled: true},
    modules: [
        '@pinia/nuxt',
        '@nuxtjs/color-mode',
        '@nuxtjs/tailwindcss',
        '@element-plus/nuxt'
    ],
    css: [
        '~/assets/tailwind.css'
    ],
    colorMode: {
        classSuffix: '',
        storageKey: 'nuxt-graphic-color-mode',
        fallback: 'light',
        preference: 'system'
    },
    app: {
        head: {
            title: 'Analytics Dashboard',
            meta: [
                {name: 'viewport', content: 'width=device-width, initial-scale=1'},
                {name: 'theme-color', content: '#4F46E5'}
            ]
        }
    },
    nitro: {
        timing: true
    },
    typescript: {
        strict: true,
        typeCheck: false
    }
})
