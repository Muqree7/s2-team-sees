import { useCart } from '../hooks/useCart'

export default function CartItem({ line }) {
  const { changeQty, removeFromCart } = useCart()
  const { item, qty } = line

  return (
    <li className="cart-line">
      <div>
        <p className="cart-name" style={{ margin: 0 }}>{item.name}</p>
        <p className="muted" style={{ margin: 0 }}>RM {item.price.toFixed(2)} each</p>
      </div>

      <div className="qty">
        <button type="button" onClick={() => changeQty(item.id, qty - 1)}>-</button>
        <span>{qty}</span>
        <button type="button" onClick={() => changeQty(item.id, qty + 1)}>+</button>
      </div>

      <p className="line-total" style={{ margin: 0 }}>RM {(item.price * qty).toFixed(2)}</p>
      
      <button type="button" className="link danger" onClick={() => removeFromCart(item.id)}>
        Remove
      </button>
    </li>
  )
}