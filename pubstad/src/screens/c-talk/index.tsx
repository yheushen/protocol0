// Talk. 1 screen for every group that has Talk, from FinalApp4Talk.html:
// the column of sub chats (open, closed, "New sub chat"), then the head of the sub chat, the pinned cards of its open
// decisions, the posts with their tools on hover, and the field. A group that opens on threads (Flood Relief Network) shows its
// threads in the same column and has a second view, Chat, with the newest posts of all threads.
// Starts from the old two layouts (threads and forum) and keeps their test ids, so each test keeps its meaning.
import { useEffect, useRef, useState } from 'react';
import { EyeOff, Hash, Info, Lock, Pause, Plus, Reply } from 'lucide-react';
import type { GroupView, PostView, ProposalView, SubchatView } from 'protocol0';
import type { GroupScreenProps } from '../../renderer/types';
import type { Action } from '../../shared/api';
import { Button, fmt, type Square } from '../../parts';
import { MemberTile } from '../../shell/Mark';
import { Icon } from '../../shell/icons';
import { words, teamPeople } from '../../words/en';
import { ModsBox, PinCard, nameOf } from './pins';
import { activeMembers, dayLabel, hidingOf, neededOf, openHide, orderPosts } from './helpers';
import './talk.css';

/** The thread of an example group that proposes a new rule, the page of the rule, and who decides it. */
const FROM_THREAD: Record<string, { thread: string; page: string; body: 'community' | 'group' }> = {
  flood: { thread: 'sandbags', page: 'netrules', body: 'community' },
};

const W = words.talk;
const SHELL = words.shell;
const SLATE = '#31333f';
const RED = '#d92d2d';
const SHOWN = 6;

/** Runs an action, and keeps the refusal (or a short notice after a proposal) to show under the field. */
function useRun(act: GroupScreenProps['act']) {
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const run = async (a: Action, said?: string) => {
    const r = await act(a);
    setError(r.ok ? null : (r.error ?? ''));
    setNotice(r.ok && said ? said : null);
    return r;
  };
  const show = (
    <>
      {error !== null && (
        <div className="tk-orange tk-compose-line" data-testid="talk.error">
          {SHELL.error(error)}
        </div>
      )}
      {notice !== null && (
        <div className="small tk-compose-line" data-testid="talk.notice">
          {notice}
        </div>
      )}
    </>
  );
  return { run, show };
}

/** The word for who signs a decision: the team name, or "members". */
function bodyWord(v: GroupView, pr: ProposalView): string {
  const team = pr.body.type === 'team' ? v.teams.find((r) => r.id === (pr.body as { id: string }).id) : undefined;
  return team ? teamPeople(team.name) : W.members;
}

/** Answer, propose to hide, propose a pause: small tools that show when the pointer is over a post. */
function Tools(p: {
  v: GroupView;
  me: string | null;
  post: PostView;
  run: (a: Action, said?: string) => Promise<{ ok: boolean }>;
  onAnswer: (post: PostView) => void;
}) {
  const { v, me, post } = p;
  if (v.me.role !== 'member' || !v.canWrite || post.hidden) return null;
  const myTeams = v.teams.filter((r) => me && r.members.includes(me));
  const subName = v.subchats.find((s) => s.id === post.subchat)?.name ?? v.name;
  const canHide = post.subchat !== 'helper' && !openHide(v, post);
  const hideTeam = myTeams.find((r) => r.powers.includes('hide-post'));
  const pauseTeam = myTeams.find((r) => r.powers.includes('pause-member'));
  const author = v.members.find((m) => m.id === post.author);
  const canPause =
    !!pauseTeam && !!author && author.status === 'member' && !author.helper && author.id !== me && !v.proposals.some((x) => x.change.type === 'pause' && x.change.member === author.id && x.status === 'open');
  return (
    <div className="tk-tools" data-testid="p.tools">
      <button type="button" className="tk-tool" title={W.answer} aria-label={W.answer} data-testid="p.answer" onClick={() => p.onAnswer(post)}>
        <Icon icon={Reply} colour={SLATE} />
      </button>
      {canHide && (
        <button
          type="button"
          className="tk-tool"
          title={W.proposeHide}
          aria-label={W.proposeHide}
          data-testid="p.proposeHide"
          onClick={() =>
            void p.run(
              { type: 'propose', change: { type: 'hide', post: post.code }, title: W.hideTitle(subName), body: hideTeam ? { type: 'team', id: hideTeam.id } : { type: 'group' } },
              W.proposedHide,
            )
          }
        >
          <Icon icon={EyeOff} colour={SLATE} />
        </button>
      )}
      {canPause && author && pauseTeam && (
        <button
          type="button"
          className="tk-tool"
          title={W.proposePause}
          aria-label={W.proposePause}
          data-testid="p.proposePause"
          onClick={() =>
            void p.run(
              { type: 'propose', change: { type: 'pause', member: author.id, days: 30 }, title: W.pauseTitle(author.name), body: { type: 'team', id: pauseTeam.id } },
              W.proposedPause(author.name, pauseTeam.name),
            )
          }
        >
          <Icon icon={Pause} colour={SLATE} />
        </button>
      )}
    </div>
  );
}

/** The small card under a post that has an open proposal to hide it. */
function HideCard(p: { v: GroupView; me: string | null; post: PostView; canSign: boolean; sign: (code: string) => void }) {
  const flag = openHide(p.v, p.post);
  if (!flag) return null;
  return (
    <div data-testid="p.flagged" className="tk-card">
      <span>{W.hideLine(flag.count, flag.size, flag.needed, bodyWord(p.v, flag))}</span>
      {!(p.me && flag.signers.includes(p.me)) && p.canSign && (
        <Button small testId="p.hide" onClick={() => p.sign(flag.code)}>
          {W.hideButton}
        </Button>
      )}
    </div>
  );
}

export function Talk(p: GroupScreenProps) {
  return <TalkScreen key={p.data.view.id} {...p} />;
}

function TalkScreen(p: GroupScreenProps) {
  const { data, act, nav, route } = p;
  const v = data.view;
  const me = data.myId;
  const now = Date.now();
  // a group started since run 10 has the talk of the Talk kit
  const forum = data.kit === 'talk' || data.kit === 'none';
  const riders = data.example === 'riders';
  // a real group is one that is not an example group
  const real = !data.example;
  const pfx = riders ? 'rf' : 'fo';
  const tp = riders ? 'rft' : 'ft';
  const { run, show } = useRun(act);
  const iAmMember = v.me.role === 'member';
  const active = activeMembers(v);

  const teamOf = (s: SubchatView) => (s.team ? v.teams.find((r) => r.id === s.team) : undefined);
  const subs = v.subchats.filter((s) => s.id !== 'helper' && (!s.team || (teamOf(s) && me && teamOf(s)!.members.includes(me))));
  const openSubs = subs.filter((s) => !s.team);
  const closedSubs = subs.filter((s) => s.team);

  const firstId = () => {
    const wanted = data.example === 'renters' ? 'deposits' : riders ? 'roads' : '';
    return subs.find((s) => s.id === route.select)?.id ?? subs.find((s) => s.id === wanted)?.id ?? openSubs[0]?.id ?? closedSubs[0]?.id ?? '';
  };
  const [on, setOn] = useState<string>(firstId);
  const [mode, setMode] = useState<'threads' | 'chat'>('threads');
  const [edited, setEdited] = useState<Record<string, string>>({});
  const [posted, setPosted] = useState<Record<string, boolean>>({});
  const [reply, setReply] = useState<{ sub: string; code: string } | null>(null);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [earlier, setEarlier] = useState<Record<string, boolean>>({});
  // New sub chat in a real group: the form is open, the name typed so far, and the name of the sub chat just opened
  const [naming, setNaming] = useState(false);
  const [subName, setSubName] = useState('');
  const [opened, setOpened] = useState<string | null>(null);
  const postsRef = useRef<HTMLDivElement>(null);

  // A search result or a click on a notification asks for 1 sub chat.
  useEffect(() => {
    if (route.select && subs.some((s) => s.id === route.select)) {
      setOn(route.select);
      setMode('threads');
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [route.select]);

  const open = subs.find((s) => s.id === on) ?? subs[0];
  const posts = open ? orderPosts(v, open.id) : [];
  const shownAll = !!open && earlier[open.id];
  const shown = shownAll ? posts : posts.slice(-SHOWN);

  // The newest post is in view.
  useEffect(() => {
    const el = postsRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [open?.id, shown.length, mode]);

  /** The test id of a picker: the sub chat id, or a short name when the id is made by the record. */
  const pickId = (s: SubchatView) => {
    if (s.name === W.movingName) return 'moving';
    if (s.team || !/^[a-z]{2,12}$/.test(s.id)) return s.name.toLowerCase().replace(/[^a-z]+/g, '-').replace(/^-|-$/g, '');
    return s.id;
  };
  const decisionOf = (id: string): ProposalView | undefined =>
    v.proposals.find((x) => (x.body.type === 'group' || x.body.type === 'community') && x.change.type !== 'object' && x.from === id);
  const meta = (id: string) => {
    const list = orderPosts(v, id);
    const d = decisionOf(id);
    const latest = Math.max(0, ...list.map((e) => e.post.time));
    const tail = d ? (d.body.type === 'community' ? W.becameDecisionNet(d.no) : W.becameDecision(d.no)) : latest ? W.lastPost(fmt.day(latest)) : W.noPostsYet;
    return `${W.postsCount(list.length)} ${tail}`;
  };
  const realName = (id: string) => v.members.find((m) => m.id === id)?.name ?? v.guests.find((g) => g.id === id)?.name ?? W.someone;
  const who = (id: string) => nameOf(v, me, id);

  // ---------------------------------------------------------------- the column of sub chats

  const subButton = (s: SubchatView, i: number, kid: boolean) => {
    const isOn = !!open && s.id === open.id && !(mode === 'chat' && !forum);
    const id = forum ? `${tp}.${pickId(s)}` : !s.team && i < 3 ? `th.t${i + 1}` : `th-${s.id}`;
    const pick = () => {
      setOn(s.id);
      setMode('threads');
    };
    if (!forum && !s.team) {
      return (
        <button key={s.id} type="button" className={'tk-sub two' + (isOn ? ' on' : '')} data-testid={id} onClick={pick}>
          <span className="tk-sub-name" data-testid={`th-${s.id}`}>{s.name}</span>
          <span className="tk-sub-meta">{meta(s.id)}</span>
        </button>
      );
    }
    return (
      <button key={s.id} type="button" className={'tk-sub' + (isOn ? ' on' : '')} data-testid={id} data-kid={kid ? 'yes' : undefined} title={s.team ? W.closedLabel(s.name, teamOf(s)?.members.length ?? 0) : undefined} onClick={pick}>
        <Icon icon={s.team ? Lock : Hash} colour={isOn ? RED : '#5a5d6a'} size={14} />
        <span className="tk-sub-name">{s.name}</span>
      </button>
    );
  };
  const tree = (list: SubchatView[], kid: boolean): React.ReactNode =>
    list.map((s) => {
      const kids = forum ? openSubs.filter((c) => c.parent === s.id) : [];
      return (
        <div key={s.id}>
          {subButton(s, openSubs.indexOf(s), kid)}
          {kids.length > 0 && <div className="tk-kids">{tree(kids, true)}</div>}
        </div>
      );
    });
  const roots = openSubs.filter((s) => !forum || !s.parent || !openSubs.some((c) => c.id === s.parent));

  const moving = v.subchats.find((s) => s.name === W.movingName && !s.team);
  // A real group opens as many named sub chats as the constitution allows; an example group opens Moving out once.
  const canOpenSub = forum && !riders && (real || !moving) && v.settings.subchats === 'any-member' && iAmMember && v.canWrite;
  const openNamed = async () => {
    const name = subName.trim();
    if (!name) return;
    const r = await run({ type: 'openSubchat', name });
    if (r.ok) {
      const made = r.data.view.subchats.find((s) => s.id === r.code) ?? [...r.data.view.subchats].reverse().find((s) => s.name === name && !s.team);
      if (made) setOn(made.id);
      setMode('threads');
      setNaming(false);
      setSubName('');
      setOpened(name);
    }
  };
  const openSub = async () => {
    const r = await run({ type: 'openSubchat', name: W.movingName });
    if (r.ok) {
      const made = r.data.view.subchats.find((s) => s.name === W.movingName && !s.team);
      if (made) setOn(made.id);
    }
  };

  const column = (
    <nav className="tk-subs" data-testid="talk.subs">
      {!forum && (
        <div className="tk-seg">
          <button type="button" className={mode === 'threads' ? 'on' : ''} aria-pressed={mode === 'threads'} data-testid="tv.threads" onClick={() => setMode('threads')}>{W.threads}</button>
          <button type="button" className={mode === 'chat' ? 'on' : ''} aria-pressed={mode === 'chat'} data-testid="tv.chat" onClick={() => setMode('chat')}>{W.chat}</button>
        </div>
      )}
      <div className="tk-label">{forum ? W.subchats : W.threads}</div>
      {tree(roots, false)}
      {closedSubs.length > 0 && (
        <>
          <div className="tk-label second">{W.closedSubchats}</div>
          {closedSubs.map((s, i) => subButton(s, i, false))}
        </>
      )}
      {canOpenSub && real && naming && (
        <div className="tk-newform" data-testid="fo.subForm">
          <input
            className="field"
            aria-label={W.newSubName}
            placeholder={W.newSubName}
            value={subName}
            autoFocus
            onChange={(e) => setSubName(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') void openNamed();
            }}
            data-testid="fo.subName"
          />
          <div className="tk-newform-row">
            <Button small testId="fo.subMake" disabled={!subName.trim()} onClick={() => void openNamed()}>{W.newSubMake}</Button>
            <button type="button" className="tk-link" data-testid="fo.subCancel" onClick={() => { setNaming(false); setSubName(''); }}>{W.newSubCancel}</button>
          </div>
        </div>
      )}
      {canOpenSub && !(real && naming) && (
        <button type="button" className="tk-sub tk-new" data-testid="fo.openSub" onClick={() => (real ? (setNaming(true), setOpened(null)) : void openSub())}>
          <Icon icon={Plus} size={14} />
          <span className="tk-sub-name">{W.newSub}</span>
        </button>
      )}
      {real && opened && !naming && (
        <div className="tk-colnote" data-testid="fo.subOpened">{W.newSubOpened(opened)}</div>
      )}
      {!real && moving && forum && !riders && (
        <div className="tk-colnote" data-testid="fo.hasMoving">{W.movingOpen}</div>
      )}
    </nav>
  );

  if (!open) {
    return (
      <div className="tk" data-testid="screen-talk">
        {column}
        <section className="tk-main">
          <div className="tk-empty" style={{ margin: 24 }}>{forum ? W.noSubchats : W.noThreads}</div>
        </section>
      </div>
    );
  }

  // ---------------------------------------------------------------- the head

  const team = teamOf(open);
  const parent = open.parent ? v.subchats.find((s) => s.id === open.parent) : undefined;
  const chatView = !forum && mode === 'chat';
  const kicker = chatView
    ? W.chatSideHead
    : forum
      ? team ? W.kickerClosed(team.members.length) : parent ? W.kickerInside(parent.name) : W.kickerOf(v.name)
      : W.threadKicker(v.name, posts.length);
  const ids = forum
    ? { posts: `${pfx}.posts`, item: `${pfx}.posts-item`, title: `${pfx}.title`, kicker: `${pfx}.kicker`, canPost: `${pfx}.canPost`, draft: `${pfx}.draft`, post: `${pfx}.post`, posted: `${pfx}.posted`, answering: `${pfx}.answering` }
    : { posts: 'thread.posts', item: 'thread.posts-item', title: 'thread.title', kicker: 'thread.kicker', canPost: 'thread.canPost', draft: 'thread.draft', post: 'thread.post', posted: 'thread.posted', answering: 'thread.answering' };

  const peopleIds = team ? team.members : active.map((m) => m.id);
  const faces = [...(me && peopleIds.includes(me) ? [me] : []), ...peopleIds.filter((id) => id !== me)].slice(0, 5);

  const decidedCount = v.proposals.filter((x) => x.body.type === 'group' && x.change.type !== 'object' && x.status === 'decided').length;
  const need = neededOf(v.settings.rulePage, active.length);
  const half = v.settings.rulePage.kind === 'more-than' && v.settings.rulePage.num * 2 === v.settings.rulePage.den;
  const modTeam = v.teams.find((r) => r.powers.includes('hide-post') || r.powers.includes('pause-member'));
  const row = (head: string, text: string, id?: string) => (
    <div className="tk-about-row">
      <div className="small">{head}</div>
      <div data-testid={id}>{text}</div>
    </div>
  );
  const about = (
    <div className="tk-about" data-testid="talk.about-panel" style={{ display: aboutOpen ? 'block' : 'none' }}>
      <h2 className="heading">{W.thisGroup}</h2>
      {row(W.membersHead, W.memberLine(active.length), `${pfx}.memberLine`)}
      {row(W.constitutionHead, half ? W.constitutionHalf(need, active.length) : W.constitutionOther(need, active.length), `${pfx}.ruleLine`)}
      {row(W.decidedHead, W.decidedLine(decidedCount), `${pfx}.decidedLine`)}
      {riders && modTeam && row(W.moderatorsHead, W.moderatorsLine(modTeam.members.length, Math.floor(modTeam.members.length / 2) + 1), 'rf.modLine')}
      {riders && row(W.appealHeadBox, W.appealBoxLine(need))}
      {!riders && row(W.newSubHead, W.newSubLine)}
    </div>
  );

  const head = (
    <header className="tk-head" data-testid="talk.head">
      <Icon icon={chatView ? Hash : team ? Lock : Hash} colour={SLATE} />
      <h2 className="tk-name" data-testid={chatView ? 'chat.title' : ids.title}>{chatView ? W.chat : open.name}</h2>
      <span className="tk-kicker" data-testid={chatView ? 'chat.kicker' : ids.kicker}>{kicker}</span>
      <div className="tk-people">
        {faces.map((id) => (
          <div key={id} className="tk-people-tile">
            <MemberTile name={realName(id)} code={id} size={24} />
          </div>
        ))}
        <span className="tk-people-count" data-testid="talk.count">{peopleIds.length.toLocaleString('en-US')}</span>
      </div>
      {forum && (
        <button type="button" className={'tk-about-btn' + (aboutOpen ? ' on' : '')} title={W.about} aria-label={W.about} aria-expanded={aboutOpen} data-testid="talk.about" onClick={() => setAboutOpen(!aboutOpen)}>
          <Icon icon={Info} colour={SLATE} />
        </button>
      )}
    </header>
  );

  // ---------------------------------------------------------------- the pinned cards

  const mySigned = (pr: ProposalView) => !!me && pr.signers.includes(me);
  const sign = (code: string) => void run({ type: 'sign', proposal: code });
  const bodyCells = (pr: ProposalView): Square[] => {
    const ids2 = pr.body.type === 'team' ? (v.teams.find((r) => r.id === (pr.body as { id: string }).id)?.members ?? []) : active.map((m) => m.id);
    return ids2.map((id) => ({ key: id, signed: pr.signers.includes(id), mine: id === me, title: who(id) }));
  };
  const endsOf = (pr: ProposalView) => W.endsOn(fmt.day(pr.endsAt));

  // The join card: a guest asks to join, in every sub chat, while the proposal is open or was decided today.
  const joinPr = v.proposals.find(
    (x) => x.change.type === 'member.add' && x.change.people.some((q) => q.guest) && (x.status === 'open' || (x.status === 'decided' && now - (x.decidedAt ?? 0) < 24 * 3600 * 1000)),
  );
  const joinCard = (() => {
    if (!joinPr || joinPr.change.type !== 'member.add') return null;
    const guestId = joinPr.change.people.find((q) => q.guest)?.guest;
    const guest = v.guests.find((g) => g.id === guestId);
    const gname = joinPr.change.people.map((q) => q.name).join(', ');
    const by = guest ? who(guest.invitedBy) : W.someone;
    if (joinPr.status === 'decided') {
      return <PinCard key="join" testId="fo.join.done" done kicker={W.pinGroup(v.name)} title={W.joinDone(gname)} pill={W.decided} line={W.joinDoneLine(joinPr.count, joinPr.size, active.length)} lineId="fo.join.line" />;
    }
    const signed = mySigned(joinPr);
    const left = Math.max(joinPr.needed - joinPr.count, 0);
    return (
      <PinCard
        key="join"
        testId={signed ? 'fo.join.signed' : 'fo.join.canSign'}
        kicker={W.pinJoin}
        ends={endsOf(joinPr)}
        title={W.joinAsks(gname)}
        text={signed ? W.joinSigned : W.joinInvited(by)}
        cells={bodyCells(joinPr)}
        cellsId="fo.join.cells"
        line={W.joinLine(joinPr.count, joinPr.size, joinPr.needed)}
        lineId="fo.join.line"
        side={
          <>
            {!signed && iAmMember && <Button small testId="fo.join.sign" onClick={() => sign(joinPr.code)}>{W.joinSign(gname)}</Button>}
            {signed && data.exampleMembers && left > 0 && (
              <>
                <Button small kind="example" testId="fo.join.more" onClick={() => void run({ type: 'exampleSign', proposal: joinPr.code })}>{W.joinMore(left)}</Button>
                <span className="tk-pin-note">{SHELL.onlyExample}</span>
              </>
            )}
          </>
        }
      />
    );
  })();

  // The pause card, in the team sub chat of the team that holds the power.
  const pausePrs = team ? v.proposals.filter((x) => x.change.type === 'pause' && x.body.type === 'team' && x.body.id === team.id && x.status !== 'undone' && x.status !== 'closed' && x.status !== 'stopped') : [];
  const pauseCards = pausePrs.map((pr) => {
    if (!team || pr.change.type !== 'pause') return null;
    const name = who(pr.change.member);
    const teamWord = teamPeople(team.name);
    if (pr.status === 'decided') {
      return (
        <PinCard
          key={pr.code}
          testId="rf.pause.done"
          done
          kicker={W.pinTeam(team.name)}
          title={W.pauseDone(name, pr.change.days)}
          text={W.pauseDoneTail(name)}
          pill={W.decided}
          line={W.pauseDoneLine(pr.count, pr.size, teamWord)}
          lineId="rf.pause.line"
        />
      );
    }
    if (pr.status !== 'open') return null;
    return (
      <PinCard
        key={pr.code}
        testId="rf.pause.canSign"
        kicker={W.pinTeam(team.name)}
        ends={endsOf(pr)}
        title={W.pauseHead(name, pr.change.days)}
        text={riders ? W.pauseWhy : undefined}
        cells={bodyCells(pr)}
        cellsId="rf.pause.cells"
        line={W.pauseLine(pr.count, pr.size, pr.needed, teamWord)}
        lineId="rf.pause.line"
        side={!mySigned(pr) && me && team.members.includes(me) ? <Button small testId="rf.pause.sign" onClick={() => sign(pr.code)}>{W.pauseSign}</Button> : undefined}
      />
    );
  });

  // The appeal card: an objection to a decided pause, in every sub chat.
  const appealPr = v.proposals.find((x) => {
    if (x.change.type !== 'object') return false;
    const target = v.proposals.find((t) => t.code === (x.change as { target: string }).target);
    return !!target && target.change.type === 'pause' && (x.status === 'open' || x.status === 'decided');
  });
  const appealCard = (() => {
    if (!appealPr || appealPr.change.type !== 'object') return null;
    const target = v.proposals.find((t) => t.code === (appealPr.change as { target: string }).target)!;
    const name = target.change.type === 'pause' ? who(target.change.member) : W.someone;
    if (appealPr.status === 'decided') {
      return <PinCard key="appeal" testId="rf.appeal.done" done kicker={W.pinAppeal} title={W.appealDone} pill={W.decided} line={W.appealDoneLine(appealPr.count, appealPr.size, name)} lineId="rf.appeal.line" />;
    }
    const signed = mySigned(appealPr);
    const left = Math.max(appealPr.needed - appealPr.count, 0);
    return (
      <PinCard
        key="appeal"
        testId={signed ? 'rf.appeal.signed' : 'rf.appeal.canSign'}
        kicker={W.pinAppeal}
        ends={endsOf(appealPr)}
        title={W.appealHead(name)}
        text={signed ? W.appealYouSigned : W.appealReason(name, appealPr.change.reason)}
        cells={bodyCells(appealPr)}
        line={W.appealLine(appealPr.count, appealPr.size, appealPr.needed)}
        lineId="rf.appeal.line"
        side={
          <>
            {!signed && iAmMember && <Button small testId="rf.appeal.sign" onClick={() => sign(appealPr.code)}>{W.appealSign}</Button>}
            {data.exampleMembers && left > 0 && (
              <>
                <Button small kind="example" testId="rf.appeal.more" onClick={() => void run({ type: 'exampleSign', proposal: appealPr.code })}>{W.appealMore(left)}</Button>
                <span className="tk-pin-note">{SHELL.onlyExample}</span>
              </>
            )}
          </>
        }
      />
    );
  })();

  // C1: an open decision that came from this sub chat is pinned above the posts, with its squares and the Sign button.
  // A network decision is pinned too, with 1 square for each town: blue when the town signed, red outline on your town.
  const network = v.community && data.kit === 'decide';
  // A network decision that the thread became stays pinned on the day it took effect, marked Decided.
  const decidedToday = (x: ProposalView) => network && !!x.groups && x.status === 'decided' && now - (x.decidedAt ?? 0) < 24 * 3600 * 1000;
  const fromHere = v.proposals.filter(
    (x) => x.from === open.id && (x.status === 'open' || decidedToday(x)) && x.change.type !== 'object' && (!x.groups || network) && x.change.type !== 'member.add',
  );
  const myGroup = v.members.find((m) => m.id === me)?.group;
  const decisionCards = fromHere.map((pr) => {
    if (pr.groups) {
      const mine = mySigned(pr);
      const done = pr.status === 'decided';
      return (
        <PinCard
          key={pr.code}
          testId="pin.decision"
          done={done}
          pill={done ? W.decided : undefined}
          kicker={W.pinNet(pr.no)}
          ends={endsOf(pr)}
          title={pr.title}
          text={mine ? W.youSigned : undefined}
          cells={pr.groups.map((g) => ({ key: g.id, signed: g.signed, mine: g.id === myGroup, title: g.name }))}
          cellsId="pin.cells"
          line={W.signedLineTowns(pr.groupsSigned ?? 0, pr.size, pr.needed)}
          lineId="pin.line"
          side={!mine && !done && iAmMember ? <Button small testId="pin.sign" onClick={() => sign(pr.code)}>{W.signButton}</Button> : undefined}
        />
      );
    }
    const teamBody = pr.body.type === 'team' ? v.teams.find((r) => r.id === (pr.body as { id: string }).id) : undefined;
    const mine = mySigned(pr);
    const mayGroup = iAmMember && (!teamBody || (!!me && teamBody.members.includes(me)));
    return (
      <PinCard
        key={pr.code}
        testId="pin.decision"
        kicker={teamBody ? W.pinTeam(teamBody.name) : W.pinGroup(v.name)}
        ends={endsOf(pr)}
        title={pr.title}
        text={mine ? W.youSigned : undefined}
        cells={bodyCells(pr)}
        cellsId="pin.cells"
        line={W.signedLine(pr.count, pr.size, pr.needed, teamBody ? teamPeople(teamBody.name) : W.members)}
        lineId="pin.line"
        side={!mine && mayGroup ? <Button small testId="pin.sign" onClick={() => sign(pr.code)}>{W.signButton}</Button> : undefined}
      />
    );
  });

  const showMods = !!team && team.powers.some((q) => q === 'hide-post' || q === 'pause-member');
  const pins = [joinCard, ...pauseCards, appealCard, ...decisionCards].filter(Boolean);

  // ---------------------------------------------------------------- the posts

  // A real group (no example) starts the post box empty; the example groups keep their drafts.
  const draft = edited[open.id] ?? (real ? '' : riders ? (team ? W.draftsRiders.team : (W.draftsRiders[open.id] ?? W.draftOther)) : forum ? W.draftOther : (W.draftsThreads[open.id] ?? W.draftOther));
  const paused = v.pauses.some((x) => x.member === me && x.until > now);
  // In a real group the box stays after a post, empty again, so the next post can follow.
  const canPost = iAmMember && v.canWrite && !paused && (real || !posted[open.id]);
  const submit = async () => {
    if (!draft.trim()) return;
    const to = reply && reply.sub === open.id ? reply.code : undefined;
    const r = await run({ type: 'post', subchat: open.id, text: draft, replyTo: to });
    if (r.ok) {
      setPosted({ ...posted, [open.id]: true });
      setReply(null);
      if (real) setEdited({ ...edited, [open.id]: '' });
    }
  };
  /** "Answer": the next post carries this post's code, and the field comes back if it was closed. */
  const answer = (x: PostView) => {
    setReply({ sub: open.id, code: x.code });
    setPosted({ ...posted, [open.id]: false });
  };
  const replyTarget = reply && reply.sub === open.id ? v.posts.find((x) => x.code === reply.code) : undefined;
  const hideNo = (post: PostView) => hidingOf(v, post)?.no ?? null;

  const postRow = ({ post, depth }: { post: PostView; depth: number }) => {
    const hp = post.hidden ? hidingOf(v, post) : undefined;
    const pauseOpen = post.hidden ? v.proposals.find((x) => x.change.type === 'pause' && x.change.member === post.author && x.status === 'open') : undefined;
    const modSub = pauseOpen && pauseOpen.body.type === 'team' ? closedSubs.find((s) => s.team === (pauseOpen.body as { id: string }).id) : undefined;
    const helper = post.subchat === 'helper';
    return (
      <div key={post.code}>
        <div className={'tk-post' + (depth > 0 ? ' reply' : '')} data-testid={ids.item} data-hidden={post.hidden ? 'yes' : 'no'} data-depth={depth}>
          <MemberTile name={realName(post.author)} code={post.author} size={34} />
          <div className="tk-post-main">
            <div className="tk-post-head">
              <strong>{who(post.author)}</strong> <span className="tk-post-time">{fmt.time(post.time)}</span>
              {helper && <span className="tk-tag">{W.helperLabel}</span>}
            </div>
            {post.hidden ? (
              forum ? (
                <div className="tk-orange" data-testid="p.hidden">{hp ? W.hiddenLine(hp.count, hp.size, bodyWord(v, hp)) : W.hiddenPlain}</div>
              ) : (
                <div className="tk-orange" data-testid="thread.hidden">{W.threadHidden(hideNo(post), hp?.count ?? 0, hp?.size ?? 0)}</div>
              )
            ) : helper ? (
              <div className="helper-post" style={{ marginTop: 4 }}>{post.text}</div>
            ) : (
              post.text !== null && <div className="tk-post-text">{post.text}</div>
            )}
            <HideCard v={v} me={me} post={post} canSign={iAmMember} sign={sign} />
            {pauseOpen && pauseOpen.change.type === 'pause' && (
              <div className="tk-hint" data-testid="p.pauseHint">
                <span>{W.pauseHint(who(pauseOpen.change.member))}</span>
                {modSub && <Button small kind="second" testId="p.openMods" onClick={() => setOn(modSub.id)}>{W.openTeam(modSub.name)}</Button>}
              </div>
            )}
          </div>
          <Tools v={v} me={me} post={post} run={run} onAnswer={answer} />
        </div>
      </div>
    );
  };

  // Chat view of a threads group: the newest 9 posts of all threads, in the order of time.
  const chatPosts = chatView
    ? v.posts
        .filter((x) => {
          const sub = x.subchat === 'helper' ? v.posts.find((y) => y.code === x.replyTo)?.subchat : x.subchat;
          return openSubs.some((t) => t.id === sub);
        })
        .sort((a, b) => a.time - b.time || a.number - b.number)
        .slice(-9)
    : [];
  const threadOfPost = (x: PostView) => {
    const sub = x.subchat === 'helper' ? v.posts.find((y) => y.code === x.replyTo)?.subchat : x.subchat;
    return openSubs.find((t) => t.id === sub);
  };

  const withDays = (list: { post: PostView; depth: number }[], make: (e: { post: PostView; depth: number }) => React.ReactNode) => {
    const out: React.ReactNode[] = [];
    let last: number | null = null;
    for (const e of list) {
      if (last === null || !(new Date(last).toDateString() === new Date(e.post.time).toDateString())) out.push(<div key={`d${e.post.code}`} className="tk-day">{dayLabel(e.post.time, now)}</div>);
      last = e.post.time;
      out.push(make(e));
    }
    return out;
  };

  // A thread of an example group can turn into a new rule: in Flood Relief Network, the thread on sandbags proposes
  // a rule of the network, so the network decides it (4 of the 6 towns).
  const where = data.example ? FROM_THREAD[data.example] : undefined;
  const plan = where && data.example && W.fromThread[data.example] ? { ...where, ...W.fromThread[data.example] } : undefined;
  const rules = plan ? v.pages.find((x) => x.id === plan.page) : undefined;
  const decision = decisionOf(open.id);
  const canPropose = !forum && !!plan && open.id === plan.thread && !decision && !!rules && iAmMember;
  const propose = async () => {
    if (!rules || !plan) return;
    const net = plan.body === 'community';
    const rows = (rules.content ?? '').split('\n').filter((l) => l.trim().startsWith('|') && !/^\|[\s|:-]+\|?$/.test(l.trim()));
    const next = Math.max(0, ...v.proposals.filter((x) => x.body.type === (net ? 'community' : 'group') && x.change.type !== 'object').map((x) => x.no)) + 1;
    const line = `| ${Math.max(rows.length - 1, 0) + 1} | ${plan.rule} | ${net ? W.ruleByNet(next) : W.ruleBy(next)} |`;
    const content = (rules.content ?? '').trimEnd() + '\n' + line;
    const r = await run({ type: 'propose', change: { type: 'page', page: plan.page, content }, title: plan.title, from: open.id, body: net ? { type: 'community' } : undefined });
    if (r.ok) nav({ screen: 'group', id: v.id, tab: 'decide', select: r.code });
  };

  return (
    <div className="tk" data-testid="screen-talk">
      {column}
      <section className="tk-main">
        {head}
        {about}
        {showMods && team && !chatView && <ModsBox v={v} me={me} team={team} activeCount={active.length} />}
        {!chatView && pins.length > 0 && <div className="tk-pins" data-testid="talk.pins">{pins}</div>}
        {chatView && (
          <div className="tk-note" style={{ marginTop: 12 }}>
            {W.chatSideText}
          </div>
        )}
        <div className="tk-posts" ref={postsRef}>
          {chatView ? (
            <div className="tk-posts-in" data-testid="chat.posts">
              {chatPosts.map((x) => (
                <div key={x.code} className="tk-post" data-testid="chat.posts-item">
                  <MemberTile name={realName(x.author)} code={x.author} size={34} />
                  <div className="tk-post-main">
                    <div className="tk-post-head">
                      <strong>{who(x.author)}</strong> <span className="tk-post-time">{dayLabel(x.time, now)}</span>
                      <span className="tk-where">{W.chatWhere(threadOfPost(x)?.name ?? '')}</span>
                    </div>
                    <div className="tk-post-text">{x.text ?? W.chatHidden(hideNo(x))}</div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="tk-posts-in" data-testid={ids.posts}>
              {posts.length > shown.length && (
                <div className="tk-earlier">
                  <Button small kind="second" testId="talk.earlier" onClick={() => setEarlier({ ...earlier, [open.id]: true })}>{W.earlier}</Button>
                </div>
              )}
              {withDays(shown, postRow)}
              {posts.length === 0 && forum && (
                <div className="tk-empty" data-testid={`${pfx}.empty`}>{W.empty}</div>
              )}
            </div>
          )}
        </div>
        {!chatView && (
          <div className="tk-compose">
            {canPost && replyTarget && (
              <div className="small" data-testid={ids.answering} style={{ marginBottom: 6 }}>
                {W.answering(who(replyTarget.author))}{' '}
                <button type="button" className="tk-link" data-testid="p.answerCancel" onClick={() => setReply(null)}>{W.cancelAnswer}</button>
              </div>
            )}
            {canPost && (
              <div className="tk-field" data-testid={ids.canPost}>
                <input aria-label={W.yourPost(open.name)} placeholder={W.yourPost(open.name)} value={draft} onChange={(e) => setEdited({ ...edited, [open.id]: e.target.value })} data-testid={ids.draft} />
                <Button small testId={ids.post} onClick={() => void submit()}>{W.post}</Button>
              </div>
            )}
            {posted[open.id] && <div className="small tk-compose-line" data-testid={ids.posted}>{forum ? W.forumPosted : W.posted}</div>}
            {canPropose && (
              <div className="tk-compose-line">
                <Button kind="second" small testId="thread.propose" onClick={() => void propose()}>{W.propose}</Button>
              </div>
            )}
            {!forum && decision && (
              <div className="text tk-compose-line" data-testid="thread.hasDecision">
                {decision.body.type === 'community' ? W.threadBecameNet(decision.no) : W.threadBecame(decision.no)}{' '}
                <button type="button" className="tk-link" data-testid="thread.openDecision" onClick={() => nav({ screen: 'group', id: v.id, tab: 'decide', select: decision.code })}>
                  {decision.body.type === 'community' ? W.openDecisionNet(decision.no) : W.openDecision(decision.no)}
                </button>
              </div>
            )}
            {show}
          </div>
        )}
      </section>
    </div>
  );
}
