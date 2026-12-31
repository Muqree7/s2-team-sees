import { collection, getDocs } from 'firebase/firestore'
import { db } from '../../firebase.js'

function positiveQuantity(value) {
  if (!Number.isFinite(value) || value <= 0) return 0
  return Math.floor(value)
}

/**
 * Match a past order against the vendor's current menu.
 * Current names/prices are used so a reorder cannot charge an old price, and
 * unavailable or removed items are reported instead of silently added.
 */
export function buildReorderPreview(order, menuItems = []) {
  const menuById = new Map(
    menuItems.filter((item) => item?.id).map((item) => [item.id, item]),
  )
  const items = []
  const skipped = []

  for (const line of order?.items ?? []) {
    if (!line?.itemId) continue

    const current = menuById.get(line.itemId)
    const name = current?.name || line.name || 'Item'
    const price = current?.price

    if (
      !current ||
      current.available === false ||
      typeof price !== 'number' ||
      !Number.isFinite(price)
    ) {
      skipped.push(name)
      continue
    }

    const qty = positiveQuantity(line.qty)
    if (qty === 0) continue

    items.push({
      item: {
        ...current,
        id: current.id,
        name,
        price,
        vendorId: order.vendorId,
        vendorName: order.vendorName,
        vendorOwnerUid: order.vendorOwnerUid ?? null,
      },
      qty,
    })
  }

  return { items, skipped }
}

export async function fetchReorderPreview(order) {
  if (!order?.vendorId) {
    throw new Error('This order is missing its vendor information.')
  }

  const snapshot = await getDocs(
    collection(db, 'vendors', order.vendorId, 'menu'),
  )
  const menuItems = snapshot.docs.map((menuDoc) => ({
    id: menuDoc.id,
    ...menuDoc.data(),
  }))

  return buildReorderPreview(order, menuItems)
}
