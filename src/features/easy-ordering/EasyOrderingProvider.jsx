import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { useAuth } from '../../hooks/useAuth.js'
import { EasyOrderingContext } from './easy-ordering-context.js'
import {
  DEFAULT_SETTINGS,
  SETTING_KEYS,
  saveSetting,
  subscribeToSettings,
} from './settings.js'
import './easy-ordering.css'

function removePendingValue(pending, key, value) {
  if (pending[key] !== value) return pending
  const next = { ...pending }
  delete next[key]
  return next
}

function applyDocumentSettings(settings) {
  const root = document.documentElement
  if (settings.largeText) root.dataset.easyLargeText = 'true'
  else delete root.dataset.easyLargeText

  if (settings.highContrast) root.dataset.easyHighContrast = 'true'
  else delete root.dataset.easyHighContrast
}

export function EasyOrderingProvider({ children }) {
  const { user } = useAuth()
  const uid = user?.uid ?? null

  // All state records which account it belongs to. If the signed-in account
  // changes, values from the previous account are ignored immediately.
  const [state, setState] = useState({
    uid,
    confirmed: DEFAULT_SETTINGS,
    pending: {},
    loading: Boolean(uid),
    error: null,
  })

  const uidRef = useRef(uid)
  const dataUidRef = useRef(uid)
  const confirmedRef = useRef(DEFAULT_SETTINGS)
  const pendingRef = useRef({})
  const loadingRef = useRef(Boolean(uid))
  const queueRef = useRef(Promise.resolve())

  // Keep local refs scoped to one account without setting state in an effect.
  // State for a newly signed-in account is published by its first snapshot or
  // by a user action taken before that snapshot arrives.
  const ensureDataFor = useCallback((currentUid) => {
    if (dataUidRef.current === currentUid) return
    dataUidRef.current = currentUid
    confirmedRef.current = DEFAULT_SETTINGS
    pendingRef.current = {}
    loadingRef.current = Boolean(currentUid)
    queueRef.current = Promise.resolve()
  }, [])

  useEffect(() => {
    uidRef.current = uid
    // Also clears refs when signing out so a pending write from the old
    // session cannot leave an optimistic value behind on a later sign-in.
    ensureDataFor(uid)
    if (!uid) return undefined

    let active = true
    let unsubscribe = () => {}

    const handleSnapshot = (next) => {
      if (!active || uidRef.current !== uid) return
      ensureDataFor(uid)
      confirmedRef.current = next
      loadingRef.current = false
      setState({
        uid,
        confirmed: next,
        pending: pendingRef.current,
        loading: false,
        error: null,
      })
    }

    const handleError = (err) => {
      if (!active || uidRef.current !== uid) return
      ensureDataFor(uid)
      loadingRef.current = false
      setState({
        uid,
        confirmed: confirmedRef.current,
        pending: pendingRef.current,
        loading: false,
        error: err?.message || 'Could not load your accessibility settings.',
      })
    }

    try {
      unsubscribe = subscribeToSettings(uid, handleSnapshot, handleError)
    } catch (err) {
      handleError(err)
    }

    return () => {
      active = false
      unsubscribe()
    }
  }, [uid, ensureDataFor])

  const stateIsCurrent = state.uid === uid
  const visibleSettings = useMemo(
    () =>
      stateIsCurrent
        ? { ...state.confirmed, ...state.pending }
        : DEFAULT_SETTINGS,
    [stateIsCurrent, state.confirmed, state.pending],
  )
  const visibleLoading = stateIsCurrent ? state.loading : Boolean(uid)
  const visibleError = stateIsCurrent ? state.error : null

  useEffect(() => {
    applyDocumentSettings(visibleSettings)
  }, [visibleSettings])

  useEffect(() => () => {
    const root = document.documentElement
    delete root.dataset.easyLargeText
    delete root.dataset.easyHighContrast
  }, [])

  const updateSetting = useCallback(
    async (key, value) => {
      const currentUid = uidRef.current
      if (!currentUid) {
        throw new Error('Sign in to change your accessibility settings.')
      }
      if (!SETTING_KEYS.includes(key)) {
        throw new Error(`Unknown setting: ${key}`)
      }
      if (typeof value !== 'boolean') {
        throw new Error(`Setting "${key}" must be true or false.`)
      }

      ensureDataFor(currentUid)

      // Show the change straight away; Firestore is the source of truth.
      const nextPending = { ...pendingRef.current, [key]: value }
      pendingRef.current = nextPending
      setState({
        uid: currentUid,
        confirmed: confirmedRef.current,
        pending: nextPending,
        loading: loadingRef.current,
        error: null,
      })

      // Serialize writes so fast double-clicks cannot be saved out of order.
      const write = queueRef.current
        .catch(() => {})
        .then(() => saveSetting(currentUid, key, value))
      queueRef.current = write

      try {
        await write
        if (uidRef.current !== currentUid) return

        const remainingPending = removePendingValue(
          pendingRef.current,
          key,
          value,
        )
        pendingRef.current = remainingPending

        const nextConfirmed = { ...confirmedRef.current, [key]: value }
        confirmedRef.current = nextConfirmed
        setState({
          uid: currentUid,
          confirmed: nextConfirmed,
          pending: remainingPending,
          loading: loadingRef.current,
          error: null,
        })
      } catch (err) {
        if (uidRef.current !== currentUid) throw err

        // Drop only this failed optimistic value. A newer click for the same
        // setting has already replaced it, so leave that newer value alone.
        const remainingPending = removePendingValue(
          pendingRef.current,
          key,
          value,
        )
        pendingRef.current = remainingPending
        setState({
          uid: currentUid,
          confirmed: confirmedRef.current,
          pending: remainingPending,
          loading: loadingRef.current,
          error: null,
        })
        throw err
      }
    },
    [ensureDataFor],
  )

  const value = useMemo(
    () => ({
      settings: visibleSettings,
      loading: visibleLoading,
      error: visibleError,
      updateSetting,
    }),
    [visibleSettings, visibleLoading, visibleError, updateSetting],
  )

  return (
    <EasyOrderingContext.Provider value={value}>
      {children}
    </EasyOrderingContext.Provider>
  )
}
