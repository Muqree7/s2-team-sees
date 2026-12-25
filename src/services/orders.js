import { orderBlock } from '../features/opening-hours/hours.js'
import {
  collection,
  doc,
  onSnapshot,
  query,
  where,
  serverTimestamp,
  runTransaction,
  updateDoc,
  deleteDoc,
} from 'firebase/firestore'
import { db } from '../firebase.js'

export const STATUSES = ['Received', 'Preparing', 'Ready', 'Collected']

export async function placeOrders(user, cart, details) {
  const byVendor = new Map()
  for (const line of cart) {
    const lines = byVendor.get(line.item.vendorId) ?? []
    byVendor.set(line.item.vendorId, [...lines, line])
  }

  if (!navigator.onLine) throw new Error('Reconnect before ordering.')
  await runTransaction(db, async transaction => {
    // Finish every read before writing any order. Retry if stock changes.
    const shops = new Map()
    for (const [vendorId, lines] of byVendor) {
      const ref = doc(db, 'vendors', vendorId)
      const shop = (await transaction.get(ref)).data()
      if (!shop?.approved) throw new Error('Shop unavailable.')
      shops.set(vendorId, shop)
      for (const { item } of lines) {
        const current = (await transaction.get(doc(ref, 'menu', item.id))).data()
        const reason = orderBlock(shop, current)
        if (reason) throw new Error(item.name + ': ' + reason)
      }
    }
    for (const [vendorId, lines] of byVendor) {
      const ref = doc(collection(db, 'orders'))
      transaction.set(ref, {
        studentUid: user.uid,
        studentName: details.name,
        mahallah: details.mahallah,
        pickupTime: details.pickupTime,
        vendorId,
        vendorName: lines[0].item.vendorName,
        vendorOwnerUid: shops.get(vendorId).ownerUid ?? null,
        items: lines.map(({ item, qty }) => ({
          itemId: item.id,
          name: item.name,
          price: item.price,
          qty,
        })),
        total: lines.reduce((sum, { item, qty }) => sum + item.price * qty, 0),
        status: 'Received',
        createdAt: serverTimestamp(),
      })
    }
  })
}

export function subscribeToMyOrders(uid, onData, onError) {
  const q = query(collection(db, 'orders'), where('studentUid', '==', uid))
  return onSnapshot(
    q,
    (snapshot) => {
      const orders = snapshot.docs.map((d) => ({ id: d.id, ...d.data() }))
      orders.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) -
          (a.createdAt?.toMillis?.() ?? Date.now()),
      )
      onData(orders)
    },
    onError,
  )
}

export function subscribeToVendorOrders(ownerUid, onData, onError) {
  const q = query(collection(db, 'orders'), where('vendorOwnerUid', '==', ownerUid))
  return onSnapshot(
    q,
    (s) => onData(s.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}

export const updateOrderStatus = (orderId, status) =>
  updateDoc(doc(db, 'orders', orderId), { status })

export function changePickupTime(orderId, pickupTime) {
  return updateDoc(doc(db, 'orders', orderId), { pickupTime })
}

export function cancelOrder(orderId) {
  return deleteDoc(doc(db, 'orders', orderId))
}