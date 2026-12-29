
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../../../firebase.js'

const COLLECTION_NAME = 'menuInformation'

export async function getMenuInformation(menuItemId) {
  const itemRef = doc(db, COLLECTION_NAME, menuItemId)
  const snapshot = await getDoc(itemRef)

  if (!snapshot.exists()) {
    return null
  }

  return snapshot.data()
}

export async function saveMenuInformation({
  vendorId,
  menuItemId,
  halalStatus,
  allergens,
  notes = '',
}) {
  const itemRef = doc(db, COLLECTION_NAME, menuItemId)

  const information = {
    vendorId,
    menuItemId,
    halalStatus,
    allergens,
    notes,
    updatedAt: serverTimestamp(),
  }

  await setDoc(itemRef, information, { merge: true })

  return information
}
