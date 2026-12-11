// Members (board 11): the count line, "Invite with a code", the member list with tiles and teams,
// the guests who wait with "Sign to let ... in", and the rule for removing a member.
import { useEffect, useRef, useState } from 'react';
import { Check, Link2 } from 'lucide-react';
import type { GuestView, MemberView, ProposalView } from 'protocol0';
import { Code } from '../../parts';
import { api } from '../../renderer/api';
import { Icon } from '../../shell/icons';
import { MemberTile } from '../../shell/Mark';
import { words } from '../../words/en';
import type { Props } from './index';
import { activeMembers, dayWords, folk, founderOf, neededFor } from './helpers';
import { HeadAction, isNetwork, myTownOf, townsOf } from './network';
import './b-decide.css';

const W = words.decide.members;
const SHOWN = 7;

export function Members({ data, route, act }: Props) {
  const v = data.view;
  const me = data.myId;
  const people = folk(data);
  const members = activeMembers(v);
  const founder = founderOf(v);
  const [all, setAll] = useState(!!route.select);
  const [code, setCode] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [leaving, setLeaving] = useState(false);
  // A member who left, or a closed group, reads only (canWrite comes false from the service then).
  const canAct = v.canWrite && v.me.role === 'member';
  const selRef = useRef<HTMLDivElement | null>(null);

  // A link from search names 1 member: show the whole list and bring that row into view.
  useEffect(() => {
    if (route.select) setAll(true);
  }, [route.select]);
  useEffect(() => {
    if (route.select) selRef.current?.scrollIntoView({ block: 'center' });
  }, [route.select, all]);

  const network = isNetwork(data);
  const towns = townsOf(v);
  const myTown = myTownOf(v, me);
  const townOf = (id: string) => towns.find((t) => t.members.some((m) => m.id === id) || v.members.find((m) => m.id === id)?.group === t.id);
  // In a network, a town admits and removes its own volunteers: the number comes from the user's town.
  const needAdd = network && myTown ? neededFor(v.settings.memberList, myTown.members.length) : neededFor(v.settings.memberList, members.length);
  const shown = all ? members : members.slice(0, SHOWN);
  const teamsOf = (m: MemberView) => v.teams.filter((t) => t.members.includes(m.id)).map((t) => t.name);

  const run = async (a: Parameters<Props['act']>[0]) => {
    const r = await act(a);
    setError(r.ok ? null : words.shell.error(r.error ?? ''));
  };
  const makeCode = async () => {
    const r = await act({ type: 'invite' });
    setCopied(false);
    if (r.ok && r.code) {
      setCode(r.code);
      setError(null);
    } else setError(words.shell.error(r.error ?? ''));
  };
  const copy = async () => {
    if (!code) return;
    await api.invoke('copyText', W.mailText({ group: v.name, code }));
    setCopied(true);
  };

  /** The open decision that admits this guest, if a member has proposed it. */
  const admitOf = (g: GuestView): ProposalView | undefined =>
    v.proposals.find((p) => p.status === 'open' && p.body.type === 'group' && p.change.type === 'member.add' && p.change.people.some((x) => x.guest === g.id));

  return (
    <div className="b-screen b-mem" data-testid="screen-members">
      {network ? (
        <HeadAction>
          {canAct && (
            <button className="btn second b-btn mid" data-testid="mem.makeCode" onClick={() => void makeCode()}>
              <Icon icon={Link2} colour="#31333f" size={15} />
              {W.invite}
            </button>
          )}
        </HeadAction>
      ) : (
        <div className="b-mem-top">
          <div className="text" data-testid="mem.line">
            {W.countLine({ name: v.name, count: members.length, people: people.people, person: people.person })}
          </div>
          {canAct && (
            <button className="btn second b-btn mid" data-testid="mem.makeCode" onClick={() => void makeCode()}>
              <Icon icon={Link2} colour="#31333f" size={15} />
              {W.invite}
            </button>
          )}
        </div>
      )}
      <div className="b-mem-cols">
        <div className="b-mem-list" data-testid="mem.list">
          {shown.map((m) => {
            const teams = teamsOf(m);
            const on = route.select === m.id;
            return (
              <div key={m.id} ref={on ? selRef : undefined} className={'b-mrow' + (on ? ' on' : '')} data-testid="mem.row" data-member={m.id} data-team={teams.join(',')}>
                <MemberTile name={m.name} code={m.keys[0] ?? m.id} size={30} />
                <span className="b-mrow-name">
                  {m.name}
                  {m.id === me && <span className="b-mrow-you">{W.you}</span>}
                </span>
                {network ? (
                  <>
                    <span className="b-mrow-town" data-testid="mem.town">{townOf(m.id)?.name ?? ''}</span>
                    <span className="b-mrow-role" data-testid="mem.team">
                      {[...(founder && m.id === founder.id ? [W.founder] : []), ...teams].join(', ') || W.oneSignatureTown}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="b-mrow-team" data-testid="mem.team">{teams.length ? teams.join(', ') : W.noTeam}</span>
                    <span className="b-mrow-sig">{founder && m.id === founder.id ? W.founder : W.oneSignature}</span>
                  </>
                )}
              </div>
            );
          })}
          {members.length > SHOWN && (
            <button className="b-more" data-testid="mem.more" onClick={() => setAll(!all)}>
              {all ? W.fewer : W.moreMembers(members.length - SHOWN)}
            </button>
          )}
        </div>
        <div className="b-mem-right">
          {code && (
            <div className="b-card" data-testid="mem.codeShown">
              <div className="b-block-head" style={{ fontSize: 14, fontWeight: 600 }}>{W.codeHead}</div>
              <div className="b-card-body" data-testid="mem.codeLine">{W.codeLine}</div>
              <div className="b-code" data-testid="mem.code"><Code>{code}</Code></div>
              <div className="b-card-actions">
                <button className="btn second b-btn mid wide" data-testid="mem.copy" onClick={() => void copy()}>{W.copy}</button>
                {copied && <div className="small" data-testid="mem.copied">{W.copied}</div>}
              </div>
            </div>
          )}
          <div className="b-card grey" data-testid="mem.guests">
            <div className="b-block-head" style={{ fontSize: 14, fontWeight: 600 }}>{W.guestsHead(v.guests.length)}</div>
            {v.guests.length === 0 && <div className="b-card-text">{W.noGuests}</div>}
            {v.guests.map((g) => {
              const p = admitOf(g);
              const needed = p ? p.needed : needAdd;
              const signed = !!p && !!me && p.signers.includes(me);
              return (
                <div key={g.id} data-testid="mem.guests-item" data-guest={g.id} style={{ marginBottom: 6 }}>
                  <div className="b-guest">
                    <MemberTile name={g.name} code={g.key} size={30} />
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="b-guest-name">{g.name}</div>
                      <div className="b-guest-sub">
                        {network && townOf(g.invitedBy) ? W.guestAskedTown(townOf(g.invitedBy)!.name, dayWords(g.since)) : W.guestAsked(dayWords(g.since))}
                      </div>
                    </div>
                  </div>
                  <div className="b-card-text">{g.letIn ? W.guestLetIn : W.guestReads}</div>
                  <div className="b-card-text">
                    {network && myTown ? W.guestNeedsTown({ name: g.name, needed, size: myTown.members.length, town: myTown.name }) : W.guestNeeds({ name: g.name, needed, body: people.body })}
                  </div>
                  {p && (
                    <div className="b-card-text">
                      {network && myTown ? W.guestCountTown({ count: p.count, size: p.size, town: myTown.name }) : W.guestCount({ count: p.count, size: p.size, people: people.people })}
                    </div>
                  )}
                  {signed && <div className="b-card-text" data-testid="mem.signed">{W.guestYouSigned}</div>}
                  {!!me && canAct && (
                    <div className="b-card-actions">
                      {p && !signed && (
                        <button className="btn b-btn mid wide" data-testid="mem.sign" onClick={() => void run({ type: 'sign', proposal: p.code })}>
                          <Icon icon={Check} colour="#ffffff" size={15} />
                          {W.signLetIn(g.name)}
                        </button>
                      )}
                      {!p && (
                        <button
                          className="btn b-btn mid wide"
                          data-testid="mem.admit"
                          onClick={() =>
                            void run({
                              type: 'propose',
                              change: { type: 'member.add', people: [{ name: g.name, key: { sign: g.key, box: g.box }, guest: g.id }] },
                              title: W.admitTitle(g.name),
                            })
                          }
                        >
                          {W.propose(g.name)}
                        </button>
                      )}
                      {!g.letIn && (
                        <button className="btn second b-btn mid wide" data-testid="mem.letIn" onClick={() => void run({ type: 'letIn', guest: g.id })}>
                          {W.letIn}
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          {error && <div className="refused-box" data-testid="mem.error">{error}</div>}
          <div className="b-card">
            <div className="b-block-head" style={{ fontSize: 14, fontWeight: 600 }}>{network ? W.removeHeadNet : W.removeHead}</div>
            <div className="b-card-body" data-testid="mem.remove">{network ? W.removeTextNet : W.removeText({ needed: needAdd, body: people.body })}</div>
          </div>
          {!data.example && canAct && (
            <div className="b-card" data-testid="mem.leave">
              <div className="b-block-head" style={{ fontSize: 14, fontWeight: 600 }}>{W.leave.head}</div>
              {leaving ? (
                <>
                  <div className="b-card-body" data-testid="mem.leaveText">{W.leave.text}</div>
                  <div className="b-card-actions">
                    <button
                      className="btn b-btn mid wide"
                      data-testid="mem.leaveYes"
                      onClick={() =>
                        void run({ type: 'leave' }).then(() => setLeaving(false))
                      }
                    >
                      {W.leave.confirm}
                    </button>
                    <button className="btn second b-btn mid wide" data-testid="mem.leaveCancel" onClick={() => setLeaving(false)}>
                      {W.leave.cancel}
                    </button>
                  </div>
                </>
              ) : (
                <div className="b-card-actions">
                  <button className="btn second b-btn mid wide" data-testid="mem.leaveButton" onClick={() => setLeaving(true)}>
                    {W.leave.button}
                  </button>
                </div>
              )}
            </div>
          )}
          {!data.example && v.me.role === 'left' && (
            <div className="b-card grey" data-testid="mem.left">
              <div className="b-card-body">{W.leave.left}</div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
