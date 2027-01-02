// Feature: opening-hours · owner 2415599
import { render, screen, fireEvent, act } from '@testing-library/react'
import { test, expect, vi } from 'vitest'
import { updateDoc } from 'firebase/firestore'
import HoursForm from './HoursForm.jsx'
import CheckoutForm from '../../components/CheckoutForm.jsx'

vi.mock('../../firebase.js', () => ({ db: {} }))
vi.mock('firebase/firestore', () => ({
  doc: (_db, collection, id) => collection + '/' + id,
  updateDoc: vi.fn(),
}))
vi.mock('./useHoursGuide.js', () => ({ useHoursGuide: () => ({}) }))
vi.mock('../../hooks/useOnlineStatus.js', () => ({ useOnlineStatus: () => false }))

const shop = { id: 'test-shop', openHours: '07:00 - 22:00', isOpen: true }

test('cached hours can be queued and the indicator clears after confirmation', async () => {
  let confirm
  updateDoc.mockReturnValueOnce(new Promise(resolve => { confirm = resolve }))
  const { rerender } = render(<HoursForm vendor={{ ...shop, fromCache: true }} />)
  expect(screen.getByText('Saved copy from your last visit.')).toBeVisible()
  fireEvent.change(screen.getByLabelText('Closes'), { target: { value: '21:15' } })
  fireEvent.click(screen.getByText('Save hours'))
  expect(updateDoc).toHaveBeenCalledWith('vendors/test-shop', {
    shopId: shop.id, openHours: '07:00 - 21:15', isOpen: true,
  })
  rerender(<HoursForm vendor={{ ...shop, pending: true }} />)
  expect(screen.getByText('Waiting to send')).toBeVisible()
  await act(async () => confirm())
  rerender(<HoursForm vendor={shop} />)
  expect(screen.queryByText('Waiting to send')).toBeNull()
  expect(screen.getByText('Hours saved.')).toBeVisible()
})

test('a rejected write reports the error instead of a false success', async () => {
  updateDoc.mockRejectedValueOnce(new Error('permission-denied'))
  render(<HoursForm vendor={shop} />)
  fireEvent.click(screen.getByText('Save hours'))
  expect(await screen.findByText(/Hours not saved/)).toBeVisible()
  expect(screen.queryByText('Hours saved.')).toBeNull()
})

test('checkout requires a connection to recheck stock', () => {
  render(<CheckoutForm defaultName="Student" onPlaceOrder={vi.fn()} />)
  expect(screen.getByText('Place order')).toBeDisabled()
  expect(screen.getByText(/Reconnect to check stock/)).toBeVisible()
})
