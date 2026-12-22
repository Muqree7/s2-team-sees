// Feature: Favourites
// Owner: 2410589
import { Link } from 'react-router'
import { ErrorMessage, Loading } from '../../../components/Status.jsx'
import { useVendors } from '../../../hooks/useVendors.js'
import FavouriteCard from '../components/FavouriteCard.jsx'
import { parseFavouriteKey } from '../favourites.js'
import { useFavourites } from '../hooks/useFavourites.js'

export default function FavouritesPage() {
  const { keys, loading, error } = useFavourites()
  const { vendors, loading: vendorsLoading, error: vendorsError } = useVendors()

  if (error || vendorsError) {
    return <ErrorMessage message={error || vendorsError} onRetry={() => window.location.reload()} />
  }
  if (loading || vendorsLoading) return <Loading />

  // Firestore adds new favourites at the end, so reverse to show the newest first.
  const newestFirst = [...keys].reverse()

  return (
    <section>
      <h2 className="section-title">My favourites</h2>
      {newestFirst.length === 0 ? (
        <p className="muted">
          No favourites yet. <Link to="/">Choose a vendor</Link> and tap ♡ Save on an item you like.
        </p>
      ) : (
        <div className="grid">
          {newestFirst.map((key) => {
            const { vendorId, itemId } = parseFavouriteKey(key)
            return (
              <FavouriteCard
                key={key}
                vendorId={vendorId}
                itemId={itemId}
                vendor={vendors.find((v) => v.id === vendorId)}
              />
            )
          })}
        </div>
      )}
    </section>
  )
}
