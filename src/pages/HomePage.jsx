import { useVendors } from '../hooks/useVendors'
import VendorCard from '../components/VendorCard'
import TodaySpecial from '../components/TodaySpecial'
import { Loading, ErrorMessage } from '../components/Status'

export default function HomePage() {
  const { vendors, loading, error, reload } = useVendors()

  if (loading) return <Loading />
  if (error) return <ErrorMessage message={error} onRetry={reload} />

  const specials = vendors
    .flatMap((v) =>
      v.menu
        .filter((item) => item.popular)
        .map((item) => ({ ...item, vendorId: v.id, vendorName: v.name }))
    )
    .slice(0, 3)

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