import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import './jar-slider/tokens.css' // global design tokens: needed on every page, not only where the hero loads
import App from './App.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)