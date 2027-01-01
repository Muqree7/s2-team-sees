// Feature: opening-hours · owner 2415599
import { useEffect, useState } from 'react'

export function useHoursGuide() {
  const [guide, setGuide] = useState({})
  useEffect(() => {
    const controller = new AbortController()
    function load() {
      fetch('/data/opening-hours.json', { signal: controller.signal })
        .then(response => {
          if (!response.ok) throw new Error('Guide unavailable')
          return response.json()
        })
        .then(setGuide)
        .catch(() => { /* Hours and stock still work without the help text. */ })
    }
    load()
    // On a first visit the service worker may take control after the first fetch.
    const worker = navigator.serviceWorker
    worker?.addEventListener('controllerchange', load)
    return () => {
      controller.abort()
      worker?.removeEventListener('controllerchange', load)
    }
  }, [])
  return guide
}
