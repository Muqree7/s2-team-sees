import { collection, doc, onSnapshot, writeBatch, Timestamp } from 'firebase/firestore'
import { db } from '../firebase.js'
import { collectionGroup } from 'firebase/firestore'
import { query } from 'firebase/firestore'
import { where } from 'firebase/firestore'

export function subscribeToVendors(onData, onError) {
  return onSnapshot(
    collection(db, 'vendors'),
    (snapshot) => onData(snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId),
    (snap) => onData(snap.exists() ? { id: snap.id, ...snap.data() } : null),
    onError,
  )
}

// TODO 1: subcollection vendors/{vendorId}/menu/{itemId}
export function subscribeToMenu(vendorId, onData, onError) {
  return onSnapshot(
    collection(db, 'vendors', vendorId, 'menu'),
    (snapshot) =>
      onData(snapshot.docs.map((d) => ({ id: d.id, vendorId, ...d.data() }))),
    onError,
  )
}

export async function seedDemoData(vendors) {
  const batch = writeBatch(db)
  for (const { menu, id, ...vendor } of vendors) {
    batch.set(doc(db, 'vendors', id), vendor)
    for (const { id: itemId, ...item } of menu) {
      const itemData = { ...item }
      // Convert ISO date string in vendors.json into a Firestore Timestamp for Digit 5
      if (typeof itemData.specialEndsAt === 'string') {
        itemData.specialEndsAt = Timestamp.fromDate(new Date(itemData.specialEndsAt))
      }
      batch.set(doc(db, 'vendors', id, 'menu', itemId), itemData)
    }
  }
  await batch.commit()
}

export function subscribeToSpecials(vendors, onData, onError) {
  const vendorMap = Object.fromEntries(vendors.map((v) => [v.id, v.name]))
  const q = query(collectionGroup(db, 'menu'), where('special', '==', true))
  return onSnapshot(
    q,
    (snapshot) => {
      const specials = snapshot.docs.map((d) => {
        const vendorId = d.ref.parent.parent.id
        return {
          id: d.id,
          vendorId,
          vendorName: vendorMap[vendorId] ?? 'Vendor',
          ...d.data(),
        }
      })
      onData(specials)
    },
    onError,
  )
}