import { useOnlineStatus } from '../hooks/useOnlineStatus.js'

function OfflineBanner() {
  const online = useOnlineStatus()
  if (!online) {
    return (
      <p className="offline-banner" role="status">
        You are offline. You see what was loaded on your last visit. Changes are
        saved on this phone and sent when you reconnect.
      </p>
    )
  }
  return null
}

export default OfflineBanner