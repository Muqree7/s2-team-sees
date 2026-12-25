// Feature: Favourites
// Owner: 2410589
import { arrayRemove, arrayUnion, doc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from '../../../firebase.js'

// One document per user: favourites/{uid} = { items: ['vendorId/itemId', ...] }
export function subscribeToFavourites(uid, onData, onError) {
  return onSnapshot(
    doc(db, 'favourites', uid),
    (snap) => onData(snap.data()?.items ?? []),
    onError,
  )
}

// merge: true creates the document the first time and updates it after that.
export function saveFavourite(uid, key, shouldSave) {
  return setDoc(
    doc(db, 'favourites', uid),
    { items: shouldSave ? arrayUnion(key) : arrayRemove(key) },
    { merge: true },
  )
}

export function subscribeToMenuItem(vendorId, itemId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId, 'menu', itemId),
    (snap) => onData(snap.exists() ? { id: snap.id, vendorId, ...snap.data() } : null),
    onError,
  )
}
