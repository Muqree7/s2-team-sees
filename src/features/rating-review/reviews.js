import {
  doc,
  setDoc,
  onSnapshot,
  collection,
  query,
  where,
  serverTimestamp,
} from 'firebase/firestore'
import { db } from '../../firebase.js'

// One review per order: document ID is the order ID.
export async function submitReview(order, user, rating, text) {
  const ref = doc(db, 'reviews', order.id)
  await setDoc(ref, {
    orderId: order.id,
    vendorId: order.vendorId,
    vendorName: order.vendorName,
    studentUid: user.uid,
    studentName: order.studentName ?? user.displayName ?? '',
    rating,
    text: text.trim(),
    createdAt: serverTimestamp(),
  })
}

// Live list of reviews for one vendor (newest first)
export function subscribeToVendorReviews(vendorId, onData, onError) {
  const q = query(collection(db, 'reviews'), where('vendorId', '==', vendorId))
  return onSnapshot(
    q,
    (snap) => {
      const reviews = snap.docs.map((d) => ({ id: d.id, ...d.data() }))
      reviews.sort(
        (a, b) =>
          (b.createdAt?.toMillis?.() ?? Date.now()) -
          (a.createdAt?.toMillis?.() ?? Date.now()),
      )
      onData(reviews)
    },
    onError,
  )
}

// Live list of the signed-in student's reviews (so we can show "Reviewed")
export function subscribeToMyReviews(uid, onData, onError) {
  const q = query(collection(db, 'reviews'), where('studentUid', '==', uid))
  return onSnapshot(
    q,
    (snap) => onData(snap.docs.map((d) => ({ id: d.id, ...d.data() }))),
    onError,
  )
}