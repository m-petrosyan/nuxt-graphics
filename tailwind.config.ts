import type { Config } from 'tailwindcss'

export default <Partial<Config>>{
  content: [
    './components/**/*.{vue,js,ts}',
    './layouts/**/*.vue',
    './pages/**/*.vue',
    './plugins/**/*.{js,ts}',
    './app.vue'
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: '#6366F1',
          accent: '#8B5CF6',
          info: '#0EA5E9'
        }
      }
    }
  },
  darkMode: 'class'
}


