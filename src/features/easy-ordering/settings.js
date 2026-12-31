import { doc, onSnapshot, serverTimestamp, setDoc } from 'firebase/firestore'
import { db } from '../../firebase.js'

export const DEFAULT_SETTINGS = Object.freeze({
  largeText: false,
  highContrast: false,
})

export const SETTING_KEYS = Object.freeze(Object.keys(DEFAULT_SETTINGS))

// Stored at users/{uid}/settings/preferences so each account has its own copy.
const SETTINGS_COLLECTION = 'settings'
const SETTINGS_DOC_ID = 'preferences'

export function settingsDocRef(uid) {
  if (!uid || typeof uid !== 'string') {
    throw new Error('A signed-in user is required.')
  }
  return doc(db, 'users', uid, SETTINGS_COLLECTION, SETTINGS_DOC_ID)
}

export function normalizeSettings(raw) {
  return {
    largeText: raw?.largeText === true,
    highContrast: raw?.highContrast === true,
  }
}

export function subscribeToSettings(uid, onData, onError) {
  return onSnapshot(
    settingsDocRef(uid),
    (snap) => onData(normalizeSettings(snap.exists() ? snap.data() : null)),
    onError,
  )
}

export async function saveSetting(uid, key, value) {
  if (!SETTING_KEYS.includes(key)) {
    throw new Error(`Unknown setting: ${key}`)
  }
  if (typeof value !== 'boolean') {
    throw new Error(`Setting "${key}" must be true or false.`)
  }

  await setDoc(
    settingsDocRef(uid),
    { [key]: value, updatedAt: serverTimestamp() },
    { merge: true },
  )
}
