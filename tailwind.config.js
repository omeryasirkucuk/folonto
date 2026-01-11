/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Vurgu (Accent) - Muted Orange - Sadece "Satın Al" veya "Kritik Buton" için
        accent: {
          DEFAULT: '#F97316',
          dark: '#EA580C',
          light: '#FB923C',
        },
        // Ana Marka Rengi - Deep Teal - Menüler ve ikonlar için
        brand: {
          DEFAULT: '#0D9488',
          dark: '#0F766E',
          light: '#14B8A6',
        },
        // İkincil Renk - Soft Gray - Arka plan kartları
        secondary: {
          DEFAULT: '#F1F5F9',
          dark: '#E2E8F0',
          light: '#F8FAFC',
        },
        // Metin Rengi - Deep Slate
        text: {
          DEFAULT: '#1E293B',
          light: '#334155',
          muted: '#64748B',
        },
        // Highlight - Yumuşak Sarı - Önemli ipucu kutuları
        highlight: {
          DEFAULT: '#FEF3C7',
          dark: '#FDE68A',
        },
        // Geriye dönük uyumluluk için eski isimler
        sahibinden: {
          yellow: '#F97316', // Accent rengi
          'yellow-dark': '#EA580C',
          blue: '#0D9488', // Brand rengi
          'blue-dark': '#0D9488',
          'blue-darker': '#1E293B', // Text rengi
        },
        primary: {
          DEFAULT: '#0D9488', // Brand rengi
          dark: '#0F766E',
          light: '#14B8A6',
        },
        heading: {
          DEFAULT: '#1E293B', // Text rengi
          light: '#334155',
        },
      },
    },
  },
  plugins: [],
}

