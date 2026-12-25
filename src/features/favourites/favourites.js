// Feature: Favourites
// Owner: 2410589
// Pure helpers: no React and no Firebase, so they are easy to test.
// A favourite is saved as one string, "vendorId/itemId", because the item's
// Firestore path (vendors/{vendorId}/menu/{itemId}) needs both ids.

export function favouriteKey(item) {
  return `${item.vendorId}/${item.id}`
}

export function parseFavouriteKey(key) {
  const [vendorId, itemId] = key.split('/')
  return { vendorId, itemId }
}

export function isFavourite(keys, item) {
  return keys.includes(favouriteKey(item))
}
