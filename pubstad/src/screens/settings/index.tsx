// The Settings panel inside You. Each part sits in its own file.
import { words } from '../../words/en';
import type { ScreenProps } from '../../renderer/types';
import { ExamplesSetting } from './examples';
import { NotifySetting } from './notify';
import { UpdatesSetting } from './updates';
import { useState } from 'react';
import { CONTACT_ADDRESS } from '../../shared/config';
import { api } from '../../renderer/api';

/** "Write to Yheu-Shen": the contact address of the project, shown while the config value is set. */
function ContactSetting() {
  const [copied, setCopied] = useState(false);
  if (!CONTACT_ADDRESS) return null;
  const W = words.settings;
  return (
    <div className="row" style={{ alignItems: 'center', gap: 12 }} data-testid="settings.contact">
      <div className="grow">
        <div className="text" style={{ fontWeight: 600 }}>{W.contactTitle}</div>
        <div className="small">{W.contactLine}</div>
        <div className="mono" data-testid="settings.contact.address">{CONTACT_ADDRESS}</div>
      </div>
      <button
        className="btn second small"
        data-testid="settings.contact.copy"
        onClick={async () => {
          await api.invoke('copyText', CONTACT_ADDRESS);
          setCopied(true);
        }}
      >
        {copied ? W.contactCopied : W.contactCopy}
      </button>
    </div>
  );
}

export function SettingsPanel(p: ScreenProps) {
  return (
    <div className="panel" data-testid="settings">
      <h2 className="heading">{words.settings.title}</h2>
      <div className="col">
        <NotifySetting {...p} />
        <ExamplesSetting {...p} />
        <UpdatesSetting {...p} />
        <ContactSetting />
      </div>
    </div>
  );
}
