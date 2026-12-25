// Feature: Favourites
// Owner: 2410589
import { useOpen } from '../../opening-hours/useOpen.js'
import { useEffect, useState } from 'react'
import { Link } from 'react-router'
import { useCart } from '../../../hooks/useCart.js'
import FavouriteButton from './FavouriteButton.jsx'
import { subscribeToMenuItem } from '../services/favouritesService.js'

// Reads the menu item live, so price and availability are always current.
export default function FavouriteCard({ vendorId, itemId, vendor }) {
  const open = useOpen(vendor)
  const { addToCart } = useCart()
  const [item, setItem] = useState(undefined) // undefined = loading, null = deleted
  const [error, setError] = useState(null)

  useEffect(
    () => subscribeToMenuItem(vendorId, itemId, setItem, (err) => setError(err.message)),
    [vendorId, itemId],
  )

  if (error) return <div className="card error" role="alert">Could not load this item: {error}</div>
  if (item === undefined) return <div className="card muted" role="status">Loading…</div>

  // The vendor deleted the item, or the shop is no longer listed.
  if (!item || !vendor) {
    const name = item?.name ?? 'This item'
    return (
      <div className="card">
        <h3>{name}</h3>
        <p className="muted">No longer on the menu.</p>
        <FavouriteButton item={{ id: itemId, vendorId, name }} />
      </div>
    )
  }

  return (
    <div className="card">
      <h3>{item.name}</h3>
      <p className="muted">
        From: <Link to={`/vendor/${vendorId}#item-${itemId}`}>{vendor.name}</Link>
      </p>
      <p>{item.description}</p>
      <p className="price">RM {item.price.toFixed(2)}</p>
      <FavouriteButton item={item} />
      <button
        type="button"
        className="btn"
        disabled={!open || item.available === false}
        onClick={() =>
          addToCart({ ...item, vendorName: vendor.name, vendorOwnerUid: vendor.ownerUid ?? null })
        }
      >
        {item.available === false ? 'Sold out' : open ? 'Add to cart' : 'Shop closed'}
      </button>
    </div>
  )
}
