import { collection, doc, onSnapshot, updateDoc } from 'firebase/firestore'
import { db } from '../../firebase.js'

export const ALLERGENS = [
  'Milk',
  'Eggs',
  'Peanuts',
  'Tree nuts',
  'Soy',
  'Wheat',
  'Fish',
  'Shellfish',
  'Sesame',
]

export const HALAL_STATUSES = [
  { value: 'unverified', label: 'Not yet verified' },
  { value: 'halal', label: 'Halal' },
  { value: 'not_certified', label: 'Not certified' },
]

export const DEFAULT_DIETARY_INFO = {
  allergens: [],
  allergenInfoVerified: false,
  halalInfo: {
    status: 'unverified',
    verified: false,
    certificationNumber: '',
  },
}

// B2 #1: Reads — listen to metadata too
export function subscribeMenuDietary(vendorId, { setItems, setFromCache, setError }) {
  const q = collection(db, 'vendors', vendorId, 'menu')
  return onSnapshot(
    q,
    { includeMetadataChanges: true },
    (snap) => {
      setFromCache(snap.metadata.fromCache)
      setItems(
        snap.docs.map((d) => ({
          id: d.id,
          ...d.data(),
          pending: d.metadata.hasPendingWrites, // still waiting on this phone
        }))
      )
    },
    (err) => setError?.(err.code)
  )
}

// B2 #2: Writes — don't wait, show "waiting to send"
export function saveDietaryInfo(vendorId, itemId, dietaryInfo, onError) {
  const itemRef = doc(db, 'vendors', vendorId, 'menu', itemId)

  updateDoc(itemRef, {
    allergens: dietaryInfo.allergens,
    allergenInfoVerified: dietaryInfo.allergenInfoVerified,
    halalInfo: dietaryInfo.halalInfo,
  }).catch((err) => onError?.(err.code)) // e.g. rejected by the rules after syncing
}