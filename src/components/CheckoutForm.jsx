import { useOnlineStatus } from '../hooks/useOnlineStatus.js'
import { useState } from 'react'

const MAHALLAHS = ['Ali', 'Aminah', 'Faruq', 'Asiah', 'Bilal', 'Hafsa', 'Uthman', 'Zubair']

function validate(values) {
  const errors = {}
  if (values.name.trim().length < 3) errors.name = 'Enter your name (at least 3 characters).'
  if (!values.mahallah) errors.mahallah = 'Choose your mahallah.'
  if (!values.pickupTime || values.pickupTime < '07:00' || values.pickupTime > '22:00') {
    errors.pickupTime = 'Choose a pickup time between 07:00 and 22:00.'
  }
  return errors
}

export default function CheckoutForm({ defaultName = '', onPlaceOrder }) {
  const online = useOnlineStatus()
  const [values, setValues] = useState({ name: defaultName, mahallah: '', pickupTime: '' })
  const [errors, setErrors] = useState({})
  const [submitting, setSubmitting] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setValues((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const found = validate(values)
    setErrors(found)

    if (Object.keys(found).length === 0) {
      setSubmitting(true)
      try {
        await onPlaceOrder(values)
      } finally {
        setSubmitting(false)
      }
    }
  }

  return (
    <form className="card form" onSubmit={handleSubmit} noValidate>
      <h3>Checkout</h3>

      <label htmlFor="name">Name</label>
      <input id="name" name="name" value={values.name} onChange={handleChange} />
      {errors.name && <p className="field-error">{errors.name}</p>}

      <label htmlFor="mahallah">Mahallah</label>
      <select id="mahallah" name="mahallah" value={values.mahallah} onChange={handleChange}>
        <option value="">Select...</option>
        {MAHALLAHS.map((m) => (
          <option key={m} value={m}>{m}</option>
        ))}
      </select>
      {errors.mahallah && <p className="field-error">{errors.mahallah}</p>}

      <label htmlFor="pickupTime">Pickup time</label>
      <input type="time" id="pickupTime" name="pickupTime" value={values.pickupTime} onChange={handleChange} />
      {errors.pickupTime && <p className="field-error">{errors.pickupTime}</p>}

      {!online && <p role="status">Reconnect to check stock and place your order.</p>}
      <button type="submit" className="btn" disabled={submitting || !online}>
        {submitting ? 'Placing order...' : 'Place order'}
      </button>
    </form>
  )
}