// Feature: opening-hours · owner 2415599
import { useEffect, useState } from 'react'
import { isOpen } from './hours.js'

export function useOpen(shop) {
  const [now, setNow] = useState(() => new Date())
  useEffect(() => {
    const tick = () => setNow(new Date())
    const timer = setInterval(tick, 15000)
    document.addEventListener('visibilitychange', tick)
    return () => {
      clearInterval(timer)
      document.removeEventListener('visibilitychange', tick)
    }
  }, [])
  return isOpen(shop, now)
}
