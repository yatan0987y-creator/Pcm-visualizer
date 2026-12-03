import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'

// Fonts are bundled locally through @fontsource — no external CDN requests.
import '@fontsource/fraunces/600.css'
import '@fontsource/ibm-plex-sans/400.css'
import '@fontsource/ibm-plex-sans/500.css'
import '@fontsource/ibm-plex-sans/600.css'
import '@fontsource/ibm-plex-mono/400.css'
import '@fontsource/ibm-plex-mono/500.css'

// KaTeX brings the fonts and spacing for every formula in the worked solution.
import 'katex/dist/katex.min.css'

import './styles/tokens.css'
import './styles/global.css'

import App from './App'

const container = document.getElementById('root')
if (!container) throw new Error('Root element #root is missing from index.html')

createRoot(container).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
