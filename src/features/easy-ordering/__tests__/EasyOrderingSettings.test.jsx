import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { useAuth } from '../../../hooks/useAuth.js'
import { useEasyOrdering } from '../useEasyOrdering.js'
import EasyOrderingSettings from '../EasyOrderingSettings.jsx'

vi.mock('../../../hooks/useAuth.js', () => ({ useAuth: vi.fn() }))
vi.mock('../useEasyOrdering.js', () => ({ useEasyOrdering: vi.fn() }))

const DEFAULTS = { largeText: false, highContrast: false }
let updateSetting
let hookValue

function renderSettings() {
  return render(
    <MemoryRouter>
      <EasyOrderingSettings />
    </MemoryRouter>,
  )
}

describe('EasyOrderingSettings', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    updateSetting = vi.fn().mockResolvedValue(undefined)
    hookValue = {
      settings: DEFAULTS,
      loading: false,
      error: null,
      updateSetting,
    }
    useAuth.mockReturnValue({ user: { uid: 'u1' } })
    useEasyOrdering.mockImplementation(() => hookValue)
  })

  it('offers a labelled switch for each display option', () => {
    renderSettings()

    const largeText = screen.getByRole('switch', { name: 'Large text' })
    const highContrast = screen.getByRole('switch', { name: 'High contrast' })

    expect(largeText).not.toBeChecked()
    expect(highContrast).not.toBeChecked()
    expect(largeText).toHaveAccessibleDescription(
      'Make text bigger across CampusEats.',
    )
    expect(screen.getByText(/Only you can see and change these settings/)).toBeInTheDocument()
  })

  it('turns large text on and confirms that it was saved', async () => {
    const user = userEvent.setup()
    renderSettings()

    await user.click(screen.getByRole('switch', { name: 'Large text' }))

    expect(updateSetting).toHaveBeenCalledWith('largeText', true)
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Large text turned on.',
    )
    expect(screen.queryByRole('alert')).not.toBeInTheDocument()
  })

  it('turns high contrast on and confirms that it was saved', async () => {
    const user = userEvent.setup()
    renderSettings()

    await user.click(screen.getByRole('switch', { name: 'High contrast' }))

    expect(updateSetting).toHaveBeenCalledWith('highContrast', true)
    expect(await screen.findByRole('status')).toHaveTextContent(
      'High contrast turned on.',
    )
  })

  it('shows an error when saving fails', async () => {
    updateSetting.mockRejectedValueOnce(new Error('offline'))
    const user = userEvent.setup()
    renderSettings()

    await user.click(screen.getByRole('switch', { name: 'Large text' }))

    const alert = await screen.findByRole('alert')
    expect(alert).toHaveTextContent('Could not save large text: offline')
    expect(screen.queryByRole('status')).not.toBeInTheDocument()
  })

  it('disables the switches while saved settings are loading', () => {
    hookValue = { ...hookValue, loading: true }
    renderSettings()

    expect(screen.getByRole('status')).toHaveTextContent(
      'Loading your settings…',
    )
    expect(screen.getByRole('switch', { name: 'Large text' })).toBeDisabled()
    expect(screen.getByRole('switch', { name: 'High contrast' })).toBeDisabled()
  })

  it('shows a load error from the provider', () => {
    hookValue = { ...hookValue, error: 'permission-denied' }
    renderSettings()

    expect(screen.getByRole('alert')).toHaveTextContent(
      'Could not load your saved settings: permission-denied',
    )
  })

  it('asks a signed-out visitor to log in instead of showing switches', () => {
    useAuth.mockReturnValue({ user: null })
    renderSettings()

    expect(screen.queryByRole('switch')).not.toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Log in' })).toHaveAttribute(
      'href',
      '/login',
    )
  })
})
