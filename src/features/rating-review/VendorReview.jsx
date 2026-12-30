import { useSubscription } from '../../hooks/useSubscription.js'
import { subscribeToVendorReviews } from './reviews.js'

function avg(reviews) {
  if (!reviews.length) return 0
  return reviews.reduce((s, r) => s + (Number(r.rating) || 0), 0) / reviews.length
}

export default function VendorReviews({ vendorId }) {
  const { data: reviews, loading, error } = useSubscription(
    subscribeToVendorReviews,
    [vendorId],
    [],
  )

  if (loading) return null
  if (error) return <p className="field-error">Reviews: {error}</p>
  if (!reviews.length) return <p className="muted">No reviews yet.</p>

  const average = avg(reviews)

  return (
    <section className="vendor-reviews">
      <h3>Reviews ({reviews.length})</h3>
      <p className="price">★ {average.toFixed(1)} / 5</p>
      <ul className="review-list">
        {reviews.slice(0, 5).map((r) => (
          <li key={r.id} className="card">
            <p className="cart-name">
              {'★'.repeat(r.rating)}{'☆'.repeat(5 - r.rating)} · {r.studentName || 'Student'}
            </p>
            <p className="muted">{r.text}</p>
          </li>
        ))}
      </ul>
    </section>
  )
}