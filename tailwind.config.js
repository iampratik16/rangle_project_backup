/** @type {import('tailwindcss').Config} */
export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ivory:   { 50:'#FBF5EA', 100:'#F6EDD8', 200:'#EEDFBF', 300:'#E3CDA1' },
        saffron: { 300:'#F5C36B', 400:'#ECA849', 500:'#E08A2A', 600:'#C06E15', 700:'#8F4F0C' },
        dawn:    { 300:'#F28C6A', 400:'#E76A45', 500:'#D84A28', 600:'#B5331A', 700:'#842312' },
        gold:    { 300:'#F2D37A', 400:'#E6B740', 500:'#C9932A', 600:'#9A6E1C' },
        ink:     { 400:'#B39B7C', 500:'#8F7354', 600:'#6B4E35', 700:'#473120', 800:'#2B1C11', 900:'#1A0F08' },
        success: { 100:'#E3EFD8', 500:'#4C8B3A' },
        danger:  { 100:'#F7DBD3', 500:'#C8371B' },
        border1: '#E8DABD',
        border2: '#D7C199',
      },
      fontFamily: {
        display: ['Fraunces', 'Georgia', 'serif'],
        ui:      ['"Inter Tight"', 'Inter', 'system-ui', 'sans-serif'],
        mono:    ['"JetBrains Mono"', 'ui-monospace', 'monospace'],
      },
      borderRadius: { md:'10px', lg:'14px', xl:'20px' },
      boxShadow: {
        sm: '0 2px 6px rgba(70,38,15,0.08), 0 1px 2px rgba(70,38,15,0.06)',
        md: '0 6px 18px rgba(70,38,15,0.10), 0 2px 6px rgba(70,38,15,0.06)',
      },
    },
  },
  plugins: [],
}
