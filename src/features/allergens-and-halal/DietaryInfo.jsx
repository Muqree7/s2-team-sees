import { useState } from 'react'
import { useOnlineStatus } from '../../hooks/useOnlineStatus.js'
import { saveDietaryInfo } from './dietaryInfo.js'
import { useDietaryCatalog } from './useDietaryCatalog.js'

export default function DietaryInfo({ item, vendorId }) {
  const online = useOnlineStatus()
  const { allergens: allergenOptions, halalStatuses } = useDietaryCatalog()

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
  const [errorCode, setErrorCode] = useState('')

  function toggleAllergen(allergen) {
    setAllergens((prev) =>
      prev.includes(allergen)
        ? prev.filter((value) => value !== allergen)
        : [...prev, allergen]
    )
  }

  function handleSave() {
    setErrorCode('')
    saveDietaryInfo(
      vendorId,
      item.id,
      {
        allergens,
        allergenInfoVerified,
        halalInfo,
      },
      (code) => setErrorCode(code)
    )
    setMessage(
      online
        ? 'Dietary information saved.'
        : 'Saved on this phone; waiting to send.'
    )
  }

  return (
    <div style={{ marginTop: '1rem', padding: '0.8rem', border: '1px solid #ddd', borderRadius: '8px' }}>
      <h4>Allergen information</h4>

      {allergenOptions.map((allergen) => (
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
          {halalStatuses.map((status) => (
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

      <button type="button" className="btn" onClick={handleSave}>
        Save dietary information
      </button>

      {!online && <small className="pending-note">Waiting to send</small>}
      {message && <p role="status">{message}</p>}
      {errorCode && <p className="muted" role="alert">{errorCode}</p>}
    </div>
  )
}