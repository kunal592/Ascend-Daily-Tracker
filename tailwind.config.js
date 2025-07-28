   /** @type {import('tailwindcss').Config} */
   module.exports = {
     content: [
       "./src/**/*.{js,jsx,ts,tsx}", // Look for Tailwind classes in all JS/JSX/TS/TSX files in src/
       "./public/index.html",        // Also check index.html if you have classes there
     ],
     theme: {
       extend: {},
     },
     plugins: [],
   }
   