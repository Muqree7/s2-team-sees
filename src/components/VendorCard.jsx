import { Link } from 'react-router'

export default function VendorCard({ vendor, isSelected }) {
  return (
    <Link 
      to={`/vendor/${vendor.id}`} 
      className={`card vendor-card ${isSelected ? 'selected' : ''}`}
    >
      <div className="thumb" aria-hidden="true">{vendor.name.charAt(0)}</div>
      <div>
        <h3>{vendor.name}</h3>
        <p className="muted">{vendor.location}</p>
        <p className="muted">Open: {vendor.openHours}</p>
        <span className={vendor.isOpen ? 'status open' : 'status closed'}>
          {vendor.isOpen ? 'Open Now' : 'Closed'}
        </span>
      </div>
    </Link>
  )
}