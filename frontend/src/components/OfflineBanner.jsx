import { useEffect, useState } from 'react';

export default function OfflineBanner() {
  const [offline, setOffline] = useState(!navigator.onLine);
  useEffect(() => {
    const online = () => setOffline(false); const offlineEvent = () => setOffline(true);
    window.addEventListener('online', online); window.addEventListener('offline', offlineEvent);
    return () => { window.removeEventListener('online', online); window.removeEventListener('offline', offlineEvent); };
  }, []);
  return offline ? <div className="offline-banner" role="status"><span className="offline-dot" /> You are offline. Showing saved data where available.</div> : null;
}
