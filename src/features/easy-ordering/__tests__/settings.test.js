import { beforeEach, describe, expect, it, vi } from 'vitest'
import { doc, onSnapshot, setDoc } from 'firebase/firestore'
import { db } from '../../../firebase.js'
import {
  DEFAULT_SETTINGS,
  normalizeSettings,
  saveSetting,
  settingsDocRef,
  subscribeToSettings,
} from '../settings.js'

vi.mock('../../../firebase.js', () => ({ db: { name: 'test-db' } }))

vi.mock('firebase/firestore', () => ({
  doc: vi.fn(),
  onSnapshot: vi.fn(),
  serverTimestamp: vi.fn(() => 'SERVER_TIME'),
  setDoc: vi.fn(),
}))

describe('easy-ordering settings service', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    doc.mockReturnValue({ path: 'users/u1/settings/preferences' })
    setDoc.mockResolvedValue(undefined)
  })

  it('stores preferences under the signed-in user only', () => {
    settingsDocRef('u1')
    expect(doc).toHaveBeenCalledWith(
      db,
      'users',
      'u1',
      'settings',
      'preferences',
    )
  })

  it('requires a uid before building a reference or saving', async () => {
    expect(() => settingsDocRef('')).toThrow(/signed-in user/i)
    await expect(saveSetting('', 'largeText', true)).rejects.toThrow(
      /signed-in user/i,
    )
    expect(setDoc).not.toHaveBeenCalled()
  })

  it('returns safe defaults and ignores malformed stored values', () => {
    expect(DEFAULT_SETTINGS).toEqual({
      largeText: false,
      highContrast: false,
    })
    expect(normalizeSettings(null)).toEqual(DEFAULT_SETTINGS)
    expect(
      normalizeSettings({ largeText: 'true', highContrast: 1 }),
    ).toEqual(DEFAULT_SETTINGS)
    expect(
      normalizeSettings({ largeText: true, highContrast: true, other: 'x' }),
    ).toEqual({ largeText: true, highContrast: true })
  })

  it('subscribes to the settings document and forwards snapshots and errors', () => {
    const unsubscribe = vi.fn()
    let emit
    onSnapshot.mockImplementation((ref, onData) => {
      emit = onData
      return unsubscribe
    })
    const onData = vi.fn()
    const onError = vi.fn()

    const stop = subscribeToSettings('u1', onData, onError)
    expect(stop).toBe(unsubscribe)
    expect(onSnapshot.mock.calls[0][0]).toEqual({
      path: 'users/u1/settings/preferences',
    })
    expect(onSnapshot.mock.calls[0][2]).toBe(onError)

    emit({
      exists: () => true,
      data: () => ({ largeText: true, highContrast: false }),
    })
    expect(onData).toHaveBeenLastCalledWith({
      largeText: true,
      highContrast: false,
    })

    emit({ exists: () => false })
    expect(onData).toHaveBeenLastCalledWith(DEFAULT_SETTINGS)
  })

  it('merges one boolean setting and a server timestamp into the document', async () => {
    await saveSetting('u1', 'highContrast', true)
    expect(setDoc).toHaveBeenCalledWith(
      { path: 'users/u1/settings/preferences' },
      { highContrast: true, updatedAt: 'SERVER_TIME' },
      { merge: true },
    )
  })

  it('rejects unknown keys and non-boolean values', async () => {
    await expect(saveSetting('u1', 'fontSize', 200)).rejects.toThrow(
      /unknown setting/i,
    )
    await expect(saveSetting('u1', 'largeText', 'yes')).rejects.toThrow(
      /true or false/i,
    )
    expect(setDoc).not.toHaveBeenCalled()
  })
})
