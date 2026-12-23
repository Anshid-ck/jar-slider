import { Link } from 'react-router-dom'
import { site, jars } from '../content/site.js'
import './Footer.css'

const nav = [['/', 'Home'], ['/pantry', 'Pantry'], ['/production', 'Production'], ['/experience', 'Experience'], ['/about', 'About'], ['/contact', 'Contacts']]

export default function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div className="site-footer__top">
          <Link to="/" className="site-footer__logo" aria-label={`${site.name} home`}>
            <div className="site-footer__wordmark">Grossowe<span>.</span></div>
          </Link>
        </div>

        <div className="site-footer__grid">
          <div className="site-footer__brand">
            <span className="site-footer__label">Creams</span>
            <ul className="site-footer__links">
              {jars.map((j) => <li key={j.id}><Link className="site-footer__link" to={`/pantry/${j.id}`}>{j.name}</Link></li>)}
            </ul>
          </div>

          <nav className="site-footer__nav" aria-label="Footer">
            <ul className="site-footer__links">
              {nav.map(([to, label]) => (
                <li key={to}><Link className="site-footer__link" to={to}>{label}</Link></li>
              ))}
              <li><a className="site-footer__link" href={site.shopUrl} target="_blank" rel="noreferrer">Shop</a></li>
            </ul>
          </nav>

          <div className="site-footer__sedi">
            <div className="site-footer__block">
              <span className="site-footer__label">Farm</span>
              <address className="site-footer__text site-footer__address">{site.address}</address>
            </div>
          </div>

          <div className="site-footer__contact">
            <div className="site-footer__block">
              <span className="site-footer__label">Contacts</span>
              <a className="site-footer__text" href={`tel:${site.phone.replace(/\s/g, '')}`}>{site.phone}</a>
              <ul className="site-footer__social">
                {site.social.map((x) => (
                  <li key={x.name}><a className="site-footer__link" href={x.url} target="_blank" rel="noreferrer">{x.name}</a></li>
                ))}
              </ul>
            </div>
            <div className="site-footer__mail">
              <p className="site-footer__message">Ask about our products or plan a visit to the farm.</p>
              <a className="site-footer__email" href={`mailto:${site.email}`}>{site.email}</a>
            </div>
          </div>
        </div>

        <div className="site-footer__bottom">
          <div className="site-footer__copyright">
            <span>© {new Date().getFullYear()} <span className="site-footer__copyright-strong">{site.name}</span></span>
            <span className="site-footer__vat">[Add company name and VAT number.]</span>
          </div>
          <span className="site-footer__credit" title="Add a privacy policy page and link it here">Privacy &amp; Cookies [link to add]</span>
        </div>
      </div>
    </footer>
  )
}