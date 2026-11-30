# Put the relay on the internet with Fly.io

Goal: the relay runs at `https://relay.protocol0.org`.

You need: the Fly.io account you have, the project folder on your Mac, and a login at the seller of the domain `protocol0.org` (to set 2 DNS records).

Read this first:

- Nothing in this project deploys by itself. You run each step below by hand.
- Steps 5 to 7 spend money on your Fly.io account. Step 13 shows how to stop it.
- The `Dockerfile` in the `relay` folder was written without running Docker, because Docker was not on the machine that built it. The first `fly deploy` is its first real build. If the build fails, step 8 says what to do.
- Run the commands in the Terminal app. Every command is on its own line. Copy it, paste it, press Enter.

## Steps

1. Install flyctl (the Fly.io tool). On a Mac with Homebrew: `brew install flyctl`. Without Homebrew, use the install line on `https://fly.io/docs/flyctl/install/`. Check it: `fly version` prints a version.

2. Log in: `fly auth login`. A browser window opens. Log in with your Fly.io account. This is the one login in these steps.

3. Go to the relay folder inside the project folder on your Mac: `cd relay`.

4. Pick the name of your app. It must be unique on all of Fly.io. Example: `protocol0-relay-yheu`. Open the file `fly.toml` in this folder and change this line:

   `app = 'protocol0-relay-CHANGE-ME'`

   to your name, for example `app = 'protocol0-relay-yheu'`. Save the file. In the same file you may change `primary_region` (the place of the machine). `fly platform regions` lists the places. `ams` is Amsterdam.

5. Create the app with that same name: `fly apps create protocol0-relay-yheu`.

6. Create the volume (a disk that keeps the boxes when the relay restarts). Use the same region as in `fly.toml`:

   `fly volumes create relay_data --region ams --size 1 --app protocol0-relay-yheu`

   The name `relay_data` must stay as it is, because `fly.toml` uses it. The size is 1 GB. If Fly asks a question about having only 1 volume, answer yes: a pilot runs on 1 machine on purpose.

7. Deploy: `fly deploy --ha=false --app protocol0-relay-yheu`. The flag `--ha=false` keeps 1 machine. The relay needs exactly 1 machine, because its boxes live on 1 volume. This step builds the image on Fly's servers and starts it. It takes a few minutes.

8. If step 7 fails, copy the last 20 lines of the output and send them to whoever helps you build. Do not change the `Dockerfile` by hand unless you know why. Common causes: a wrong region name, a name that is already taken (go back to step 4), or a network problem (run the command again).

9. Check that it runs: `fly status --app protocol0-relay-yheu`. It must show 1 machine with the state `started`. The health check column must say `passing`.

10. Check the health address on the Fly name: open `https://protocol0-relay-yheu.fly.dev/health` in a browser. It must show text like `{"ok":true,"relay":"protocol0 relay","boxes":0}`.

11. Add your own address: `fly certs add relay.protocol0.org --app protocol0-relay-yheu`. Then run `fly certs show relay.protocol0.org --app protocol0-relay-yheu`. Fly prints the exact DNS records it wants. Use the records that Fly prints. They are usually one of these 2 kinds:

    - A `CNAME` record: the name `relay`, the value `protocol0-relay-yheu.fly.dev`.
    - An `A` record and an `AAAA` record: the name `relay`, with the addresses from `fly ips list --app protocol0-relay-yheu`.

    Fly can also ask for an extra record to prove that the domain is yours. If it does, add that one too.

12. Set the DNS records at the seller of the domain:

    1. Log in at the seller of `protocol0.org`.
    2. Open the DNS settings of the domain.
    3. Add the record or records from step 11. The name is `relay` (some sellers want `relay.protocol0.org`).
    4. Save.
    5. Wait. It can take a few minutes, and sometimes a few hours. Run `fly certs show relay.protocol0.org --app protocol0-relay-yheu` again from time to time. When it says the certificate is issued, go on.
    6. Open `https://relay.protocol0.org/health` in a browser. It must show the same text as in step 10, and the browser must show a closed lock with no warning.

13. How to see what happens, and how to stop it:

    - See the log: `fly logs --app protocol0-relay-yheu`. It shows 1 line per request with the method, the status and the size, for example `POST 200 12`. It never shows content or box names.
    - See the state: `fly status --app protocol0-relay-yheu`.
    - Stop the machine for a while: `fly machine list --app protocol0-relay-yheu` shows its id, then `fly machine stop THE-ID --app protocol0-relay-yheu`. The boxes stay on the volume. The group goes on through the other relays on its list. Start it again with `fly machine start THE-ID --app protocol0-relay-yheu`. I am not sure that a stopped machine stays stopped, because `fly.toml` asks for 1 machine to run. If it starts again by itself, remove the app (next line).
    - Remove it for good: `fly apps destroy protocol0-relay-yheu`. This deletes the app and its volume, with every box on it. The entries stay on the computers of the members, so a new relay can be filled again from them.

14. Tell the groups. In Pubstad, a group adds the address `https://relay.protocol0.org` to its relays by a decision. See `docs/relay/RUN-YOUR-OWN.md`, the part "Add a relay to a group".

## Update the relay later

After a change of the code: go to the `relay` folder and run `fly deploy --ha=false --app protocol0-relay-yheu` again. The volume and the boxes stay.

## Limits of the relay

The limits and their defaults are in `relay/README.md`. To change one on Fly.io, add the environment value under `[env]` in `fly.toml` (for example `RELAY_MAX_BOX_ITEMS = '30000'`) and deploy again.

## What it costs

I am not sure of the current price. Fly.io changes its prices. Look at `https://fly.io/docs/about/pricing/` before step 7. This setup uses 1 small machine (shared CPU, 512 MB of memory), 1 GB of volume and a small amount of traffic. Expect a small monthly amount, but check the page for the real number.

## Things that are not tested

- The `Dockerfile` and `fly.toml` were not run. Docker is not available where they were written.
- What was run: the relay in production mode on a Mac, through `pnpm relay:check`, and the same start command that the Dockerfile uses, in a plain folder with `tsx` installed from the npm registry.
- The names of some `fly` options can change in new versions. If a command says it does not know an option, run it with `--help` and use the closest option.
