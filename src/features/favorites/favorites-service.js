import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "firebase/firestore";
import { db } from "../../firebase.js";

export function subscribeToFavorites(uid, onChange, onError) {
  const favoritesRef = collection(db, "users", uid, "favourites");

  return onSnapshot(
    favoritesRef,
    { includeMetadataChanges: true },
    (snapshot) => {
      const favorites = snapshot.docs.map((favoriteDoc) => ({
        ...favoriteDoc.data(),
        id: favoriteDoc.id,
        hasPendingWrites: favoriteDoc.metadata.hasPendingWrites,
      }));

      favorites.sort((a, b) => getSavedAt(b.savedAt) - getSavedAt(a.savedAt));
      onChange({
        favorites,
        fromCache: snapshot.metadata.fromCache,
        hasPendingWrites: snapshot.metadata.hasPendingWrites,
      });
    },
    onError,
  );
}

export function saveFavorite(uid, item, vendor) {
  const favoriteRef = doc(db, "users", uid, "favourites", item.id);

  return setDoc(favoriteRef, {
    itemId: item.id,
    vendorId: vendor.id,
    vendorName: vendor.name,
    itemName: item.name,
    description: item.description || "",
    price: Number(item.price),
    category: item.category || "",
    available: item.available !== false,
    savedAt: serverTimestamp(),
  });
}

export function deleteFavorite(uid, itemId) {
  const favoriteRef = doc(db, "users", uid, "favourites", itemId);
  return deleteDoc(favoriteRef);
}

function getSavedAt(value) {
  if (value && typeof value.toMillis === "function") return value.toMillis();
  if (value && typeof value.seconds === "number") return value.seconds * 1000;
  return 0;
}
