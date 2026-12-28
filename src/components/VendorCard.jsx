import { useOpen } from '../features/opening-hours/useOpen.js'
import { Link } from 'react-router'

export default function VendorCard({ vendor, isSelected }) {
  const open = useOpen(vendor)
  return (
    <Link 
      to={`/vendor/${vendor.id}`} 
      className={`card vendor-card ${isSelected ? 'selected' : ''}`}
    >
      <div className="thumb" aria-hidden="true">{vendor.name.charAt(0)}</div>
      <div>
        <h3>{vendor.name}</h3>
        <p className="muted">{vendor.location}</p>
        <p className="muted">Hours: {vendor.openHours}</p>
        <span className={open ? 'status open' : 'status closed'}>
          {open ? 'Open Now' : 'Closed'}
        </span>
      </div>
    </Link>
  )
}