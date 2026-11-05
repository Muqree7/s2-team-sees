import { NavLink } from 'react-router'
import { useCart } from '../hooks/useCart'

export default function Header() {
  const { count } = useCart()

  return (
    <header className="header">
      <NavLink to="/" className="logo logo-link">CampusEats</NavLink>
      <nav className="nav">
        <NavLink to="/" end>Vendors</NavLink>
        <NavLink to="/cart" className="cart">
          Cart <span className="badge">{count}</span>
        </NavLink>
        <NavLink to="/orders">Orders</NavLink>
      </nav>
    </header>
  )
}