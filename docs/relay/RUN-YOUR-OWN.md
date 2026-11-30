# Run your own relay

A relay passes entries between the computers of a group. It holds no key. It cannot read a sealed entry or make a valid one, and every copy refuses an entry that a relay changed. A second relay means that the group does not depend on 1 person: if 1 relay stops, the others go on.

You can run a relay on your own computer or on your own server. This page is for the person who does that.

## What you need

- A computer that stays on while the group uses the relay.
- Node 20 or later (from nodejs.org).
- The project folder, and `pnpm` (run `corepack enable` once, then `pnpm install`).
- An address that the members can reach (see "Make it reachable").

## Start it

1. Open a Terminal in the project folder.
2. Start the relay in production mode, with a data folder so it keeps entries after a restart:

   `pnpm relay --production --port 8080 --dir ./relay-data`

   Production mode adds size limits and rate limits, and it logs no content. The limits and their defaults are in `relay/README.md`. The defaults suit a pilot of 5 to 10 people.
3. Check it on the same computer: open `http://localhost:8080/health` in a browser. You must see `{"ok":true,...}`.
4. To test the limits on your computer: `pnpm relay:check`. It starts its own relay on another port and prints 1 line per check.
5. Stop it with Ctrl+C. The entries stay in `./relay-data`.

## Make it reachable

A member's computer must be able to open your address. 3 common ways:

- On a server with a public address: open port 8080 in the firewall of the server. The address is `http://SERVER-ADDRESS:8080`.
- At home: set the router to forward port 8080 to your computer. This depends on your router. Look up "port forwarding" for its model. Many home connections change address now and then.
- A service that gives your computer a public address (a tunnel). I did not test any, so I do not name one.

Use `https://` when you can. A plain `http://` address works, but anyone on the path between a member and the relay can see what passes. For `https://`, put a proxy in front (for example Caddy or nginx) or use a host that gives a certificate, such as Fly.io (see `docs/relay/DEPLOY.md`).

If a proxy sits in front of the relay, set `RELAY_TRUST_PROXY_HEADER` to the header where the proxy puts the real address of the sender, so that the rate limit counts each sender on its own. Set it only when the proxy is yours. See `relay/README.md`.

Check from another computer: open `YOUR-ADDRESS/health` in a browser.

## Add a relay to a group

A group's relay list is part of its constitution. Only a decision changes it. A decision counts when more than half of the members signed it.

1. Send the address of your relay to the group, for example `https://relay.example.org`.
2. A member opens the group in Pubstad and goes to the page "The constitution".
3. The member presses "Propose a change of the constitution".
4. In the field "Relay addresses, separated by commas", the current addresses are already there. Keep them, add a comma and then the new address. Example: `https://relay.protocol0.org, https://relay.example.org`.
5. The member presses "Propose this change".
6. The other members open the proposal and sign it.
7. When more than half have signed, the change takes effect. Every copy of the group now uses both relays. A copy keeps working if 1 of them is down.

To remove a relay, do the same and leave its address out of the list.

Note: the field holds the whole list. An address that you leave out is removed.

## What your relay can and cannot do

- It sees: that a box exists, how big it is, and the time of each request. It sees the network address of each sender.
- It cannot read or change an entry. A member's copy checks every signature.
- It can stop working or refuse to pass items. The other relays of the group then carry the entries.
- It logs no content and no box names. In production mode a log line holds the method, the status and the size.

## Keep it healthy

- Back up the data folder now and then. It holds 1 file per box.
- If a limit is too small for your group, raise it with an environment value (see `relay/README.md`).
- The entries also live on the computers of the members, so a lost relay can be filled again.
