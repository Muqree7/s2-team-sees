// Feature: Favourites
// Owner: 2410589
import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { useAuth } from '../../../hooks/useAuth.js'
import { isFavourite } from '../favourites.js'
import { useFavourites } from '../hooks/useFavourites.js'
import './favourites.css'

export default function FavouriteButton({ item }) {
  const { user, loading: authLoading } = useAuth()
  const { keys, loading, toggleFavourite } = useFavourites()
  const location = useLocation()
  const [failed, setFailed] = useState(false)

  if (authLoading) return null

  if (!user) {
    return (
      <p className="muted">
        <Link to="/login" state={{ from: location.pathname }}>Log in to save favourites</Link>
      </p>
    )
  }

  const saved = isFavourite(keys, item)

  async function handleClick() {
    setFailed(false)
    try {
      await toggleFavourite(item)
    } catch (err) {
      console.error(err)
      setFailed(true)
    }
  }

  return (
    <>
      <button
        type="button"
        className={saved ? 'fav-btn saved' : 'fav-btn'}
        aria-pressed={saved}
        aria-label={`Favourite ${item.name}`}
        disabled={loading}
        onClick={handleClick}
      >
        <span aria-hidden="true">{saved ? '♥ Saved' : '♡ Save'}</span>
      </button>
      {failed && <p className="field-error" role="alert">Could not update. Try again.</p>}
    </>
  )
}
