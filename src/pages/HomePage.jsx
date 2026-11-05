import { Link } from 'react-router'
import { useVendors } from '../hooks/useVendors'
import VendorCard from '../components/VendorCard'
import { Loading, ErrorMessage } from '../components/Status'

export default function HomePage() {
  const { vendors, loading, error, reload } = useVendors()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  // B4: Find today's specials (popular items)
  const specials = vendors.flatMap(v => 
    v.menu.filter(item => item.popular).map(item => ({ ...item, vendorId: v.id, vendorName: v.name }))
  ).slice(0, 3) // Just show top 3

  return (
    <>
      {specials.length > 0 && (
        <section style={{ marginBottom: '2rem' }}>
          <h2 className="section-title">🔥 Today's Specials</h2>
          <div className="grid">
            {specials.map(special => (
              <Link key={special.id} to={`/vendor/${special.vendorId}#item-${special.id}`} className="card" style={{ textDecoration: 'none' }}>
                <h3>{special.name}</h3>
                <p className="muted">From: {special.vendorName}</p>
                <p className="price">RM {special.price.toFixed(2)}</p>
              </Link>
            ))}
          </div>
        </section>
      )}

      <section>
        <h2 className="section-title">Choose a vendor</h2>
        <div className="grid">
          {vendors.map((vendor) => (
            <VendorCard key={vendor.id} vendor={vendor} />
          ))}
        </div>
      </section>
    </>
  )
}