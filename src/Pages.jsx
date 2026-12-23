import { useMemo, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { jars, productDefaults, productInfo } from './content/site.js'
import { Slider, Page } from './components/Parts.jsx'
import FeaturedProduct from './components/FeaturedProduct.jsx'
import Discover from './components/Discover.jsx'
import WhirlSlideshow from './components/WhirlSlideshow.jsx'
import PantryStory from './components/PantryStory.jsx'
import Reveal from './components/Reveal.jsx'

// Home is just the hero: clicking a jar opens that product's intro (/pantry/:id).
export const Home = () => <Slider />
export const Pantry = () => <PantryStory />
export { Production, Experience, About, Contact } from './components/EditorialPages.jsx'

const Info = ({ title, children }) => (
  <Reveal className="pinfo">
    <h2>{title}</h2>
    {children}
  </Reveal>
)

export const Product = ({ jar }) => {
  const d = { ...productDefaults, ...productInfo[jar.id] }
  const others = useMemo(() => jars.filter((j) => j.id !== jar.id), [jar.id])
  // Gallery: a Whirl Slideshow of your own photos (productInfo[id].gallery). With none yet it shows the jar label.
  const [missing, setMissing] = useState([]) // photo paths that failed to load (file not added yet)
  const photos = (d.gallery || []).filter((src) => !missing.includes(src))
  const slides = photos.length
    ? photos.map((src, i) => ({ src, alt: `${jar.name} photograph ${i + 1}` }))
    : [{ src: jar.label, alt: `${jar.name} label` }]
  return (
    <div className="product-page">
      <FeaturedProduct key={jar.id} jar={jar} showLink={false} />
      <section className="page pdetails">
        <Info title="Good with"><p>{jar.use}</p><p><strong>Available:</strong> {d.weights.join(' · ')}</p></Info>
        <Info title="Ingredients"><p>{d.ingredients?.join(', ') || '[Add ingredients]'}</p></Info>
        <Info title="Allergens"><p>{d.allergens}</p></Info>
        <Info title="Nutrition">
          <table className="ptable">
            <caption>{d.nutritionBasis}</caption>
            <tbody>{d.nutrition.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}</tbody>
          </table>
        </Info>
        <Info title="Serving suggestions"><ul>{d.serving.map((x) => <li key={x}>{x}</li>)}</ul></Info>
        <Info title="Storage and shelf life"><p>{d.storage}</p><p><strong>Shelf life:</strong> {d.shelfLife}</p></Info>
      </section>
      <WhirlSlideshow
        key={jar.id + slides.length}
        images={slides}
        label={`${jar.name} photography`}
        onImageError={(src) => setMissing((m) => (m.includes(src) ? m : [...m, src]))}
      />
      <Discover list={others} />
    </div>
  )
}

export const ProductRoute = () => {
  const { id } = useParams()
  // accept short URLs too: /pantry/pistachio -> pistachio-cream
  const jar = jars.find((j) => j.id === id || j.id === `${id}-cream`)
  return jar ? <Product key={jar.id} jar={jar} /> : <Page title="Not found" intro="We couldn't find that jar."><Link className="button" to="/pantry">Back to pantry</Link></Page>
}
export const NotFound = () => <Page title="Page not found" intro="That page doesn't exist."><Link className="button" to="/">Home</Link></Page>