import { useMyOrders } from '../hooks/useMyOrders.js'
import { useAuth } from '../hooks/useAuth.js'
import { useSubscription } from '../hooks/useSubscription.js'
import OrderStatus from '../components/OrderStatus.jsx'
import OrderActions from '../components/OrderActions.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import { subscribeToMyReviews } from '../features/rating-review/reviews.js'
import ReviewForm from '../features/rating-review/ReviewForm.jsx'
import ReorderButton from '../features/easy-ordering/ReorderButton.jsx'

export default function OrdersPage() {
  const { orders, loading, error } = useMyOrders()
  const { user } = useAuth()
  const { data: myReviews } = useSubscription(
    subscribeToMyReviews,
    [user?.uid],
    [],
  )
  const reviewedIds = new Set((myReviews || []).map((r) => r.id))

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />
  if (orders.length === 0) return <p className="muted">No orders yet. Go place one!</p>

  return (
    <div>
      <h2 className="section-title">My orders</h2>
      <p className="muted">Status updates appear here live.</p>
      <ul className="order-list">
        {orders.map((order) => (
          <li key={order.id} className="card">
            <p className="cart-name">
              {order.vendorName} &middot; pickup {order.pickupTime}
            </p>
            <p className="muted">
              {order.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
            </p>
            <p className="muted">
              Placed{' '}
              {order.createdAt
                ? order.createdAt.toDate().toLocaleString('en-MY')
                : 'just now'}
            </p>
            <p className="price">RM {order.total.toFixed(2)}</p>
            <OrderStatus status={order.status} />
            {order.status === 'Received' && <OrderActions order={order} />}
            <ReorderButton order={order} />

            {order.status === 'Collected' && (
              reviewedIds.has(order.id) ? (
                <p className="muted">Reviewed ✓</p>
              ) : (
                <ReviewForm order={order} />
              )
            )}
          </li>
        ))}
      </ul>
    </div>
  )
}
