import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../hooks/useAuth'

function formatTimeLeft(endTimestamp) {
  const endMs = endTimestamp?.toMillis ? endTimestamp.toMillis() : null
  if (!endMs) return null

  const diff = Math.max(0, endMs - Date.now())
  if (diff === 0) return 'Ended'

  const hours = String(Math.floor(diff / (1000 * 60 * 60))).padStart(2, '0')
  const minutes = String(Math.floor((diff / (1000 * 60)) % 60)).padStart(2, '0')
  const seconds = String(Math.floor((diff / 1000) % 60)).padStart(2, '0')
  return `${hours}:${minutes}:${seconds}`
}

export default function TodaySpecial({ specials }) {
  const { user } = useAuth()
  const location = useLocation()
  const [, setTick] = useState(0)

  useEffect(() => {
    if (!user || specials.length === 0) return
    const timer = setInterval(() => setTick((t) => t + 1), 1000)
    return () => clearInterval(timer)
  }, [user, specials.length])

  if (specials.length === 0) return null

  if (!user) {
    return (
      <section style={{ marginBottom: '2rem' }}>
        <div className="card">
          <h2 className="section-title" style={{ marginTop: 0 }}>🔥 Today&apos;s Special</h2>
          <p className="muted">
            <Link to="/login" state={{ from: location.pathname }}>
              Log in to see today&apos;s special
            </Link>
          </p>
        </div>
      </section>
    )
  }

  const displayName = user.displayName || user.email
  const firstEndsAt = specials.find((s) => s.specialEndsAt)?.specialEndsAt
  const timeLeft = formatTimeLeft(firstEndsAt)

  return (
    <section style={{ marginBottom: '2rem' }}>
      <div className="row" style={{ marginBottom: '0.75rem' }}>
        <h2 className="section-title" style={{ margin: 0 }}>
          🔥 Today&apos;s special for {displayName}
        </h2>
        {timeLeft && (
          <span className="tag">
            {timeLeft === 'Ended' ? 'Offer ended' : `Ends in ${timeLeft}`}
          </span>
        )}
      </div>
      <div className="grid">
        {specials.map((special) => (
          <Link
            key={special.id}
            to={`/vendor/${special.vendorId}#item-${special.id}`}
            className="card"
            style={{ textDecoration: 'none' }}
          >
            <h3>{special.name}</h3>
            <p className="muted">From: {special.vendorName}</p>
            <p className="price">RM {special.price.toFixed(2)}</p>
          </Link>
        ))}
      </div>
    </section>
  )
}