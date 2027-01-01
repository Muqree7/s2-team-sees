import SyncNote from '../features/opening-hours/SyncNote.jsx'
import { useState } from 'react'
import { useSubscription } from '../hooks/useSubscription.js'
import {
  subscribeToMenu,
  addMenuItem,
  setItemAvailable,
  deleteMenuItem,
  setItemSpecial,
} from '../services/vendors.js'
import DietaryInfo from '../features/allergens-and-halal/DietaryInfo.jsx'

const EMPTY = { name: '', description: '', price: '', category: '', photoUrl: '' }

function defaultEndInput() {
  const d = new Date()
  d.setHours(22, 0, 0, 0)
  return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 16)
}

export default function MenuManager({ vendorId }) {
  const [stockError, setStockError] = useState('')
  const { data: menu } = useSubscription(subscribeToMenu, [vendorId], [])
  const [values, setValues] = useState(EMPTY)
  const [endTimes, setEndTimes] = useState({})
  const [error, setError] = useState('')

  const handleChange = (e) =>
    setValues((prev) => ({ ...prev, [e.target.name]: e.target.value }))

  async function handleAdd(e) {
    e.preventDefault()
    const price = Number(values.price)
    if (!values.name.trim() || !(price > 0)) {
      return setError('Name and a price above 0 are required.')
    }
    setError('')
    try {
      await addMenuItem(vendorId, { ...values, name: values.name.trim(), price })
      setValues(EMPTY)
    } catch (err) {
      setError(err.message)
    }
  }

  return (
    <div className="dash-grid">
      <ul className="card cart-list">
        {menu.map((item) => {
          const currentEnd =
            endTimes[item.id] ??
            (item.specialEndsAt?.toDate
              ? new Date(
                  item.specialEndsAt.toDate().getTime() -
                    item.specialEndsAt.toDate().getTimezoneOffset() * 60000,
                )
                  .toISOString()
                  .slice(0, 16)
              : defaultEndInput())

          return (
            <li key={item.id} className="cart-line" style={{ alignItems: 'flex-start' }}>
              <div>
                <p className="cart-name">
                  {item.name} · RM {Number(item.price).toFixed(2)}
                </p>
                <DietaryInfo
                  item={item}
                  vendorId={vendorId}
                />
                <div style={{ marginTop: '0.4rem', display: 'flex', flexWrap: 'wrap', gap: '0.5rem', alignItems: 'center' }}>
                  <label>
                    <input
                      type="checkbox"
                      checked={Boolean(item.special)}
                      onChange={(e) =>
                        setItemSpecial(vendorId, item.id, e.target.checked, currentEnd)
                      }
                    />{' '}
                    Daily special
                  </label>
                  <input
                    type="datetime-local"
                    value={currentEnd}
                    onChange={(e) => {
                      const val = e.target.value
                      setEndTimes((prev) => ({ ...prev, [item.id]: val }))
                      if (item.special) {
                        setItemSpecial(vendorId, item.id, true, val)
                      }
                    }}
                  />
                </div>
              </div>

              <label>
                <input
                  type="checkbox"
                  checked={item.available ?? true}
                  onChange={(e) => {
                    setStockError('')
                    setItemAvailable(vendorId, item.id, e.target.checked)
                      .catch(() => setStockError('Could not update stock for ' + item.name + '. Check your shop permissions.'))
                  }}
                />{' '}
                {item.available === false ? 'Sold out · tick to restock' : 'Available'}
              </label>
              <SyncNote record={item} />

              <button
                type="button"
                className="link danger"
                onClick={() => deleteMenuItem(vendorId, item.id)}
              >
                Delete
              </button>
            </li>
          )
        })}
      </ul>

      {stockError && <p role="alert">{stockError}</p>}
      <form className="card form" onSubmit={handleAdd}>
        <h3>Add an item</h3>
        {['name', 'description', 'price', 'category', 'photoUrl'].map((f) => (
          <input
            key={f}
            name={f}
            placeholder={f === 'photoUrl' ? 'Photo link (optional)' : f}
            type={f === 'price' ? 'number' : 'text'}
            value={values[f]}
            onChange={handleChange}
          />
        ))}
        {error && <p className="field-error" role="alert">{error}</p>}
        <button type="submit" className="btn">Add item</button>
      </form>
    </div>
  )
}