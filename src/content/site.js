export const site = {
  name: 'Grossowe',
  about:
    'Grossowe is a family farm and kitchen. We grow pistachios, almonds, cashews and peanuts, and turn what we harvest into small-batch protein creams. [Replace with your own story.]',
  email: 'hello@grossowe.example',
  phone: '+91 00000 00000',
  shopUrl: '#', // TODO: put your real online-shop URL here
  address: '123 Green Valley Road, Bengaluru - 560001, India', // TODO: real address
  // TODO: real farm coordinates (lat, lon) for the map
  map: { lat: 12.9716, lon: 77.5946 },
  // TODO: real social profile URLs
  social: [
    { name: 'Instagram', url: 'https://instagram.com/grossowe' },
    { name: 'Facebook', url: 'https://facebook.com/grossowe' },
    { name: 'YouTube', url: 'https://youtube.com/@grossowe' },
  ],
}

// ---- CREAMS ---------------------------------------------------------------
// Every cream on the site (hero slider, home carousel, pantry grid, product pages)
// is generated from this list. To add a new cream:
//   1. Put its jar photo and its label in /public/images/
//   2. Copy the template below, fill it in, and paste it into the list.
// Template:
//   { id: 'almond-cream', name: 'Almond Cream', note: 'Smooth, rich and nutty.',
//     use: 'Toast, waffles, smoothies', bg: '#f1e2cc',
//     img: '/images/Almond-jar.png', label: '/images/Almond-Cream-Label.png' },
export const jars = [
  { id: 'pistachio-cream', name: 'Pistachio protein Cream', note: 'A rich, smooth spread made from carefully selected pistachios.', 
    use: 'Bread, pancakes, waffles, smoothies', bg: '#e6d3b3', img: '/images/Pistachio-jar.webp', label: '/images/Pistachio-Cream-Label.webp' },
  { id: 'peanut-cream', name: 'Peanut protein Cream', note: 'A rich, smooth spread made from carefully selected peanuts.', use: 'Bread, pancakes, waffles, smoothies', bg: '#e6d3b3', img: '/images/Peanut-Butter-Jar.webp', label: '/images/peanut_butter_label.avif' },
  { id: 'chocolate-cream', name: 'Chocolate protein cream', note: 'A rich, smooth spread made from carefully selected cocoa and nuts.', use: 'Bread, pancakes, waffles, smoothies', bg: '#e6d3b3', img: '/images/chocolate-protein-cream-jar.avif', label: '/images/chocolate-protein-cream-label.avif' },
  { id: 'cashew-cream', name: 'Cashew Protein Butter Cream', note: 'A rich, smooth spread made from carefully selected cashews.', use: 'Bread, pancakes, waffles, smoothies', bg: '#e6d3b3', img: '/images/Cashew-butter-jar.webp', label: '/images/cashew-label.avif' },
  { id: 'coconut-cream', name: 'Coconut Protein Cream', note: 'A rich, smooth spread made from carefully selected coconut.', use: 'Bread, pancakes, waffles, smoothies', bg: '#e6d3b3', img: '/images/coconut-protein-cream-jar.avif', label: '/images/coconut-cream-label.avif' },
  { id: 'walnut-cream', name: 'Walnut Protein Butter Cream', note: 'A rich, smooth spread made from carefully selected walnuts.', use: 'Bread, pancakes, waffles, smoothies', bg: '#e6d3b3', img: '/images/walnut-protein-cream-jar.avif', label: '/images/walnut-protein-butter-cream-label.avif' },
  { id: 'almond-cream', name: 'Almond Protein Butter Cream', note: 'A rich, smooth spread made from carefully selected almonds.', use: 'Bread, pancakes, waffles, smoothies', bg: '#e6d3b3', img: '/images/almond_cream_jar.avif', label: '/images/almond_cream_label.avif' },
  
]

// Nutrition table, same rows as the jar label (per 100 g). Fill each product's real values in productInfo below,
// e.g. nut({ Energy: '620 kcal', Protein: '24 g' }). Anything not filled in shows "[verify]" until confirmed.
const NUTRIENTS = ['Energy', 'Protein', 'Carbohydrate', 'Total sugars', 'Total fat', 'Saturated fat', 'Trans fat', 'Sodium']
const nut = (vals = {}) => NUTRIENTS.map((k) => [k, vals[k] ?? '[verify]'])

// ---- PRODUCT DETAIL -------------------------------------------------------
// Shared placeholders: replace with real label data before launch.
export const productDefaults = {
  // Your own gallery photos (up to 4), shown on every product page. Example:
  // gallery: ['/images/gallery-1.jpg', '/images/gallery-2.jpg', '/images/gallery-3.jpg', '/images/gallery-4.jpg'],
  // For different photos per product, put `gallery: [...]` in that product's entry in productInfo below.
  gallery: ['/images/gallery/pistachio-1.webp','/images/gallery/pistachio-2.webp','/images/gallery/pistachio-3.webp', '/images/gallery/pistachio-4.webp' ], // leave empty: each product has its own photos in productInfo below
  allergens: '[Confirm allergens, e.g. contains nuts. May contain traces of other nuts.]',
  weights: ['[200 g]', '[350 g]'],
  storage: '[Store in a cool, dry place. Refrigeration not required. Stir if oil separates. Best within 3 months of opening.]',
  shelfLife: '[12 months unopened]',
  nutrition: nut(),
  nutritionBasis: 'Per 100 g',
  serving: ['On warm toast', 'Swirled into porridge', 'Between pancake layers', 'Blended into a smoothie'],
}
// Optional per-cream overrides, keyed by jar id (e.g. ingredients: ['Pistachios', 'Sea salt']).
// Each product's own gallery photos: put files in public/images/gallery/ named <name>-1 ... <name>-4.
// Photos that don't exist yet are skipped, so a product with no files keeps the default panels.
// Your photos are .webp, so that is the default extension. For .jpg or .png change 'webp' below.
const gallery = (name, ext = 'webp') => [1, 2, 3, 4].map((n) => `/images/gallery/${name}-${n}.${ext}`)

export const productInfo = {
  'pistachio-cream': { size: '200 g', bestBefore: '[12 months]', nutrition: nut({ Energy: '585 kcal', 'Protein': '12.0 g', 'Carbohydrate': '32.0 g', 'Total sugars': '29.0 g', 'Total fat': '44.0 g', 'Saturated fat': '6.0 g', 'Trans fat': '0 g', 'Sodium': '60 mg' }), gallery: gallery('pistachio'), ingredients: ['[Pistachios]', '[Sea salt]'] },
  'peanut-cream': { size: '200 g', bestBefore: '[12 months]', nutrition: nut(), gallery: gallery('peanut'), ingredients: ['[Roasted peanuts]', '[Sea salt]'] },
  'chocolate-cream': { size: '200 g', bestBefore: '[12 months]', nutrition: nut({ Energy: '562 kcal', 'Protein': '22.0 g', 'Carbohydrate': '38.0 g', 'Total sugars': '30.0 g', 'Total fat': '35.0 g', 'Saturated fat': '9.5 g', 'Trans fat': '0 g', 'Sodium': '65 mg' }), gallery: gallery('chocolate'), ingredients: ['[Cocoa]', '[Nuts]', '[Sweetener]'] },
  'cashew-cream': { size: '200 g', bestBefore: '[12 months]', nutrition: nut({ Energy: '568 kcal', 'Protein': '22.0 g', 'Carbohydrate': '34.0 g', 'Total sugars': '24.0 g', 'Total fat': '38.0 g', 'Saturated fat': '8.0 g', 'Trans fat': '0 g', 'Sodium': '72 mg' }), gallery: gallery('cashew'), ingredients: ['[Cashews]', '[Sea salt]'] },
  'coconut-cream': { size: '200 g', bestBefore: '[12 months]', nutrition: nut({ Energy: '578 kcal', 'Protein': '18 g', 'Carbohydrate': '31 g', 'Total sugars': '26 g', 'Total fat': '42 g', 'Saturated fat': '18 g', 'Trans fat': '0 g', 'Sodium': '85 mg' }), gallery: gallery('coconut'), ingredients: ['[Coconut]', '[Sweetener]'] },
  'walnut-cream': { size: '200 g', bestBefore: '[12 months]', nutrition: nut({ Energy: '650 kcal', 'Protein': '15.0 g', 'Carbohydrate': '14.0 g', 'Total sugars': '4.0 g', 'Total fat': '62.0 g', 'Saturated fat': '6.0 g', 'Trans fat': '0 g', 'Sodium': '5 mg' }), gallery: gallery('walnut'), ingredients: ['[Walnuts]', '[Sea salt]'] },
  'almond-cream': { size: '200 g', bestBefore: '[12 months]', nutrition: nut({ Energy: '620 kcal', 'Protein': '18.0 g', 'Carbohydrate': '28.0 g', 'Total sugars': '22.0 g', 'Total fat': '48.0 g', 'Saturated fat': '10.0 g', 'Trans fat': '0 g', 'Sodium': '120 mg' }), gallery: gallery('almond'), ingredients: ['[Almonds]', '[Sea salt]'] },
}

export const crops = [
  { name: 'Pistachio', emoji: '🌰', text: 'Slow-growing, hand-harvested and roasted for our pistachio protein cream.' },
  { name: 'Almond', emoji: '🥜', text: 'Stone-ground into a smooth, rich almond cream.' },
  { name: 'Cashew', emoji: '🥜', text: 'Gently roasted for a naturally sweet, creamy spread.' },
  { name: 'Peanut', emoji: '🥜', text: 'Roasted and slow-milled into our peanut protein cream.' },
]

// Production page: farm intro + process. [Replace with your real process.]
export const farmIntro = '[Describe the farm: where it is, how long the family has farmed it, and how the crops are grown.]'
export const processSteps = [
  { name: 'Grow', text: '[Crops grown and tended on our own farm.]' },
  { name: 'Harvest', text: '[Picked by hand at peak ripeness.]' },
  { name: 'Roast', text: '[Small batches, roasted for flavour.]' },
  { name: 'Grind', text: '[Stone-ground into a smooth cream.]' },
  { name: 'Jar', text: '[Filled, sealed and labelled in our kitchen.]' },
]

// About page sections. [Replace every bracketed line with your own story.]
export const brandStory = {
  family: { title: 'Family farm', text: '[Who runs the farm, how many generations, what daily life looks like.]' },
  philosophy: { title: 'Our philosophy', text: '[What you believe about food: simple ingredients, small batches, protein without compromise.]' },
  sustainability: { title: 'Sustainability', text: '[How you farm responsibly: water, soil, packaging, local sourcing.]' },
}
export const farmHistory = [
  { year: '[Year]', text: '[The farm is started.]' },
  { year: '[Year]', text: '[First harvest of pistachio, almond, cashew or peanut.]' },
  { year: '[Year]', text: '[The kitchen opens and the first jar is made.]' },
  { year: '[Year]', text: '[Protein creams launch.]' },
]

export const visits = [
  { name: 'Farm visit', text: 'Spend a morning on the working farm.' },
  { name: 'Orchard walk', text: 'A guided stroll through the groves.' },
  { name: 'Kitchen tour', text: 'Watch a batch come to the boil.' },
  { name: 'Tasting table', text: 'Try every jar, then take your favourite home.' },
  { name: 'Food photography', text: '[Book the farm and kitchen for a shoot.]' },
]

// One hero slot per jar, so no jar repeats (the slider wraps around by itself).
export const sliderItems = jars.map((j, i) => {
  return { id: `${j.id}-${i}`, jar: j.img, label: j.label, alt: j.name, width: 1110, height: 1417, link: `#/pantry/${j.id}`, target: '' }
})

export const heroContent = {
  title: 'Grossowe creams and spreads',
  brand: 'Grossowe',
  prompt: 'Scroll or drag to explore',
}