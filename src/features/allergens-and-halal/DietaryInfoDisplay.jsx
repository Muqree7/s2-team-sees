export default function DietaryInfoDisplay({ item, fromCache = false }) {
  const allergens = item.allergens || []
  const halalInfo = item.halalInfo || {}

  return (
    <div
      style={{
        marginTop: '0.7rem',
        padding: '0.7rem',
        background: '#f8fafc',
        borderRadius: '8px',
        fontSize: '0.9rem',
      }}
    >
      {fromCache && <p className="cache-note">Saved copy from your last visit.</p>}

      <p>
        <strong>Allergens:</strong>{' '}
        {allergens.length > 0 ? allergens.join(', ') : 'None listed'}
      </p>

      <p>
        <strong>Allergen information:</strong>{' '}
        {item.allergenInfoVerified ? 'Verified' : 'Not verified'}
      </p>

      <p>
        <strong>Halal status:</strong>{' '}
        {halalInfo.status === 'halal'
          ? 'Halal'
          : halalInfo.status === 'not_certified'
            ? 'Not certified'
            : 'Not yet verified'}
      </p>

      {halalInfo.certificationNumber && (
        <p>
          <strong>Certification number:</strong>{' '}
          {halalInfo.certificationNumber}
        </p>
      )}

      {halalInfo.verified && (
        <p style={{ color: '#166534', fontWeight: 'bold' }}>
          Halal information verified
        </p>
      )}

      {item.pending && <small className="pending-note">Waiting to send</small>}
    </div>
  )
}