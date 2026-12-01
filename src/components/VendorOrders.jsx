import { useSubscription } from '../hooks/useSubscription.js'
import { subscribeToVendorOrders, updateOrderStatus, STATUSES } from '../services/orders.js'

export default function VendorOrders({ ownerUid }) {
  const { data: orders } = useSubscription(subscribeToVendorOrders, [ownerUid], [])
  const active = orders.filter((o) => o.status !== 'Collected')

  return (
    <div className="card">
      <h3>Incoming orders ({active.length})</h3>
      {active.length === 0 && <p className="muted">No active orders.</p>}
      <ul className="cart-list">
        {active.map((order) => {
          const next = STATUSES[STATUSES.indexOf(order.status) + 1]
          return (
            <li key={order.id} className="cart-line">
              <div>
                <p className="cart-name">{order.studentName} · {order.pickupTime}</p>
                <p className="muted">
                  {order.items.map((i) => `${i.qty}x ${i.name}`).join(', ')}
                </p>
              </div>
              <p className="tag">{order.status}</p>
              {next && (
                <button
                  className="btn btn-small"
                  onClick={() => updateOrderStatus(order.id, next)}
                >
                  Mark {next}
                </button>
              )}
            </li>
          )
        })}
      </ul>
    </div>
  )
}