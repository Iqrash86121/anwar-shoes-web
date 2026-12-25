# Anwar Shoes Website
1. `npm install`
2. `.env.example` ko `.env` me copy karein aur URL + WhatsApp number likhein
3. Logo: `public/logo-mark.png` (header), `public/logo-full.png` (footer), `public/logo.png` (link share karne par). Naam aur text `src/config.js` me, rang `src/index.css` ke `:root` me
4. `npm run dev`  |  deploy ke liye `npm run build`

## Backend me 1 zaroori fix (productRoutes.js, /public route)
`.select("name category sizes color images ...")` me `color` ki jagah `colors` aur `gender` add karein:
`.select("name gender category sizes colors images sellingPrice stockQuantity description")`
Aur backend `app.js` me `app.use(cors())` hona chahiye.

## Pages
/ (Home), /shop (filters + sort), /product/:id, /contact
When deploying, enable SPA fallback (Vercel: automatic for Vite; Netlify: add public/_redirects with `/* /index.html 200`).
