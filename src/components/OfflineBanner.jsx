import useOnlineStatus from '../hooks/useOnlineStatus.js'

function OfflineBanner() {
  const isOnline = useOnlineStatus()

  if (isOnline) {
    return null
  }

  return (
    <div className="offline-banner" role="alert">
      <strong>You are offline.</strong>
      {' '}Some features may be unavailable until your connection returns.
    </div>
  )
}

export default OfflineBanner