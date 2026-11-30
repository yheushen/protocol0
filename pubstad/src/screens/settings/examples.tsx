// Settings: D1, open or remove the example groups.
// Removing deletes the folder of the example groups and nothing else: the key and your own groups stay.
import { useState } from 'react';
import type { ScreenProps } from '../../renderer/types';
import { api } from '../../renderer/api';
import { words } from '../../words/en';
import { Btn, reason } from '../a-outside/bits';

export function ExamplesSetting(p: ScreenProps) {
  const w = words.fresh;
  const open = p.status.examplesOpen;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const run = async (call: 'openExamples' | 'removeExamples') => {
    setBusy(true);
    setError('');
    try {
      p.setStatus(await api.invoke(call));
    } catch (e) {
      setError(reason(e));
    }
    setBusy(false);
  };
  return (
    <div className="o-set-row" data-testid="settings.examples">
      <div className="o-set-text">
        <div className="text" style={{ fontWeight: 600 }}>
          {w.title}
        </div>
        <div className="small">{open ? w.removeText : w.openText}</div>
        {error && (
          <div className="refused-box" style={{ marginTop: 8 }} data-testid="settings.examples.error">
            {error}
          </div>
        )}
      </div>
      {open ? (
        <Btn kind="second" size="eq" disabled={busy} testId="settings.remove-examples" onClick={() => void run('removeExamples')}>
          {w.remove}
        </Btn>
      ) : (
        <Btn kind="second" size="eq" disabled={busy} testId="settings.open-examples" onClick={() => void run('openExamples')}>
          {busy ? w.opening : w.open}
        </Btn>
      )}
    </div>
  );
}
