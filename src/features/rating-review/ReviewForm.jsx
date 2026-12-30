import { useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { submitReview } from './reviews.js'

export default function ReviewForm({ order }) {
  const { user } = useAuth()
  const [rating, setRating] = useState(0)
  const [text, setText] = useState('')
  const [busy, setBusy] = useState(false)
  const [done, setDone] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    setError('')
    if (rating < 1) return setError('Please choose 1 to 5 stars.')
    if (!text.trim()) return setError('Please write a short review.')
    setBusy(true)
    try {
      await submitReview(order, user, rating, text)
      setDone(true)
    } catch (err) {
      setError(`Could not submit review: ${err.message}`)
    } finally {
      setBusy(false)
    }
  }

  if (done) {
    return <p className="muted">Thanks for your review! ★ {rating}</p>
  }

  return (
    <form className="review-form" onSubmit={handleSubmit}>
      <div className="stars" role="radiogroup" aria-label="Star rating">
        {[1, 2, 3, 4, 5].map((n) => (
          <button
            key={n}
            type="button"
            className={n <= rating ? 'star active' : 'star'}
            aria-label={`${n} star${n > 1 ? 's' : ''}`}
            onClick={() => setRating(n)}
          >
            ★
          </button>
        ))}
      </div>
      <textarea
        placeholder="Write a short review..."
        value={text}
        maxLength={300}
        onChange={(e) => setText(e.target.value)}
        rows={2}
      />
      {error && <p className="field-error" role="alert">{error}</p>}
      <button type="submit" className="btn btn-small" disabled={busy}>
        {busy ? 'Submitting...' : 'Submit review'}
      </button>
    </form>
  )
}