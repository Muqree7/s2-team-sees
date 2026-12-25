// Feature: Favourites
// Owner: 2410589
import { useContext } from 'react'
import { FavouritesContext } from '../context/favourites-context.js'

export function useFavourites() {
  const context = useContext(FavouritesContext)
  if (!context) throw new Error('useFavourites must be used inside <FavouritesProvider>')
  return context
}
