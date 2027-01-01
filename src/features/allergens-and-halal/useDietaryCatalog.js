// Feature: allergens-and-halal 2413411
import { useEffect, useState } from 'react'
import { ALLERGENS, HALAL_STATUSES } from './dietaryInfo.js'

// Loaded over HTTP so the service worker caches it (my route in vite.config.js)
export function useDietaryCatalog() {
  const [allergens, setAllergens] = useState(ALLERGENS)
  const [halalStatuses, setHalalStatuses] = useState(HALAL_STATUSES)

  useEffect(() => {
    let active = true

    fetch('/data/allergens-and-halal.json')
      .then((res) => {
        if (!res.ok) throw new Error(`HTTP ${res.status}`)
        return res.json()
      })
      .then((data) => {
        if (!active || !data) return
        if (Array.isArray(data.allergens) && data.allergens.length > 0) {
          setAllergens(data.allergens)
        }
        if (Array.isArray(data.halalStatuses) && data.halalStatuses.length > 0) {
          setHalalStatuses(data.halalStatuses)
        }
      })
      .catch(() => {
        // Offline and never cached before: keep the fallback arrays from dietaryInfo.js
      })

    return () => {
      active = false
    }
  }, [])

  return { allergens, halalStatuses }
}