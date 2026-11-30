// Community: a decision that the groups of a community take together.
import { useState } from 'react';
import type { GroupScreenProps } from '../../renderer/types';
import { words } from '../../words/en';
import { Button, Panel, Squares } from '../../parts';
import { myGroupId, openOrLast, signBoth } from './util';
import './keep.css';

const W = words.keep.network;

export function Community({ data, act }: GroupScreenProps) {
  const v = data.view;
  const me = data.myId;
  const [err, setErr] = useState<string | null>(null);
  const d = openOrLast(v.proposals.filter((x) => x.body.type === 'community' && x.change.type !== 'object'));

  if (!v.community || !d || !d.groups) {
    return (
      <div data-testid="screen-community" className="dk">
        <Panel>
          <p className="text" style={{ margin: 0 }}>
            {v.community ? W.noDecision : W.none}
          </p>
        </Panel>
      </div>
    );
  }
  const mineId = myGroupId(v, me);
  const groups = d.groups;
  const mine = groups.find((g) => g.id === mineId);
  const iSigned = !!me && d.signers.includes(me);
  const signedGroups = d.groupsSigned ?? groups.filter((g) => g.signed).length;
  const listsSite = d.change.type === 'page' && d.change.page === 'shared';
  const line =
    d.status === 'open'
      ? W.open({ signed: signedGroups, size: d.size, missing: mine ? Math.max(0, mine.needed - mine.count) : 0, mine: iSigned })
      : d.status === 'decided'
        ? W.decided({ signed: signedGroups, size: d.size, listed: listsSite })
        : W.other({ signed: signedGroups, size: d.size, status: W_status(d.status) });
  const canSign = d.status === 'open' && !!me && !iSigned && !!mine;

  const sign = async () => {
    const res = await signBoth(act, v, me);
    setErr(res && !res.ok ? res.error ?? 'refused' : null);
  };

  // the smallest number of people who can pass it: the fewest signatures of the groups that need the fewest
  const fewest = [...groups]
    .map((g) => g.needed)
    .sort((a, b) => a - b)
    .slice(0, d.needed)
    .reduce((a, b) => a + b, 0);
  const people = groups.reduce((a, g) => a + g.size, 0);

  return (
    <div data-testid="screen-community" className="dk dk-net">
      <div className="dk-net-main">
        <div className="dk-caption" data-testid="net.kicker">
          {W.kicker(d.no)}
        </div>
        <div className="dk-title" data-testid="net.title">
          {d.title}
        </div>
        <div style={{ fontSize: 14 }} data-testid="net.line">
          {line}
        </div>
        <div className="dk-net-tiles">
          {groups.map((g) => {
            const own = g.id === mineId;
            const info = v.groups.find((x) => x.id === g.id);
            const ids = info?.members ?? [];
            return (
              <div
                key={g.id}
                data-testid={`net.tile-${g.id}`}
                data-signed={g.signed ? 'yes' : 'no'}
                className="dk-net-tile"
                style={{ border: own && !iSigned ? '2px solid var(--red)' : g.signed ? '1px solid var(--ink)' : undefined }}
              >
                <div style={{ fontSize: 13, fontWeight: 600 }}>{own ? W.yourGroup(g.name) : g.name}</div>
                <div style={{ margin: '8px 0 6px' }}>
                  <Squares
                    testId={`net.cells-${g.id}`}
                    maxPerRow={10}
                    cells={ids.map((id) => ({ key: id, signed: d.signers.includes(id), mine: id === me, title: id === me ? 'You' : undefined }))}
                  />
                </div>
                <div style={{ fontSize: 12.5, color: g.signed ? 'var(--ink)' : undefined, fontWeight: g.signed ? 600 : 400 }} data-testid={own ? 'net.centralLine' : `net.line-${g.id}`}>
                  {W.tile({ count: g.count, size: g.size, signed: g.signed })}
                </div>
              </div>
            );
          })}
        </div>
        {err && (
          <div className="refused-box" style={{ marginTop: 10 }} data-testid="net.error">
            {words.shell.error(err)}
          </div>
        )}
        {canSign && (
          <div style={{ marginTop: 18 }} data-testid="net.canSign">
            <Button testId="net.sign" onClick={() => void sign()}>
              {W.sign}
            </Button>
          </div>
        )}
        {d.status === 'decided' && iSigned && mine && (
          <div className="dk-note" style={{ marginTop: 18 }} data-testid="net.done">
            {W.done({ count: mine.count, size: mine.size, groups: signedGroups, groupSize: d.size })}
          </div>
        )}
      </div>
      <aside className="dk-net-side" data-testid="net.how">
        <div className="heading">{W.howTitle}</div>
        {[
          [W.inGroup, mine ? W.inGroupLine(mine.needed, mine.size) : ''],
          [W.inNetwork, W.inNetworkLine(d.needed, d.size)],
          [W.limit, W.limitLine(fewest, people)],
        ].map(([k, t]) => (
          <div key={k} className="dk-fact">
            <div className="small">{k}</div>
            <div>{t}</div>
          </div>
        ))}
      </aside>
    </div>
  );
}

const W_status = (s: string) => words.keep.teams.status[s] ?? s;
