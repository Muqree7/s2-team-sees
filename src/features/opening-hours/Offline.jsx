// Feature: opening-hours · owner 2415599
import { useEffect, useState } from 'react'

export default function Offline() {
  const [saved] = useState(() => {
    try {
      const value = JSON.parse(localStorage.getItem('campus-hours') || '[]')
      return Array.isArray(value) ? value : []
    } catch { return [] }
  })
  const [shops, setShops] = useState(saved)
  const [notice, setNotice] = useState(saved.length
    ? 'Last viewed hours. Opening status and stock may have changed.'
    : 'Checking saved hours…')
  useEffect(() => {
    if (saved.length) return
    fetch('/api/vendors.json').then(r => r.json()).then(data => {
      setShops(data)
      setNotice('Sample hours from the shop directory. Live hours may differ.')
    }).catch(() => setNotice('Reconnect to load shop hours.'))
  }, [saved])
  return <main style={{ maxWidth: 660, margin: '3rem auto', padding: '1rem' }}>
    <h1>Offline · CampusEats</h1>
    <p>{notice} Ordering is paused.</p>
    {shops.map(shop => <article className="card" key={shop.id}>
      <h2>{shop.name}</h2><p>{shop.openHours} · Malaysia time</p>
      {shop.soldOut?.length > 0 && <p>Previously sold out: {shop.soldOut.join(', ')}</p>}
    </article>)}
    <button className="btn" onClick={() => window.location.reload()}>Try reconnecting</button>
  </main>
}
