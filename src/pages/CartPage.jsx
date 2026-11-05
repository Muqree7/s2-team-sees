import { useCart } from '../hooks/useCart'
import CartItem from '../components/CartItem'
import CheckoutForm from '../components/CheckoutForm'

export default function CartPage() {
  const { cart, total } = useCart()

  if (cart.length === 0) {
    return <p className="muted">Your cart is empty. Pick something from a menu first.</p>
  }

  return (
    <div className="cart-layout">
      <div className="card">
        <ul className="cart-list">
          {cart.map((line) => (
            <CartItem key={line.item.id} line={line} />
          ))}
        </ul>
        <p className="cart-total">Total: RM {total.toFixed(2)}</p>
      </div>
      <CheckoutForm />
    </div>
  )
}