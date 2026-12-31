import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { useCart } from '../../hooks/useCart.js'
import { fetchReorderPreview } from './reorder.js'

export default function ReorderButton({ order }) {
  const { addToCart } = useCart()
  const navigate = useNavigate()
  const [busy, setBusy] = useState(false)
  const [feedback, setFeedback] = useState(null)

  async function handleReorder() {
    if (busy) return

    setBusy(true)
    setFeedback(null)
    let didNavigate = false

    try {
      const { items, skipped } = await fetchReorderPreview(order)

      if (items.length === 0) {
        setFeedback({
          type: 'alert',
          message:
            skipped.length > 0
              ? `None of these items are available right now: ${skipped.join(', ')}.`
              : 'This order has no items to reorder.',
        })
        return
      }

      for (const { item, qty } of items) {
        for (let count = 0; count < qty; count += 1) {
          addToCart(item)
        }
      }

      if (skipped.length > 0) {
        const addedCount = items.reduce((sum, line) => sum + line.qty, 0)
        setFeedback({
          type: 'status',
          message: `Added ${addedCount} item${addedCount === 1 ? '' : 's'} to your cart. Unavailable and skipped: ${skipped.join(', ')}.`,
          showCartLink: true,
        })
        return
      }

      didNavigate = true
      navigate('/cart')
    } catch (err) {
      setFeedback({
        type: 'alert',
        message: `Could not reorder: ${err?.message || 'please try again.'}`,
      })
    } finally {
      if (!didNavigate) setBusy(false)
    }
  }

  return (
    <div className="eo-reorder">
      <button
        type="button"
        className="btn btn-small"
        onClick={handleReorder}
        disabled={busy}
        aria-busy={busy}
        aria-label={`Reorder from ${order.vendorName}`}
      >
        {busy ? 'Adding items…' : 'Reorder'}
      </button>

      {feedback && (
        <p
          className={
            feedback.type === 'alert'
              ? 'eo-reorder__feedback eo-feedback--error'
              : 'eo-reorder__feedback'
          }
          role={feedback.type}
        >
          {feedback.message}
          {feedback.showCartLink && (
            <Link to="/cart">View cart</Link>
          )}
        </p>
      )}
    </div>
  )
}
