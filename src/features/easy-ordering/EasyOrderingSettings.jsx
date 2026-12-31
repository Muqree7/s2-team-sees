import { useId, useRef, useState } from 'react'
import { Link } from 'react-router'
import { useAuth } from '../../hooks/useAuth.js'
import { useEasyOrdering } from './useEasyOrdering.js'

const OPTIONS = [
  {
    key: 'largeText',
    label: 'Large text',
    help: 'Make text bigger across CampusEats.',
  },
  {
    key: 'highContrast',
    label: 'High contrast',
    help: 'Use stronger colours and outlines for easier reading.',
  },
]

export default function EasyOrderingSettings() {
  const { user } = useAuth()
  const { settings, loading, error, updateSetting } = useEasyOrdering()
  const [saveError, setSaveError] = useState('')
  const [notice, setNotice] = useState('')
  const latestActionRef = useRef(0)
  const baseId = useId()
  const titleId = `${baseId}-title`

  if (!user) {
    return (
      <section className="card eo-settings" aria-labelledby={titleId}>
        <h2 id={titleId}>Easy ordering</h2>
        <p className="muted">
          <Link to="/login">Log in</Link> to choose your large-text and
          high-contrast settings.
        </p>
      </section>
    )
  }

  async function handleToggle(key, checked, label) {
    const actionId = latestActionRef.current + 1
    latestActionRef.current = actionId
    setSaveError('')
    setNotice('')

    try {
      await updateSetting(key, checked)
      if (latestActionRef.current !== actionId) return
      setNotice(`${label} ${checked ? 'turned on' : 'turned off'}.`)
    } catch (err) {
      if (latestActionRef.current !== actionId) return
      setNotice('')
      setSaveError(
        `Could not save ${label.toLowerCase()}: ${err?.message || 'please try again.'}`,
      )
    }
  }

  return (
    <section className="card eo-settings" aria-labelledby={titleId}>
      <div>
        <h2 id={titleId}>Easy ordering</h2>
        <p className="muted eo-settings__intro">
          Make CampusEats easier to read and use. Your choices sync to your
          account.
        </p>
      </div>

      {loading && (
        <p className="muted eo-loading" role="status">
          Loading your settings…
        </p>
      )}

      {error && (
        <p className="field-error" role="alert">
          Could not load your saved settings: {error}
        </p>
      )}

      <fieldset className="eo-options">
        <legend>Display</legend>
        {OPTIONS.map((option) => {
          const inputId = `${baseId}-${option.key}`
          const helpId = `${inputId}-help`
          return (
            <div className="eo-option" key={option.key}>
              <div className="eo-option__text">
                <label className="eo-option__label" htmlFor={inputId}>
                  {option.label}
                </label>
                <p className="eo-option__help" id={helpId}>
                  {option.help}
                </p>
              </div>
              <input
                id={inputId}
                className="eo-switch"
                type="checkbox"
                role="switch"
                checked={settings[option.key]}
                disabled={loading}
                aria-describedby={helpId}
                onChange={(event) =>
                  handleToggle(option.key, event.target.checked, option.label)
                }
              />
            </div>
          )
        })}
      </fieldset>

      {saveError && (
        <p
          className="field-error eo-feedback eo-feedback--error"
          role="alert"
        >
          {saveError}
        </p>
      )}

      {notice && (
        <p className="eo-feedback" role="status">
          {notice}
        </p>
      )}

      <p className="muted eo-privacy">
        Only you can see and change these settings.
      </p>
    </section>
  )
}
