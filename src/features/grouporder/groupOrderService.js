// Feature: Group Orders
// Owner: 2413110

import {
  collection,
  doc,
  getDoc,
  onSnapshot,
  runTransaction,
  serverTimestamp,
  addDoc,
  updateDoc,
  setDoc,
} from "firebase/firestore";
import { db } from "../../firebase.js";

function generateJoinCode() {
  return crypto.randomUUID().replaceAll("-", "").slice(0, 6).toUpperCase();
}

export async function createGroupOrder({ shopId, groupName, user }) {
  if (!user) throw new Error("Please sign in first.");
  if (!shopId || !groupName.trim()) {
    throw new Error("Shop and group name are required.");
  }

  const groupRef = doc(collection(db, "groupOrders"));
  const memberRef = doc(db, "groupOrders", groupRef.id, "members", user.uid);
  const userGroupRef = doc(db, "users", user.uid, "groupOrders", groupRef.id);

  let joinCode;
  let codeRef;

  for (let attempt = 0; attempt < 5; attempt++) {
    joinCode = generateJoinCode();
    codeRef = doc(db, "groupOrderCodes", joinCode);

    const codeExists = await getDoc(codeRef);
    if (!codeExists.exists()) break;

    codeRef = null;
  }

  if (!codeRef) {
    throw new Error(
      "Could not generate a unique joining code. Please try again.",
    );
  }

  await runTransaction(db, async (transaction) => {
    const existingCode = await transaction.get(codeRef);
    if (existingCode.exists()) {
      throw new Error("Joining code already exists. Please try again.");
    }

    transaction.set(groupRef, {
      shopId,
      groupName: groupName.trim(),
      joinCode,
      createdBy: user.uid,
      createdByName: user.displayName || user.email || "Organiser",
      status: "open",
      createdAt: serverTimestamp(),
    });

    transaction.set(memberRef, {
      uid: user.uid,
      displayName: user.displayName || user.email || "Organiser",
      joinedAt: serverTimestamp(),
    });

    transaction.set(codeRef, {
      groupOrderId: groupRef.id,
      createdBy: user.uid,
    });
  });

  await setDoc(userGroupRef, {
    groupOrderId: groupRef.id,
    shopId,
    groupName: groupName.trim(),
    joinedAt: serverTimestamp(),
  });

  return { groupOrderId: groupRef.id, joinCode };
}

export async function joinGroupOrder({ joinCode, user }) {
  if (!user) throw new Error("Please sign in first.");

  const normalisedCode = joinCode.trim().toUpperCase();
  const codeRef = doc(db, "groupOrderCodes", normalisedCode);
  const codeSnapshot = await getDoc(codeRef);

  if (!codeSnapshot.exists()) {
    throw new Error("Invalid joining code.");
  }

  const { groupOrderId } = codeSnapshot.data();
  const groupRef = doc(db, "groupOrders", groupOrderId);
  const memberRef = doc(db, "groupOrders", groupOrderId, "members", user.uid);
  const userGroupRef = doc(db, "users", user.uid, "groupOrders", groupOrderId);

  let groupData;

  await runTransaction(db, async (transaction) => {
    const groupSnapshot = await transaction.get(groupRef);

    if (!groupSnapshot.exists()) {
      throw new Error("This group order no longer exists.");
    }

    groupData = groupSnapshot.data();

    if (groupData.status !== "open") {
      throw new Error("This group order is already closed.");
    }

    transaction.set(memberRef, {
      uid: user.uid,
      displayName: user.displayName || user.email || "Member",
      joinedAt: serverTimestamp(),
    });
  });

  await setDoc(userGroupRef, {
    groupOrderId,
    shopId: groupData.shopId,
    groupName: groupData.groupName,
    joinedAt: serverTimestamp(),
  });

  return groupOrderId;
}

export function subscribeToGroupOrder(groupOrderId, onUpdate, onError) {
  let group = null;
  let members = [];
  let items = [];

  function publish() {
    if (group) onUpdate({ group, members, items });
  }

  const groupUnsubscribe = onSnapshot(
    doc(db, "groupOrders", groupOrderId),
    (snapshot) => {
      group = snapshot.exists()
        ? { id: snapshot.id, ...snapshot.data() }
        : null;
      publish();
    },
    onError,
  );

  const membersUnsubscribe = onSnapshot(
    collection(db, "groupOrders", groupOrderId, "members"),
    (snapshot) => {
      members = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));
      publish();
    },
    onError,
  );

  const itemsUnsubscribe = onSnapshot(
    collection(db, "groupOrders", groupOrderId, "items"),
    (snapshot) => {
      items = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));
      publish();
    },
    onError,
  );

  return () => {
    groupUnsubscribe();
    membersUnsubscribe();
    itemsUnsubscribe();
  };
}

export async function addGroupOrderItem({ groupOrderId, item, user }) {
  if (!user) throw new Error("Please sign in first.");

  return addDoc(collection(db, "groupOrders", groupOrderId, "items"), {
    menuItemId: item.id,
    itemName: item.name,
    price: item.price,
    quantity: 1,
    addedBy: user.uid,
    addedByName: user.displayName || user.email || "Member",
    createdAt: serverTimestamp(),
  });
}

export async function closeGroupOrder(groupOrderId) {
  await updateDoc(doc(db, "groupOrders", groupOrderId), {
    status: "closed",
    closedAt: serverTimestamp(),
  });
}

export function subscribeToUserGroupOrders(userId, onUpdate, onError) {
  let history = [];
  const groupUnsubscribers = new Map();
  const groupStatuses = new Map();

  function publish() {
    onUpdate(
      history.map((group) => ({
        ...group,
        status: groupStatuses.get(group.groupOrderId) || "loading",
      })),
    );
  }

  const historyUnsubscribe = onSnapshot(
    collection(db, "users", userId, "groupOrders"),
    (snapshot) => {
      history = snapshot.docs.map((item) => ({
        id: item.id,
        ...item.data(),
      }));

      const currentIds = new Set(history.map((group) => group.groupOrderId));

      for (const [groupId, unsubscribe] of groupUnsubscribers) {
        if (!currentIds.has(groupId)) {
          unsubscribe();
          groupUnsubscribers.delete(groupId);
          groupStatuses.delete(groupId);
        }
      }

      for (const group of history) {
        const groupId = group.groupOrderId;

        if (!groupUnsubscribers.has(groupId)) {
          const unsubscribe = onSnapshot(
            doc(db, "groupOrders", groupId),
            (groupSnapshot) => {
              groupStatuses.set(
                groupId,
                groupSnapshot.exists()
                  ? groupSnapshot.data().status
                  : "unavailable",
              );
              publish();
            },
            onError,
          );

          groupUnsubscribers.set(groupId, unsubscribe);
        }
      }

      publish();
    },
    onError,
  );

  return () => {
    historyUnsubscribe();
    groupUnsubscribers.forEach((unsubscribe) => unsubscribe());
  };
}
