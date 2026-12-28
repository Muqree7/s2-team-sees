
import { doc, updateDoc } from 'firebase/firestore'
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

export async function saveDietaryInfo(vendorId, itemId, dietaryInfo) {
  const itemRef = doc(db, 'vendors', vendorId, 'menu', itemId)

  await updateDoc(itemRef, {
    allergens: dietaryInfo.allergens,
    allergenInfoVerified: dietaryInfo.allergenInfoVerified,
    halalInfo: dietaryInfo.halalInfo,
  })
}
