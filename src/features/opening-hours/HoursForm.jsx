// Feature: opening-hours · owner 2415599
import { useState } from 'react'
import { doc, updateDoc } from 'firebase/firestore'
import { db } from '../../firebase.js'
import { parseHours } from './hours.js'
import { useOpen } from './useOpen.js'

export default function HoursForm({ vendor }) {
  const [start, end] = parseHours(vendor.openHours) || ['', '']
  const [message, setMessage] = useState('')
  const [saving, setSaving] = useState(false)
  const open = useOpen(vendor)
  async function save(event) {
    event.preventDefault()
    if (!navigator.onLine) return setMessage('Reconnect to save your changes.')
    const data = new FormData(event.currentTarget)
    setSaving(true)
    setMessage('Saving…')
    try {
      await updateDoc(doc(db, 'vendors', vendor.id), {
        shopId: vendor.id,
        openHours: data.get('start') + ' - ' + data.get('end'),
        isOpen: data.has('enabled'),
      })
      setMessage('Hours saved.')
    } catch {
      setMessage('Could not save. Check your connection and shop permissions.')
    } finally { setSaving(false) }
  }
  return <form className="card form" onSubmit={save}>
    <h3>Daily hours · Malaysia time</h3>
    <p>{open ? 'Open now' : 'Closed'} · {vendor.openHours}</p>
    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
      <label>Opens <input required type="time" name="start" defaultValue={start} /></label>
      <label>Closes <input required type="time" name="end" defaultValue={end} /></label>
    </div>
    <small>Earlier closing times mean the next day. Equal times mean 24 hours.</small>
    <label><input type="checkbox" name="enabled" defaultChecked={vendor.isOpen !== false} /> Accept orders during these hours</label>
    <button className="btn" disabled={saving}>Save hours</button>
    <span role="status">{message}</span>
  </form>
}
