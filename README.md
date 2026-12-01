# NOMU — marketing agentligi sayti

"Nomingizni brendga aylantiramiz." Oliy ta'lim va qurilish sohasidagi marketing agentligi uchun landing page.

- Oddiy HTML/CSS/JS (framework yo'q), SEO uchun har bir til alohida tayyor sahifa
- 3 til: o'zbekcha (`/`), ruscha (`/ru/`), inglizcha (`/en/`)
- Three.js bilan 3D neon logotip, chizilib chiqadigan grafikalar, scroll animatsiyalari

## Tuzilishi

| Fayl / papka | Vazifasi |
|---|---|
| `src/template.html` | Sahifa tuzilishi (bitta shablon) |
| `src/i18n/uz.json`, `ru.json`, `en.json` | Barcha matnlar va tarjimalar |
| `build.mjs` | Shablondan 3 til sahifasini, `sitemap.xml` va `robots.txt` ni yaratadi |
| `index.html`, `ru/`, `en/` | Yaratilgan tayyor sahifalar (qo'lda tahrirlamang) |
| `styles.css`, `main.js` | Dizayn, animatsiyalar va 3D |

## Matnni o'zgartirish

1. `src/i18n/*.json` yoki `src/template.html` ni tahrirlang.
2. Sahifalarni qayta yarating (Node.js 18+ kerak):

```bash
node build.mjs
```

## Lokal ko'rish

Sahifalar server orqali ochilishi kerak (3D va til havolalari uchun):

```bash
python -m http.server 5173
```

Keyin brauzerda `http://localhost:5173` ni oching.

## Ishga tushirishdan oldin

- `build.mjs` dagi `SITE` (`https://example.com/`) ni haqiqiy domenga almashtirib, `node build.mjs` ni ishga tushiring
- Telefon raqamni (`+998 90 000 00 00`) almashtiring
- `og-image.jpg` (1200×630) va `logo.png` ni sayt ildiziga qo'shing
- Ariza formasini Telegram bot yoki backend'ga ulang (`main.js`, `lead-form`)
- Mijozlar logotiplarini qo'shing (`src/template.html`, `.client` kataklari)

## Xostingga joylash

`index.html`, `ru/`, `en/`, `styles.css`, `main.js`, `robots.txt`, `sitemap.xml` fayllarini saytning ildiz papkasiga yuklang. GitHub Pages, Netlify, Vercel yoki istalgan oddiy hostingda ishlaydi.
