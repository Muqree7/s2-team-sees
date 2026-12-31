import { beforeEach, describe, expect, it, vi } from 'vitest'
import { collection, getDocs } from 'firebase/firestore'
import { db } from '../../../firebase.js'
import {
  buildReorderPreview,
  fetchReorderPreview,
} from '../reorder.js'

vi.mock('../../../firebase.js', () => ({ db: { name: 'test-db' } }))

vi.mock('firebase/firestore', () => ({
  collection: vi.fn(),
  getDocs: vi.fn(),
}))

const order = {
  id: 'o1',
  vendorId: 'v1',
  vendorName: 'Ali Cafe',
  vendorOwnerUid: 'owner-1',
  items: [
    { itemId: 'a', name: 'Old Nasi Lemak', price: 5, qty: 2 },
    { itemId: 'b', name: 'Old Rendang', price: 9, qty: 1 },
    { itemId: 'c', name: 'Removed Dish', price: 4, qty: 1 },
    { itemId: 'd', name: 'Zero Quantity', price: 3, qty: 0 },
    { itemId: 'e', name: 'Broken Price', price: 3, qty: 1 },
  ],
}

const menu = [
  {
    id: 'a',
    name: 'Nasi Lemak Special',
    description: 'Coconut rice',
    price: 8.5,
    available: true,
    vendorId: 'wrong-vendor',
  },
  {
    id: 'b',
    name: 'Beef Rendang',
    price: 10,
    available: false,
  },
  {
    id: 'd',
    name: 'Zero Quantity',
    price: 3,
    available: true,
  },
  {
    id: 'e',
    name: 'Broken Price',
    price: 'not-a-number',
    available: true,
  },
]

describe('buildReorderPreview', () => {
  it('uses current menu prices and vendor details, and reports unavailable items', () => {
    const preview = buildReorderPreview(order, menu)

    expect(preview.items).toHaveLength(1)
    expect(preview.items[0]).toEqual({
      item: {
        id: 'a',
        name: 'Nasi Lemak Special',
        description: 'Coconut rice',
        price: 8.5,
        available: true,
        vendorId: 'v1',
        vendorName: 'Ali Cafe',
        vendorOwnerUid: 'owner-1',
      },
      qty: 2,
    })
    expect(preview.skipped).toEqual([
      'Beef Rendang',
      'Removed Dish',
      'Broken Price',
    ])
  })

  it('returns no skipped items when everything is still available', () => {
    const preview = buildReorderPreview(
      {
        ...order,
        items: [{ itemId: 'a', name: 'Old name', price: 5, qty: 3 }],
      },
      menu,
    )
    expect(preview.skipped).toEqual([])
    expect(preview.items[0].qty).toBe(3)
  })

  it('handles a missing item list', () => {
    expect(buildReorderPreview({ vendorId: 'v1' }, menu)).toEqual({
      items: [],
      skipped: [],
    })
  })
})

describe('fetchReorderPreview', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('reads the vendor menu and matches it to the order', async () => {
    collection.mockReturnValue({ path: 'vendors/v1/menu' })
    getDocs.mockResolvedValue({
      docs: [
        {
          id: 'a',
          data: () => ({
            name: 'Nasi Lemak Special',
            price: 8.5,
            available: true,
          }),
        },
      ],
    })

    const preview = await fetchReorderPreview({
      ...order,
      items: [{ itemId: 'a', name: 'Old', price: 5, qty: 1 }],
    })

    expect(collection).toHaveBeenCalledWith(db, 'vendors', 'v1', 'menu')
    expect(getDocs).toHaveBeenCalledWith({ path: 'vendors/v1/menu' })
    expect(preview.items[0].item.price).toBe(8.5)
    expect(preview.skipped).toEqual([])
  })

  it('rejects an order without vendor information', async () => {
    await expect(
      fetchReorderPreview({ ...order, vendorId: undefined }),
    ).rejects.toThrow(/vendor information/i)
    expect(getDocs).not.toHaveBeenCalled()
  })
})
