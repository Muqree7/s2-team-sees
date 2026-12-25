import Offline from './features/opening-hours/Offline.jsx'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

if (navigator.onLine && 'serviceWorker' in navigator) {
  navigator.serviceWorker.ready.then(() => fetch('/api/vendors.json')).catch(() => {})
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    {navigator.onLine ? <App /> : <Offline />}
  </StrictMode>,
)
