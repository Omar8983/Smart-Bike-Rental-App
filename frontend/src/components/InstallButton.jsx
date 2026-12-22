import { useEffect, useState } from 'react';

export default function InstallButton() {
  const [promptEvent, setPromptEvent] = useState(null);
  const [installed, setInstalled] = useState(window.matchMedia('(display-mode: standalone)').matches);
  useEffect(() => {
    const prompt = event => { event.preventDefault(); setPromptEvent(event); };
    const done = () => { setInstalled(true); setPromptEvent(null); };
    window.addEventListener('beforeinstallprompt', prompt); window.addEventListener('appinstalled', done);
    return () => { window.removeEventListener('beforeinstallprompt', prompt); window.removeEventListener('appinstalled', done); };
  }, []);
  if (installed || !promptEvent) return null;
  return <button className="install-button" onClick={async () => { await promptEvent.prompt(); setPromptEvent(null); }}>Install app</button>;
}
