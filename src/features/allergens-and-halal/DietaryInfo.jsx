
import { useState } from 'react'
import {
  ALLERGENS,
  HALAL_STATUSES,
  saveDietaryInfo,
} from './dietaryInfo.js'

export default function DietaryInfo({ item, vendorId }) {
  const [allergens, setAllergens] = useState(item.allergens || [])
  const [allergenInfoVerified, setAllergenInfoVerified] = useState(
    item.allergenInfoVerified ?? false
  )

  const [halalInfo, setHalalInfo] = useState({
    status: item.halalInfo?.status || 'unverified',
    verified: item.halalInfo?.verified ?? false,
    certificationNumber: item.halalInfo?.certificationNumber || '',
  })

  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)

  function toggleAllergen(allergen) {
    setAllergens((prev) =>
      prev.includes(allergen)
        ? prev.filter((value) => value !== allergen)
        : [...prev, allergen]
    )
  }

  async function handleSave() {
    setSaving(true)
    setMessage('')

    try {
      await saveDietaryInfo(vendorId, item.id, {
        allergens,
        allergenInfoVerified,
        halalInfo,
      })

      setMessage('Dietary information saved.')
    } catch (error) {
      setMessage(`Failed to save: ${error.message}`)
    } finally {
      setSaving(false)
    }
  }

  return (
    <div style={{ marginTop: '1rem', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px' }}>
      <h4>Allergen information</h4>

      {ALLERGENS.map((allergen) => (
        <label key={allergen} style={{ display: 'inline-block', margin: '0.3rem 0.7rem 0.3rem 0' }}>
          <input
            type="checkbox"
            checked={allergens.includes(allergen)}
            onChange={() => toggleAllergen(allergen)}
          />{' '}
          {allergen}
        </label>
      ))}

      <p>
        <label>
          <input
            type="checkbox"
            checked={allergenInfoVerified}
            onChange={(e) => setAllergenInfoVerified(e.target.checked)}
          />{' '}
          Allergen information verified
        </label>
      </p>

      <h4>Halal information</h4>

      <label>
        Halal status
        <select
          value={halalInfo.status}
          onChange={(e) =>
            setHalalInfo((prev) => ({
              ...prev,
              status: e.target.value,
            }))
          }
        >
          {HALAL_STATUSES.map((status) => (
            <option key={status.value} value={status.value}>
              {status.label}
            </option>
          ))}
        </select>
      </label>

      <p>
        <label>
          Certification number
          <input
            type="text"
            value={halalInfo.certificationNumber}
            onChange={(e) =>
              setHalalInfo((prev) => ({
                ...prev,
                certificationNumber: e.target.value,
              }))
            }
            placeholder="Enter certification number"
          />
        </label>
      </p>

      <p>
        <label>
          <input
            type="checkbox"
            checked={halalInfo.verified}
            onChange={(e) =>
              setHalalInfo((prev) => ({
                ...prev,
                verified: e.target.checked,
              }))
            }
          />{' '}
          Halal information verified
        </label>
      </p>

      <button
        type="button"
        className="btn"
        onClick={handleSave}
        disabled={saving}
      >
        {saving ? 'Saving...' : 'Save dietary information'}
      </button>

      {message && <p role="status">{message}</p>}
    </div>
  )
}
