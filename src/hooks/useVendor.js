import { useEffect, useState } from 'react'
import { subscribeToVendor, subscribeToMenu } from '../services/vendors.js'

export function useVendor(vendorId) {
  const [vendor, setVendor] = useState(undefined) // undefined = loading, null = not found
  const [menu, setMenu] = useState([])
  const [error, setError] = useState(null)

  useEffect(() => {
    const stopVendor = subscribeToVendor(vendorId, setVendor, (err) => setError(err.message))
    const stopMenu = subscribeToMenu(vendorId, setMenu, (err) => setError(err.message))

    // TODO 2: clean up both listeners
    return () => {
      stopVendor()
      stopMenu()
    }
  }, [vendorId])

  useEffect(() => {
    if (!vendor?.approved || vendor.id !== vendorId || !navigator.onLine || !menu.length ||
        menu.some(item => item.vendorId !== vendorId)) return
    try {
      const saved = JSON.parse(localStorage.getItem('campus-hours') || '[]')
      const entry = { id: vendorId, name: vendor.name, openHours: vendor.openHours,
        soldOut: menu.filter(item => item.available === false).map(item => item.name) }
      localStorage.setItem('campus-hours', JSON.stringify([entry, ...saved.filter(s => s.id !== vendorId)].slice(0, 30)))
    } catch { /* Private browsing can disable storage. */ }
  }, [vendor, vendorId, menu])

  return { vendor, menu, loading: vendor === undefined && !error, error }
}