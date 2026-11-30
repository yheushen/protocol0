// Settings: E2, Check for updates, hidden while UPDATE_ADDRESS is empty.
// It asks only when the user clicks. The answer says whether a newer version exists. Nothing is downloaded or installed.
import { useState } from 'react';
import { words } from '../../words/en';
import { UPDATE_ADDRESS } from '../../shared/config';
import type { UpdateCheck } from '../../shared/api';
import type { ScreenProps } from '../../renderer/types';
import { api } from '../../renderer/api';

export function UpdatesSetting(_p: ScreenProps) {
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState<UpdateCheck | null>(null);
  const [copied, setCopied] = useState(false);
  if (!UPDATE_ADDRESS) return null;

  const check = async () => {
    setBusy(true);
    setCopied(false);
    try {
      setResult(await api.invoke('checkUpdates'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="card" data-testid="upd">
      <h3 className="heading">{words.updates.title}</h3>
      <p className="small" data-testid="upd.intro">{words.updates.intro}</p>
      <p className="small" data-testid="upd.protocol">{words.updates.protocolNote}</p>
      <div className="row" style={{ marginTop: 12, alignItems: 'center' }}>
        <button className="btn second mid" data-testid="upd.check" onClick={check} disabled={busy}>
          {busy ? words.updates.checking : words.updates.button}
        </button>
      </div>
      {result && (
        <div className="note" style={{ marginTop: 12 }} data-testid="upd.result">
          <div data-testid="upd.message">{result.message}</div>
          {result.ok && result.newer && result.url && (
            <>
              <div className="small" style={{ marginTop: 6 }}>{words.updates.getIt}</div>
              <div style={{ marginTop: 6, wordBreak: 'break-all' }} data-testid="upd.url">{result.url}</div>
              <button
                className="btn second small"
                style={{ marginTop: 8 }}
                data-testid="upd.copy"
                onClick={async () => {
                  await api.invoke('copyText', result.url!);
                  setCopied(true);
                }}
              >
                {copied ? words.updates.copied : words.updates.copy}
              </button>
            </>
          )}
        </div>
      )}
    </div>
  );
}
