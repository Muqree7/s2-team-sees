import { useParams, Link, useLocation } from 'react-router'
import { useEffect } from 'react'
import { useVendors } from '../hooks/useVendors'
import MenuList from '../components/MenuList'
import VendorCard from '../components/VendorCard'
import { Loading, ErrorMessage } from '../components/Status'

export default function VendorPage() {
  const { id } = useParams()
  const location = useLocation()
  const { vendors, loading, error, reload } = useVendors()

  // Scroll to the specific item if there is a #hash in the URL
 useEffect(() => {
    if (!loading && location.hash) {
      const elementId = location.hash.replace('#', '')
      const element = document.getElementById(elementId)
      if (element) {
        const timer = setTimeout(() => {
          element.scrollIntoView({ behavior: 'smooth', block: 'center' })
        }, 150) // slightly longer delay to ensure render
        return () => clearTimeout(timer)
      }
    }
  }, [loading, location.hash, location.key])

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  const vendor = vendors.find((v) => String(v.id) === id)
  if (!vendor) return <div className="card"><h2>Vendor not found</h2></div>

  // Find today's specials (popular items)
  const specials = vendors.flatMap(v => 
    v.menu.filter(item => item.popular).map(item => ({ ...item, vendorId: v.id, vendorName: v.name }))
  ).slice(0, 3)

  return (
    <>
      {/* 1. Today's Specials */}
      {specials.length > 0 && (
        <section style={{ marginBottom: '2rem' }}>
          <h2 className="section-title">🔥 Today's Specials</h2>
          <div className="grid">
            {specials.map(special => (
              <Link 
                key={special.id} 
                to={`/vendor/${special.vendorId}#item-${special.id}`} 
                className="card" 
                style={{ textDecoration: 'none' }}
              >
                <h3>{special.name}</h3>
                <p className="muted">From: {special.vendorName}</p>
                <p className="price">RM {special.price.toFixed(2)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* 2. Choose a vendor grid */}
      <section>
        <h2 className="section-title">Choose a vendor</h2>
        <div className="grid">
          {vendors.map((v) => (
            <VendorCard 
              key={v.id} 
              vendor={v} 
              isSelected={String(v.id) === id} 
            />
          ))}
        </div>
      </section>

      {/* 3. Menu for the selected vendor */}
      <section style={{ marginTop: '2rem' }}>
        <h2 className="section-title">Menu: {vendor.name}</h2>
        <MenuList items={vendor.menu} />
      </section>
    </>
  )
}