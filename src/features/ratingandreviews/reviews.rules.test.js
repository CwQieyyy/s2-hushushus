// Feature: Rating & Reviews
// Owner: 2419572

import { before, after, test } from "node:test";
import { readFileSync } from "node:fs";

import {
  initializeTestEnvironment,
  assertSucceeds,
} from "@firebase/rules-unit-testing";

import {
  doc,
  collection,
  getDocs,
  setDoc,
  updateDoc,
  deleteDoc,
  serverTimestamp,
} from "firebase/firestore";

let testEnv;

const shopId = "reviews-unit-test-shop";
const userId = "test-review-owner";

before(async () => {
  testEnv = await initializeTestEnvironment({
    projectId: "demo-hushushus",
    firestore: {
      host: "127.0.0.1",
      port: 8080,
      rules: readFileSync("firestore.rules", "utf8"),
    },
  });
});

after(async () => {
  if (testEnv) {
    await testEnv.cleanup();
  }
});

test("Guest can read reviews", async () => {
  const db = testEnv.unauthenticatedContext().firestore();

  await assertSucceeds(getDocs(collection(db, "vendors", shopId, "reviews")));
});

test("Authenticated owner can create, update and delete a review", async () => {
  const db = testEnv.authenticatedContext(userId).firestore();

  const reviewRef = doc(db, "vendors", shopId, "reviews", userId);

  await assertSucceeds(
    setDoc(reviewRef, {
      userId,
      userName: "Test Review Owner",
      rating: 5,
      comment: "Excellent food and service.",
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    }),
  );

  await assertSucceeds(
    updateDoc(reviewRef, {
      rating: 4,
      comment: "Good food and service.",
      updatedAt: serverTimestamp(),
    }),
  );

  await assertSucceeds(deleteDoc(reviewRef));
});
