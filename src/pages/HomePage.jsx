import { useEffect, useState } from 'react'
import { useVendors } from '../hooks/useVendors'
import { subscribeToSpecials } from '../services/vendors.js'
import VendorCard from '../components/VendorCard'
import TodaySpecial from '../components/TodaySpecial'
import { Loading, ErrorMessage } from '../components/Status'

export default function HomePage() {
  const { vendors, loading, error, reload } = useVendors()
  const [specials, setSpecials] = useState([])

  useEffect(() => {
    if (vendors.length === 0) return
    const unsubscribe = subscribeToSpecials(vendors, setSpecials, console.error)
    return unsubscribe
  }, [vendors])

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  return (
    <>
      <TodaySpecial specials={specials} />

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