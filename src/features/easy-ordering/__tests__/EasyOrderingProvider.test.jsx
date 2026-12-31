import { act, renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '../../../hooks/useAuth.js'
import {
  subscribeToSettings,
  saveSetting,
} from '../settings.js'
import { EasyOrderingProvider } from '../EasyOrderingProvider.jsx'
import { useEasyOrdering } from '../useEasyOrdering.js'

vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: vi.fn() }))

vi.mock('../settings.js', () => ({
  DEFAULT_SETTINGS: Object.freeze({ largeText: false, highContrast: false }),
  SETTING_KEYS: ['largeText', 'highContrast'],
  subscribeToSettings: vi.fn(),
  saveSetting: vi.fn(),
}))

const DEFAULTS = { largeText: false, highContrast: false }

let subscriptions

function ProviderWrapper({ children }) {
  return <EasyOrderingProvider>{children}</EasyOrderingProvider>
}

function renderProvider() {
  return renderHook(() => useEasyOrdering(), { wrapper: ProviderWrapper })
}

describe('EasyOrderingProvider', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    subscriptions = []
    delete document.documentElement.dataset.easyLargeText
    delete document.documentElement.dataset.easyHighContrast

    useAuth.mockReturnValue({ user: { uid: 'u1' } })
    saveSetting.mockResolvedValue(undefined)
    subscribeToSettings.mockImplementation((uid, onData, onError) => {
      const unsubscribe = vi.fn()
      subscriptions.push({ uid, onData, onError, unsubscribe })
      return unsubscribe
    })
  })

  it('loads the signed-in user settings and applies them to the document', () => {
    const { result, unmount } = renderProvider()

    expect(subscriptions).toHaveLength(1)
    expect(subscriptions[0].uid).toBe('u1')
    expect(result.current.loading).toBe(true)

    act(() => {
      subscriptions[0].onData({ largeText: true, highContrast: true })
    })

    expect(result.current.settings).toEqual({
      largeText: true,
      highContrast: true,
    })
    expect(result.current.loading).toBe(false)
    expect(document.documentElement.dataset.easyLargeText).toBe('true')
    expect(document.documentElement.dataset.easyHighContrast).toBe('true')
    expect(result.current.error).toBeNull()

    unmount()
    expect(subscriptions[0].unsubscribe).toHaveBeenCalledTimes(1)
    expect(document.documentElement.dataset.easyLargeText).toBeUndefined()
    expect(document.documentElement.dataset.easyHighContrast).toBeUndefined()
  })

  it('exposes a subscription error and stops loading', () => {
    const { result } = renderProvider()
    act(() => {
      subscriptions[0].onError(new Error('permission-denied'))
    })

    expect(result.current.error).toBe('permission-denied')
    expect(result.current.loading).toBe(false)
    expect(result.current.settings).toEqual(DEFAULTS)
  })

  it('does not subscribe when signed out and refuses to save', async () => {
    useAuth.mockReturnValue({ user: null })
    const { result } = renderProvider()

    expect(subscribeToSettings).not.toHaveBeenCalled()
    expect(result.current.loading).toBe(false)
    expect(result.current.settings).toEqual(DEFAULTS)
    expect(document.documentElement.dataset.easyLargeText).toBeUndefined()

    let caught
    await act(async () => {
      try {
        await result.current.updateSetting('largeText', true)
      } catch (err) {
        caught = err
      }
    })
    expect(caught).toMatchObject({ message: expect.stringMatching(/sign in/i) })
    expect(saveSetting).not.toHaveBeenCalled()
  })

  it('drops the previous account settings immediately when the user changes', () => {
    const { result, rerender } = renderProvider()
    act(() => {
      subscriptions[0].onData({ largeText: true, highContrast: true })
    })
    expect(document.documentElement.dataset.easyLargeText).toBe('true')

    useAuth.mockReturnValue({ user: { uid: 'u2' } })
    rerender()

    expect(result.current.settings).toEqual(DEFAULTS)
    expect(result.current.loading).toBe(true)
    expect(document.documentElement.dataset.easyLargeText).toBeUndefined()
    expect(document.documentElement.dataset.easyHighContrast).toBeUndefined()
    expect(subscriptions).toHaveLength(2)
    expect(subscriptions[0].unsubscribe).toHaveBeenCalledTimes(1)
    expect(subscriptions[1].uid).toBe('u2')

    act(() => {
      subscriptions[1].onData({ largeText: false, highContrast: true })
    })
    expect(result.current.settings).toEqual({
      largeText: false,
      highContrast: true,
    })
    expect(document.documentElement.dataset.easyLargeText).toBeUndefined()
    expect(document.documentElement.dataset.easyHighContrast).toBe('true')
  })

  it('shows a change straight away and saves it for the current user', async () => {
    const { result } = renderProvider()
    act(() => {
      subscriptions[0].onData(DEFAULTS)
    })

    let resolveSave
    saveSetting.mockReturnValue(
      new Promise((resolve) => {
        resolveSave = resolve
      }),
    )

    let pending
    act(() => {
      pending = result.current.updateSetting('largeText', true)
    })
    await act(async () => {})

    expect(result.current.settings.largeText).toBe(true)
    expect(document.documentElement.dataset.easyLargeText).toBe('true')
    expect(saveSetting).toHaveBeenCalledWith('u1', 'largeText', true)

    await act(async () => {
      resolveSave()
      await pending
    })

    expect(result.current.settings.largeText).toBe(true)
  })

  it('rolls an optimistic change back to the server value when saving fails', async () => {
    const { result } = renderProvider()
    act(() => {
      subscriptions[0].onData(DEFAULTS)
    })
    saveSetting.mockRejectedValue(new Error('offline'))

    let pending
    act(() => {
      pending = result.current.updateSetting('highContrast', true)
    })
    expect(result.current.settings.highContrast).toBe(true)
    expect(document.documentElement.dataset.easyHighContrast).toBe('true')

    let caught
    await act(async () => {
      try {
        await pending
      } catch (err) {
        caught = err
      }
    })

    expect(caught).toMatchObject({ message: 'offline' })
    expect(result.current.settings.highContrast).toBe(false)
    expect(document.documentElement.dataset.easyHighContrast).toBeUndefined()
  })

  it('does not keep a failed optimistic value after signing out and back in', async () => {
    const { result, rerender } = renderProvider()
    act(() => {
      subscriptions[0].onData(DEFAULTS)
    })

    let rejectSave
    saveSetting.mockReturnValue(
      new Promise((_, reject) => {
        rejectSave = reject
      }),
    )

    let pending
    act(() => {
      pending = result.current.updateSetting('largeText', true)
    })
    await act(async () => {})
    expect(result.current.settings.largeText).toBe(true)

    useAuth.mockReturnValue({ user: null })
    rerender()
    expect(result.current.settings).toEqual(DEFAULTS)
    expect(document.documentElement.dataset.easyLargeText).toBeUndefined()

    await act(async () => {
      rejectSave(new Error('offline'))
      try {
        await pending
      } catch {
        // The failed write is expected; the next snapshot must still reset.
      }
    })

    useAuth.mockReturnValue({ user: { uid: 'u1' } })
    rerender()
    expect(subscriptions).toHaveLength(2)
    act(() => {
      subscriptions[1].onData(DEFAULTS)
    })

    expect(result.current.settings).toEqual(DEFAULTS)
    expect(document.documentElement.dataset.easyLargeText).toBeUndefined()
  })

  it('serializes rapid toggles so the last click is the final value', async () => {
    const { result } = renderProvider()
    act(() => {
      subscriptions[0].onData(DEFAULTS)
    })

    let resolveFirst
    let resolveSecond
    saveSetting
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveFirst = resolve
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise((resolve) => {
            resolveSecond = resolve
          }),
      )

    let first
    let second
    act(() => {
      first = result.current.updateSetting('largeText', true)
      second = result.current.updateSetting('largeText', false)
    })
    await act(async () => {})

    expect(result.current.settings.largeText).toBe(false)
    expect(saveSetting).toHaveBeenCalledTimes(1)
    expect(saveSetting).toHaveBeenLastCalledWith('u1', 'largeText', true)

    await act(async () => {
      resolveFirst()
      await first
    })

    expect(saveSetting).toHaveBeenCalledTimes(2)
    expect(saveSetting).toHaveBeenLastCalledWith('u1', 'largeText', false)
    expect(result.current.settings.largeText).toBe(false)
    expect(document.documentElement.dataset.easyLargeText).toBeUndefined()

    await act(async () => {
      resolveSecond()
      await second
    })
    expect(result.current.settings.largeText).toBe(false)
  })

  it('rejects invalid updates without writing to Firestore', async () => {
    const { result } = renderProvider()
    act(() => {
      subscriptions[0].onData(DEFAULTS)
    })

    await expect(result.current.updateSetting('fontSize', 200)).rejects.toThrow(
      /unknown setting/i,
    )
    await expect(
      result.current.updateSetting('largeText', 'yes'),
    ).rejects.toThrow(/true or false/i)
    expect(saveSetting).not.toHaveBeenCalled()
  })
})
