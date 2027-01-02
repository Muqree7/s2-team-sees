// Feature: opening-hours · owner 2415599
import SyncNote from './SyncNote.jsx'
import { useHoursGuide } from './useHoursGuide.js'
import { useState } from 'react'
import { doc, updateDoc } from 'firebase/firestore'
import { db } from '../../firebase.js'
import { parseHours } from './hours.js'
import { useOpen } from './useOpen.js'

export default function HoursForm({ vendor }) {
  const [start, end] = parseHours(vendor.openHours) || ['', '']
  const [message, setMessage] = useState('')
  const guide = useHoursGuide()
  const open = useOpen(vendor)
  function save(event) {
    event.preventDefault()
    const data = new FormData(event.currentTarget)
    setMessage('')
    updateDoc(doc(db, 'vendors', vendor.id), {
      shopId: vendor.id,
      openHours: data.get('start') + ' - ' + data.get('end'),
      isOpen: data.has('enabled'),
    })
      .then(() => setMessage('Hours saved.'))
      .catch(() => setMessage('Hours not saved. Check your shop permissions.'))
  }
  return <form className="card form" onSubmit={save}>
    <h3>Daily hours · Malaysia time</h3>
    <p>{open ? 'Open now' : 'Closed'} · {vendor.openHours}</p>
    <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
      <label>Opens <input required type="time" name="start" defaultValue={start} /></label>
      <label>Closes <input required type="time" name="end" defaultValue={end} /></label>
    </div>
    {guide.hours && <small>{guide.hours}</small>}
    {guide.stock && <small>{guide.stock}</small>}
    <SyncNote record={vendor} />
    <label><input type="checkbox" name="enabled" defaultChecked={vendor.isOpen !== false} /> Accept orders during these hours</label>
    <button className="btn">Save hours</button>
    <span role="status">{!vendor.pending && message}</span>
  </form>
}
