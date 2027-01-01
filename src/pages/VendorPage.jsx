import SyncNote from '../features/opening-hours/SyncNote.jsx'
import { useHoursGuide } from '../features/opening-hours/useHoursGuide.js'
import { useOnlineStatus } from '../hooks/useOnlineStatus.js'
import { useOpen } from '../features/opening-hours/useOpen.js'
import { Link, useParams, useLocation } from 'react-router'
import { useEffect } from 'react'
import { useVendor } from '../hooks/useVendor.js'
import MenuList from '../components/MenuList.jsx'
import { Loading, ErrorMessage } from '../components/Status.jsx'
import VendorReviews from '../features/rating-review/VendorReview.jsx'

export default function VendorPage() {
  const { id } = useParams()
  const location = useLocation()
  const { vendor, menu, loading, error } = useVendor(id)
  const open = useOpen(vendor)
  const guide = useHoursGuide()
  const online = useOnlineStatus()

  useEffect(() => {
    if (!loading && location.hash) {
      const elementId = location.hash.replace('#', '')
      const element = document.getElementById(elementId)
      if (element) {
        const timer = setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }, 150)
        return () => clearTimeout(timer)
      }
    }
  }, [loading, location.hash, location.key])

  if (loading) return <Loading />
  if (!online && (!vendor || error)) return <p>Visit this shop online first to save its hours and menu.</p>
  if (error) return <ErrorMessage message={error} onRetry={() => window.location.reload()} />
  if (!vendor) return <p>Vendor not found. <Link to="/">Back to vendors</Link></p>

  const items = menu.map((item) => ({
  ...item,
  vendorName: vendor.name,
  vendorOwnerUid: vendor.ownerUid ?? null,
}))

  return (
    <section>
      <p><Link to="/">← All vendors</Link></p>
      <h2 className="section-title">{vendor.name}</h2>
      <p className="muted">{vendor.location} · {vendor.openHours}</p>
      <p className={open ? 'status open' : 'status closed'}>{open ? 'Open now' : 'Closed · ordering paused'}</p>
      <SyncNote record={vendor} />
      {guide.student && <p className="muted">{guide.student}</p>}
      <MenuList items={items} open={open} />
      <VendorReviews vendorId={id} />
    </section>
  )
}