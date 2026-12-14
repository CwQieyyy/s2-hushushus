// Feature: Rating & Reviews
// Owner: 2419572

import {
  getFirestore,
  connectFirestoreEmulator,
  collection,
  doc,
  onSnapshot,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";
import { app } from "../../firebase.js";

const db = getFirestore(app);

if (import.meta.env.VITE_USE_EMULATORS === "true") {
  connectFirestoreEmulator(db, "127.0.0.1", 8080);
}

export function subscribeToReviews(shopId, onData, onError) {
  const reviewsRef = collection(db, "vendors", shopId, "reviews");

  return onSnapshot(
    reviewsRef,
    (snapshot) => {
      const reviews = snapshot.docs.map((document) => ({
        id: document.id,
        ...document.data(),
      }));

      reviews.sort(
        (a, b) => (b.createdAt?.seconds ?? 0) - (a.createdAt?.seconds ?? 0),
      );

      onData(reviews);
    },
    onError,
  );
}

//create new review
export async function createReview(shopId, user, rating, comment) {
  const reviewRef = doc(db, "vendors", shopId, "reviews", user.uid);

  await setDoc(reviewRef, {
    userId: user.uid,
    userName: user.displayName || "CampusEats User",
    rating,
    comment: comment.trim(),
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
}

//update existing review
export async function updateReview(shopId, userId, rating, comment) {
  const reviewRef = doc(db, "vendors", shopId, "reviews", userId);

  await updateDoc(reviewRef, {
    rating,
    comment: comment.trim(),
    updatedAt: serverTimestamp(),
  });
}

//delete review
export async function deleteReview(shopId, userId) {
  const reviewRef = doc(db, "vendors", shopId, "reviews", userId);

  await deleteDoc(reviewRef);
}
