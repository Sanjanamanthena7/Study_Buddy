module.exports = {
  plugins: [
    // Tailwind v4 changed to a separate PostCSS plugin package
    // make sure to install: npm install -D @tailwindcss/postcss
    require('@tailwindcss/postcss')(),
    require('autoprefixer')(),
  ],
};
