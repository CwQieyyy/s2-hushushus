import {
  collection,
  doc,
  onSnapshot,
  query,
  setDoc,
  where,
} from "firebase/firestore";
import { db } from "../../firebase.js";

// Listen for the shop's preparation time.
export function subscribeToPrepMinutes(shopId, onChange, onError) {
  const settingsRef = doc(db, "shopQueueSettings", shopId);

  return onSnapshot(
    settingsRef,
    (snapshot) => {
      const minutes = snapshot.exists()
        ? snapshot.data().prepMinutes
        : 10;

      onChange(minutes);
    },
    onError,
  );
}

// Allow the shop owner to update the preparation time.
export function updatePrepMinutes(shopId, minutes) {
  if (!Number.isInteger(minutes) || minutes < 1 || minutes > 120) {
    throw new Error("Preparation time must be between 1 and 120 minutes.");
  }

  const settingsRef = doc(db, "shopQueueSettings", shopId);

  return setDoc(
    settingsRef,
    { prepMinutes: minutes },
    { merge: true },
  );
}

// Listen for active orders belonging to one shop.
export function subscribeToActiveOrders(shopId, onChange, onError) {
  const ordersRef = collection(db, "shopQueues", shopId, "orders");

  const activeOrdersQuery = query(
    ordersRef,
    where("status", "in", ["pending", "preparing"]),
  );

  return onSnapshot(
    activeOrdersQuery,
    (snapshot) => {
      onChange(snapshot.size);
    },
    onError,
  );
}

// Calculate the estimated waiting time.
export function calculateWaitingTime(activeOrders, prepMinutes) {
  return activeOrders * prepMinutes;
}
