# BookHaus — Independent Bookshop, Berlin (Premium Rebuild)

Roman Urdu guide: ye 80-websites project ki website number 18 hai, premium standard
(`../PREMIUM-STANDARD.md`) par dobara banayi gayi hai. Browser mein `index.html` kholo
ya folder ko kisi static server se chalao.

## Kya kya hai
- **Pinned scroll-zoom hero:** full-screen asal bookshop tasveer, scroll par camera zoom,
  headline fade, ek primary CTA.
- **Mixed typography:** Archivo heavy display + Playfair italic serif, gehra ink base,
  cream text, sirf ek brass accent rang. Emoji bilkul nahi.
- **Book Bundle Builder (interactive core):** genre chuno (Fiction / History / Children /
  Poetry), bundle size 3, 5 ya 8, books add karne par shelf visual asal spines se bharta hai,
  live total EUR mein, 5 ya zyada books par 10% discount, helper text halat ke hisab se badalta hai.
  Shelf full honay par WhatsApp order button active hota hai.
- **Staff Picks rail:** baray cards, drag + arrows, genre filter (All/Fiction/History/Children/Poetry),
  Add to basket.
- **Basket drawer:** quantity steppers (+/−), live total, nav badge, toast notifications.
- Marquee strip, sticky nav (scroll par shrink/blur), scroll reveal, bara typographic footer,
  mobile responsive, reduced-motion support.
- **Visit form:** naam/date/time ke saath live summary, WhatsApp par bhejta hai; note saaf hai
  ke confirm shop karegi.

## Order / contact
- WhatsApp order: 923012481127 (bundle, basket aur visit teeno isi number par jatay hain)
- Footer email: aibcsuleman2105@gmail.com
- Sab prices **demo prices** hain, page par label laga hai. Book titles/authors bhi demo hain,
  is liye un ke covers CSS se banaye gaye hain (ghalat tasveer istemal nahi ki).

## Tasveerein
`assets/` mein 8 asal tasveerein hain (hero, interior, berlin, children, poetry, spines,
stack, openbook), image-search se download-safe preflight karke compress ki gayi hain
(har ek ~300KB se kam).

## Files
- `index.html` — page structure
- `styles.css` — design system
- `app.js` — bundle builder, rail, basket, drawer, form logic
- `assets/` — tasveerein

## Limits
- Ye front-end demo hai: koi backend, login ya online payment nahi. Order WhatsApp message
  ki surat mein jata hai, confirm shop ko karna hoga.
- Basket/bundle page refresh par reset ho jatay hain (localStorage istemal nahi kiya).
