
import { useEffect, useState } from 'react'
import { useAuth } from '../../../hooks/useAuth.js'
import { useMenuInformation } from '../hooks/useMenuInformation.js'

const ALLERGEN_OPTIONS = [
  'Milk',
  'Eggs',
  'Peanuts',
  'Tree Nuts',
  'Soy',
  'Wheat',
  'Fish',
  'Shellfish',
  'Sesame',
]

function AllergenHalalManager({ vendor, onClose }) {
  const { user, userRole } = useAuth()

  const [selectedItemId, setSelectedItemId] = useState(
    vendor?.menu?.[0]?.id || ''
  )
  const [halalStatus, setHalalStatus] = useState('not_specified')
  const [allergens, setAllergens] = useState([])
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  const {
    information,
    saveInformation,
    loading,
  } = useMenuInformation(selectedItemId)

  useEffect(() => {
    if (information) {
      setHalalStatus(information.halalStatus || 'not_specified')
      setAllergens(information.allergens || [])
      setNotes(information.notes || '')
    } else {
      setHalalStatus('not_specified')
      setAllergens([])
      setNotes('')
    }

    setMessage('')
  }, [information])

  if (userRole !== 'vendor' && userRole !== 'admin') {
    return <p>You are not authorised to manage this information.</p>
  }

  if (!vendor || !vendor.menu?.length) {
    return <p>No menu items are available for this vendor.</p>
  }

  function toggleAllergen(allergen) {
    setAllergens((current) =>
      current.includes(allergen)
        ? current.filter((item) => item !== allergen)
        : [...current, allergen]
    )
  }

  async function handleSave(event) {
    event.preventDefault()

    if (!selectedItemId || !user) return

    try {
      setSaving(true)
      setMessage('')

      await saveInformation({
        vendorId: vendor.id,
        menuItemId: selectedItemId,
        halalStatus,
        allergens,
        notes,
      })

      setMessage('Information saved successfully.')
    } catch (error) {
      setMessage(`Unable to save information: ${error.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="allergen-manager">
      <h3>Allergen & Halal Management</h3>

      <form onSubmit={handleSave}>
        <div className="allergen-section">
          <label htmlFor="menu-item">Menu Item</label>
          <select
            id="menu-item"
            value={selectedItemId}
            onChange={(event) => setSelectedItemId(event.target.value)}
          >
            {vendor.menu.map((item) => (
              <option key={item.id} value={item.id}>
                {item.name}
              </option>
            ))}
          </select>
        </div>

        {loading ? (
          <p>Loading saved information...</p>
        ) : (
          <>
            <div className="allergen-section">
              <label htmlFor="halal-status">Halal Status</label>
              <select
                id="halal-status"
                value={halalStatus}
                onChange={(event) => setHalalStatus(event.target.value)}
              >
                <option value="not_specified">Not Specified</option>
                <option value="certified">Halal Certified</option>
                <option value="vendor_declared">Vendor Declared Halal</option>
                <option value="non_halal">Non-Halal</option>
              </select>
            </div>

            <div className="allergen-section">
              <fieldset>
                <legend>Allergens Present</legend>

                <div className="allergen-options">
                  {ALLERGEN_OPTIONS.map((allergen) => (
                    <label key={allergen}>
                      <input
                        type="checkbox"
                        checked={allergens.includes(allergen)}
                        onChange={() => toggleAllergen(allergen)}
                      />
                      {allergen}
                    </label>
                  ))}
                </div>
              </fieldset>
            </div>

            <div className="allergen-section">
              <label htmlFor="allergen-notes">Additional Notes</label>
              <textarea
                id="allergen-notes"
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="Enter additional ingredient or allergy information"
              />
            </div>

            <button type="submit" disabled={saving || !selectedItemId}>
              {saving ? 'Saving...' : 'Save Information'}
            </button>
          </>
        )}

        {message && <p role="status">{message}</p>}
      </form>

      {onClose && (
        <button type="button" onClick={onClose}>
          Close
        </button>
      )}
    </section>
  )
}

export default AllergenHalalManager
