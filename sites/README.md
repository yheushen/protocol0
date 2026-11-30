# The 2 websites: pubstad.com and protocol0.org

This folder is its own package, outside the pnpm workspace.

## The 3 commands

Run them from the root of the repository.

    pnpm --dir sites --ignore-workspace install --frozen-lockfile --ignore-scripts
    pnpm --dir sites --ignore-workspace run build
    pnpm --dir sites --ignore-workspace run test

- `install` installs the packages of the sites. `--ignore-scripts` skips the install scripts of the packages: the only one is esbuild's (it comes with tsx), and tsx works without it because esbuild ships its program as a package of its own. Without the flag pnpm 12 stops, because nobody decided about that script.
- `build` writes `sites/dist/pubstad.com/` and `sites/dist/protocol0.org/` and prints the links that still wait for a value in `config.json`.
- `test` serves `sites/dist/` on this Mac and runs every check with Playwright. It saves a screenshot of every page at 1440 and 390 px in `sites/shots/`.

The checks build protocol0 into `protocol0/dist/` first (`node protocol0/scripts/build.mjs`, in `tests/lib/build-protocol0.ts`), run the code of protocol0.org against that built package and start a relay from `relay/`, so run `pnpm install` once at the root first.

## Open the sites on this Mac

    pnpm --dir sites --ignore-workspace run serve

Then open http://127.0.0.1:4301/ for pubstad.com and http://127.0.0.1:4302/ for protocol0.org.

## Where things are

- `config.json` holds every value that waits for Yheu-Shen: the contact address, the release files, the GitHub and npm addresses and the pilot form.
- `src/pages/` holds 1 file for each page, `src/words/` the words of each site, `src/css/` the styles, `src/lib/` the shared parts.
- `tests/` holds the checks.
