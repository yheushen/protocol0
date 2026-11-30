// Settings: D3, notifications on or off. The setting is stored by the main process in the data folder.
import { useEffect, useState } from 'react';
import { api } from '../../renderer/api';
import type { ScreenProps } from '../../renderer/types';
import { words } from '../../words/en';

const W = words.notify;

export function NotifySetting(_p: ScreenProps) {
  const [on, setOn] = useState<boolean | null>(null);
  useEffect(() => {
    void api.invoke('settings').then((s) => setOn(s.notifications));
  }, []);
  const change = async (next: boolean) => {
    setOn(next);
    const s = await api.invoke('setSettings', { notifications: next });
    setOn(s.notifications);
  };
  return (
    <div data-testid="settings.notify-part">
      <h3 className="heading" style={{ marginBottom: 4 }}>{W.title}</h3>
      <label className="text" style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
        <input type="checkbox" checked={on === true} disabled={on === null} onChange={(e) => void change(e.target.checked)} style={{ accentColor: '#d92d2d', width: 16, height: 16, margin: 0 }} data-testid="settings.notify" />
        <span>{W.toggle}</span>
      </label>
      <div className="small" style={{ marginTop: 4 }}>{W.help}</div>
      <div className="small">{W.own}</div>
    </div>
  );
}
