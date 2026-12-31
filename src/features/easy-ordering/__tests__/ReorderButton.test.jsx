import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, Route, Routes } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useCart } from '../../../hooks/useCart.js'
import { fetchReorderPreview } from '../reorder.js'
import ReorderButton from '../ReorderButton.jsx'

vi.mock('../../../hooks/useCart.js', () => ({ useCart: vi.fn() }))
vi.mock('../reorder.js', () => ({ fetchReorderPreview: vi.fn() }))

const order = {
  id: 'o1',
  vendorId: 'v1',
  vendorName: 'Ali Cafe',
  vendorOwnerUid: 'owner-1',
  items: [{ itemId: 'a', name: 'Nasi Lemak', price: 7.5, qty: 2 }],
}

const nasiLemak = {
  id: 'a',
  name: 'Nasi Lemak',
  price: 8.5,
  available: true,
  vendorId: 'v1',
  vendorName: 'Ali Cafe',
  vendorOwnerUid: 'owner-1',
}

let addToCart

function renderButton() {
  return render(
    <MemoryRouter initialEntries={['/orders']}>
      <Routes>
        <Route path="/orders" element={<ReorderButton order={order} />} />
        <Route path="/cart" element={<p>Cart page</p>} />
      </Routes>
    </MemoryRouter>,
  )
}

describe('ReorderButton', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    addToCart = vi.fn()
    useCart.mockReturnValue({ addToCart })
    fetchReorderPreview.mockResolvedValue({
      items: [{ item: nasiLemak, qty: 2 }],
      skipped: [],
    })
  })

  it('adds every quantity to the cart and opens the cart in one tap', async () => {
    const user = userEvent.setup()
    renderButton()

    await user.click(
      screen.getByRole('button', { name: 'Reorder from Ali Cafe' }),
    )

    expect(addToCart).toHaveBeenCalledTimes(2)
    expect(addToCart).toHaveBeenNthCalledWith(1, nasiLemak)
    expect(addToCart).toHaveBeenNthCalledWith(2, nasiLemak)
    expect(await screen.findByText('Cart page')).toBeInTheDocument()
  })

  it('adds available items and reports skipped ones without navigating', async () => {
    fetchReorderPreview.mockResolvedValue({
      items: [{ item: nasiLemak, qty: 2 }],
      skipped: ['Removed Dish'],
    })
    const user = userEvent.setup()
    renderButton()

    await user.click(
      screen.getByRole('button', { name: 'Reorder from Ali Cafe' }),
    )

    expect(addToCart).toHaveBeenCalledTimes(2)
    const status = await screen.findByRole('status')
    expect(status).toHaveTextContent(
      'Added 2 items to your cart. Unavailable and skipped: Removed Dish.',
    )
    expect(screen.getByRole('link', { name: 'View cart' })).toHaveAttribute(
      'href',
      '/cart',
    )
    expect(screen.queryByText('Cart page')).not.toBeInTheDocument()
  })

  it('explains when no ordered items are available any more', async () => {
    fetchReorderPreview.mockResolvedValue({
      items: [],
      skipped: ['Removed Dish'],
    })
    const user = userEvent.setup()
    renderButton()

    await user.click(
      screen.getByRole('button', { name: 'Reorder from Ali Cafe' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'None of these items are available right now: Removed Dish.',
    )
    expect(addToCart).not.toHaveBeenCalled()
    expect(screen.queryByText('Cart page')).not.toBeInTheDocument()
  })

  it('shows an error if the current menu cannot be loaded', async () => {
    fetchReorderPreview.mockRejectedValue(new Error('network down'))
    const user = userEvent.setup()
    renderButton()

    await user.click(
      screen.getByRole('button', { name: 'Reorder from Ali Cafe' }),
    )

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Could not reorder: network down',
    )
    expect(addToCart).not.toHaveBeenCalled()
  })

  it('re-enables the button after a handled failure', async () => {
    fetchReorderPreview.mockRejectedValueOnce(new Error('network down'))
    const user = userEvent.setup()
    renderButton()
    const button = screen.getByRole('button', { name: 'Reorder from Ali Cafe' })

    await user.click(button)
    await screen.findByRole('alert')

    expect(button).toBeEnabled()
    expect(button).toHaveAttribute('aria-busy', 'false')
  })
})
