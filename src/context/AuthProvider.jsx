
import { useEffect, useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  onAuthStateChanged,
  updateProfile,
} from 'firebase/auth'

import { auth } from '../firebase.js'
import { AuthContext } from './auth-context.js'
import {
  ensureUserProfile,
  subscribeToProfile,
} from '../services/users.js'

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let stopProfile = () => {}
    let active = true

    const stopAuth = onAuthStateChanged(auth, async (firebaseUser) => {
      stopProfile()
      stopProfile = () => {}

      if (!active) return

      setUser(firebaseUser)
      setProfile(null)

      if (!firebaseUser) {
        setLoading(false)
        return
      }

      setLoading(true)

      try {
        await ensureUserProfile(firebaseUser)

        if (!active) return

        stopProfile = subscribeToProfile(
          firebaseUser.uid,
          (p) => {
            if (!active) return
            setProfile(p)
            setLoading(false)
          },
          (error) => {
            console.error('Profile subscription failed:', error)
            if (active) setLoading(false)
          },
        )
      } catch (error) {
        console.error('User profile initialization failed:', error)
        if (active) {
          setProfile(null)
          setLoading(false)
        }
      }
    })

    return () => {
      active = false
      stopAuth()
      stopProfile()
    }
  }, [])

  async function register(name, email, password) {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password,
    )

    await updateProfile(credential.user, {
      displayName: name,
    })

    // onAuthStateChanged handles Firestore profile creation.
    return credential.user
  }

  function login(email, password) {
    return signInWithEmailAndPassword(auth, email, password)
  }

  function loginWithGoogle() {
    return signInWithPopup(auth, new GoogleAuthProvider())
  }

  function logout() {
    return signOut(auth)
  }

  const role = profile?.role ?? null

  const value = {
    user,
    profile,
    role,
    loading,
    register,
    login,
    loginWithGoogle,
    logout,
  }

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  )
}
