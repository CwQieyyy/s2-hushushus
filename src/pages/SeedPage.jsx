
import { useState } from 'react'
import {
  collection,
  getDocs,
  writeBatch,
  doc,
} from 'firebase/firestore'
import { db } from '../firebase.js'

function SeedPage() {
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')

  async function handleSeed() {
    const confirmed = window.confirm(
      'Are you sure you want to load all five demo shops into Firestore?'
    )

    if (!confirmed) return

    setLoading(true)
    setMessage('')
    setError('')

    try {
      const existingShops = await getDocs(
        collection(db, 'vendors')
      )

      if (!existingShops.empty) {
        throw new Error(
          'The vendors collection already contains data. Seeding was stopped to avoid overwriting shop ownership.'
        )
      }

      const response = await fetch('/api/vendors.json')

      if (!response.ok) {
        throw new Error('Unable to load vendors.json')
      }

      const vendors = await response.json()

      if (vendors.length !== 5) {
        throw new Error(
          `Expected 5 shops, but found ${vendors.length}.`
        )
      }

      const batch = writeBatch(db)

      vendors.forEach((vendor) => {
        batch.set(
          doc(db, 'vendors', vendor.id),
          {
            ...vendor,
            approved: true,
            ownerUid: null,
          }
        )
      })

      await batch.commit()

      setMessage(
        `Successfully seeded ${vendors.length} shops into Firestore!`
      )
    } catch (err) {
      console.error('Seeding error:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section>
      <h2>Load Demo Data</h2>

      <p>
        This page allows the administrator to load all five
        CampusEats shops into Firestore.
      </p>

      <button
        type="button"
        onClick={handleSeed}
        disabled={loading}
      >
        {loading ? 'Loading...' : 'Load demo data'}
      </button>

      {message && <p>{message}</p>}
      {error && <p role="alert">{error}</p>}
    </section>
  )
}

export default SeedPage
