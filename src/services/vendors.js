import {
  addDoc,
  collection,
  collectionGroup,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { db } from '../firebase.js'

// Snapshot metadata stays local. Firestore owns persistence and write retries.
function withSyncState(snapshot) {
  return {
    id: snapshot.id,
    ...snapshot.data(),
    fromCache: snapshot.metadata.fromCache,
    pending: snapshot.metadata.hasPendingWrites,
  }
}

const list = (s) => s.docs.map((d) => ({ id: d.id, ...d.data() }))

export function subscribeToVendors(onData, onError) {
  const q = query(collection(db, 'vendors'), where('approved', '==', true))
  return onSnapshot(q, (s) => onData(list(s)), onError)
}

export function subscribeToVendor(vendorId, onData, onError) {
  return onSnapshot(
    doc(db, 'vendors', vendorId),
    { includeMetadataChanges: true },
    (snap) => onData(snap.exists() ? withSyncState(snap) : null),
    onError,
  )
}

export function subscribeToMenu(vendorId, onData, onError) {
  return onSnapshot(
    collection(db, 'vendors', vendorId, 'menu'),
    { includeMetadataChanges: true },
    (snapshot) => onData(snapshot.docs.map((d) => ({ vendorId, ...withSyncState(d) }))),
    onError,
  )
}

export function subscribeToMyVendor(uid, onData, onError) {
  const q = query(collection(db, 'vendors'), where('ownerUid', '==', uid))
  return onSnapshot(q, { includeMetadataChanges: true }, (s) => {
    onData(s.empty ? null : withSyncState(s.docs[0]))
  }, onError)
}

export function subscribeToPendingVendors(onData, onError) {
  const q = query(collection(db, 'vendors'), where('approved', '==', false))
  return onSnapshot(q, (s) => onData(list(s)), onError)
}

export function applyAsVendor(user, { name, location, openHours }) {
  return addDoc(collection(db, 'vendors'), {
    name,
    location,
    openHours,
    isOpen: false,
    approved: false,
    ownerUid: user.uid,
    createdAt: serverTimestamp(),
  })
}

export async function approveVendor(vendor) {
  const batch = writeBatch(db)
  batch.update(doc(db, 'vendors', vendor.id), { approved: true })
  batch.update(doc(db, 'users', vendor.ownerUid), { role: 'vendor' })
  await batch.commit()
}

export const setVendorOpen = (vendorId, isOpen) =>
  updateDoc(doc(db, 'vendors', vendorId), { isOpen })

export async function addMenuItem(vendorId, item) {
  const ref = doc(collection(db, 'vendors', vendorId, 'menu'))
  await setDoc(ref, { ...item, photoUrl: item.photoUrl || null, available: true })
}

export const setItemAvailable = (vendorId, itemId, available) =>
  updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), { available, shopId: vendorId })

export const deleteMenuItem = (vendorId, itemId) =>
  deleteDoc(doc(db, 'vendors', vendorId, 'menu', itemId))

// Personal Feature (Digit 5): Vendor sets daily special & end timestamp
export function setItemSpecial(vendorId, itemId, special, endsAtIso) {
  return updateDoc(doc(db, 'vendors', vendorId, 'menu', itemId), {
    special,
    specialEndsAt: special && endsAtIso ? Timestamp.fromDate(new Date(endsAtIso)) : null,
  })
}

export async function seedDemoData(vendors) {
  const batch = writeBatch(db)
  for (const { menu, id, ...vendor } of vendors) {
    batch.set(doc(db, 'vendors', id), { ...vendor, approved: true, ownerUid: null })
    for (const { id: itemId, ...item } of menu) {
      const itemData = { ...item }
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