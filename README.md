# GrossoWe: image and content guide

React + Vite site (HashRouter, Three.js, GSAP, Framer Motion, Lenis). This guide shows **which line to edit to change an image or a piece of content.**

```
npm install      # first time only
npm run dev      # local preview
npm run build    # production build into dist/
```

## 1. Folder layout

```
public/
  fonts/                       Cormorant Garamond (self-hosted)
  images/
    <jar>.avif / .webp / .png  Jar photos + flat label artwork (see section 2)
    gallery/
      <name>-1 ... <name>-4.webp    Full-size lifestyle photos (product-page slideshow)
      sm/<name>-N.webp              900 px copies  (Pantry, Production, Experience, About)
      md/<name>-N.webp              1600 px copies (same pages, large screens)
```

`<name>` is one of: `pistachio`, `almond`, `cashew`, `peanut`, `chocolate`, `coconut`, `walnut`. Each has photos 1 to 4.

**Replacing a photo without touching code:** save your new file with the **same name** (e.g. `almond-2.webp`) in all three places: `gallery/`, `gallery/sm/`, `gallery/md/`. Make `sm` 900 px wide and `md` 1600 px wide.

## 2. Jars and labels (hero slider, pantry grid, carousel, product pages)

File: `src/content/site.js`, the `jars` array (about line 28).

```js
{ id: 'walnut-cream', name: '...', img: '/images/walnut-protein-cream-jar.avif',
  label: '/images/walnut-protein-butter-cream-label.avif', bg: '#e6d3b3', ... }
```

| Field | What it changes |
|---|---|
| `img` | Jar photo (transparent background) |
| `label` | Flat label artwork wrapped on the 3D jar |
| `bg` | Product page background colour |
| `name`, `note`, `use` | Title, short description, "Good with" text |

To add a jar: drop its photo and label in `public/images/`, add an entry here, and add its `productInfo` entry (section 3).

## 3. Per-product details

File: `src/content/site.js`, `productInfo` (about line 66).

| Field | Meaning |
|---|---|
| `gallery: gallery('almond')` | Uses `/images/gallery/almond-1..4.webp`. Use `gallery('almond','jpg')` for other extensions, or write 4 paths by hand |
| `size`, `bestBefore` | Weight and shelf life shown in the Pantry circle |
| `nutrition: nut({...})` | Nutrition table. Keys: Energy, Protein, Carbohydrate, Total sugars, Total fat, Saturated fat, Trans fat, Sodium. Missing ones show `[verify]` |
| `ingredients` | Ingredient list |

Shared defaults (allergens, storage, shelf life, serving ideas, "Per 100 g") are in `productDefaults` just above it.

## 4. Where each page gets its photos

Photos are referenced as `name` + `n`, e.g. `{ name: 'almond', n: 4 }` means `gallery/<sm|md>/almond-4.webp`. Change those two values to swap a photo.

### Product page: slideshow
`productInfo[<id>].gallery` in `src/content/site.js`. Design settings (spread, spacing, autoplay, blur) are at the top of `src/components/WhirlSlideshow.jsx`.

### Pantry page: `src/components/PantryStory.jsx` (lines about 22 to 44)
| Constant | Section |
|---|---|
| `STORY` | "The story behind every jar": 3 alternating rows |
| `TRIO` | Four small cards beside the story |
| `TEXTURE` | "The art of texture": 4 big photos with captions |
| `MOMENTS` | "From our kitchen to your table": 4 photos with captions |
| `<Photo name="walnut" n={1} .../>` (about line 179) | Large expanding photo in the first section |
| `FINALE` | Jars in the burgundy finale (list of jar ids) |
| `TINT` | Background tint per jar in the grid |

The "Explore our pantry" grid uses each jar's `img` and `label` from section 2.

### Production, Experience, About, Contact: `src/components/EditorialPages.jsx`
| Page | Where |
|---|---|
| Production hero | `photo={{ name: 'almond', n: 4 ...}}` on the first `<Hero>` |
| Production crop rows | `CROP_PHOTOS` (about line 117): `Pistachio: ['pistachio', 2]`, etc. |
| Experience hero | `photo={{ name: 'pistachio', n: 4 ...}}` |
| Experience mosaic | the three `<Photo name=... n=...>` lines in `e-mosaic` |
| About hero | `photo={{ name: 'walnut', n: 3 ...}}` |
| About pair | the two `<Photo>` lines inside `e-duo` |
| Contact | no photo (text hero) |

### Home hero and intro
Uses the jar `img` and `label` from section 2. No separate photo.

### "Discover other products" carousel
`src/components/CinematicCarousel.jsx`: the `CAROUSEL` settings object at the top (size, spacing, glow, autoplay). Each jar can have an optional `video` path that plays behind its card.

## 5. Text content

File: `src/content/site.js`

| Export | Used for |
|---|---|
| `site` | Name, email, phone, address, map coordinates, social links, about text |
| `crops` | Production: the four crop texts |
| `farmIntro` | Production intro paragraph |
| `processSteps` | Production: "How a jar is made" steps |
| `visits` | Experience: list of visit activities |
| `brandStory`, `farmHistory` | About page pillars and timeline |

Anything in `[square brackets]` is a placeholder. Replace it and remove the brackets.

## 6. Colours and fonts

| Item | Where |
|---|---|
| Site background (sand `#e6d3b3`) | `src/index.css`, jar `bg` in `site.js` |
| Footer colour `#b4541e` | `src/components/Footer.css` |
| Editorial pages (Production, Experience, About, Contact) | variables at the top of `src/components/EditorialPages.css` (`--sand`, `--ink`, `--green`) |
| Pantry page | variables at the top of `src/components/PantryStory.css` |
| Logo wordmark font (Lobster) | `src/components/Header.css` |

## 7. Browser tab icon and social image

In the project's `index.html`: remove `<link rel="icon">` and `<link rel="apple-touch-icon">` for no icon (add `<link rel="icon" href="data:," />` to stop browsers asking for `/favicon.ico`). `public/images/og.png` is the link-preview image when sharing.

## 8. Image tips

- Prefer `.webp` or `.avif`. Keep gallery photos under about 300 KB each (`sm`) and 700 KB (`md`).
- Jar and label images keep a **transparent background**.
- Always keep the file names lowercase with no spaces.
- After changing a file with the same name, hard-refresh (Ctrl+Shift+R) because browsers cache images.