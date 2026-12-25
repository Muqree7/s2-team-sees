// Feature: Favourites
// Owner: 2410589
import { useCallback, useEffect, useState } from 'react'
import { useAuth } from '../../../hooks/useAuth.js'
import { FavouritesContext } from './favourites-context.js'
import { favouriteKey, isFavourite } from '../favourites.js'
import { saveFavourite, subscribeToFavourites } from '../services/favouritesService.js'

const EMPTY = { uid: null, keys: [], error: null }

export function FavouritesProvider({ children }) {
  const { user } = useAuth()
  const uid = user?.uid ?? null
  const [saved, setSaved] = useState(EMPTY)

  useEffect(() => {
    if (!uid) return
    return subscribeToFavourites(
      uid,
      (keys) => setSaved({ uid, keys, error: null }),
      (err) => setSaved({ uid, keys: [], error: err.message }),
    )
  }, [uid])

  // Ignore data that belongs to a previous user (after log out or switching account).
  const { keys, error } = saved.uid === uid ? saved : EMPTY
  const loading = uid !== null && saved.uid !== uid

  // The listener above updates the heart, so there is no setSaved here.
  const toggleFavourite = useCallback(
    (item) => saveFavourite(uid, favouriteKey(item), !isFavourite(keys, item)),
    [uid, keys],
  )

  return (
    <FavouritesContext.Provider value={{ keys, loading, error, toggleFavourite }}>
      {children}
    </FavouritesContext.Provider>
  )
}
