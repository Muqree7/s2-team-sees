import { useCart } from '../hooks/useCart'

export default function OrdersPage() {
  const { orders } = useCart()

  if (orders.length === 0) {
    return <p className="muted">No orders yet. Go place one!</p>
  }

  return (
    <div>
      <h2 className="section-title">Your Orders</h2>
      <ul className="order-list">
        {orders.map((order) => (
          <li key={order.id} className="card">
            <h3>Order on {new Date(order.createdAt).toLocaleDateString()}</h3>
            <p><strong>Name:</strong> {order.name} | <strong>Mahallah:</strong> {order.mahallah}</p>
            <p><strong>Pickup:</strong> {order.pickupTime}</p>
            <p className="price">Total: RM {order.total.toFixed(2)}</p>
            <ul style={{ paddingLeft: '1rem', fontSize: '0.9rem' }}>
              {order.items.map(item => (
                <li key={item.item.id}>{item.qty}x {item.item.name}</li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  )
}