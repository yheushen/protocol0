# Putting the 2 sites online

These steps wait for Yheu-Shen. Nothing here was done by the build: no domain was bought, no account was made and nothing was uploaded.

The 2 sites are plain files. After a build they sit in `sites/dist/pubstad.com/` and `sites/dist/protocol0.org/`. Any host that serves static files can serve them, and each folder already holds its own `404.html`.

## My pick

I would pick Cloudflare Pages, because it serves 2 separate sites from 1 account for free and takes the 2 folders by direct upload, so the code does not need a public repository first.

## 1. Fill the values that wait in config.json

1. Open `sites/config.json`.
2. Put your contact email address in `contact`. Every "Write to Yheu-Shen" link and the security page use it.
3. Put the address of the GitHub repository in `github`, for example `https://github.com/NAME/pubstad`. The "Read the test" links add `/blob/main/...` to it, so use the address of the repository itself.
4. Put the address of the npm package in `npm` once protocol0 is published there.
5. Put the address of the pilot sign-up form in `pilotForm`.
6. When the first release exists, put the download addresses of the 2 files in `releases.mac` and `releases.windows`, and their SHA-256 codes in `releases.macSha256` and `releases.windowsSha256`.
7. Run the build and the checks again from the root of the repository:

       pnpm --dir sites --ignore-workspace run build
       pnpm --dir sites --ignore-workspace run test

   The build prints the links that still wait for a value. When every value is filled, it prints that there are none.

## 2. Buy the 2 domains, if you do not have them yet

1. Choose a registrar. Cloudflare Registrar sells domains at cost and puts them straight into the Cloudflare account that step 3 uses.
2. Buy `pubstad.com` and `protocol0.org`.
3. If you bought them somewhere else, you can keep them there and point them in step 4.

## 3. Put the sites on a host

### Cloudflare Pages (my pick)

1. Make a free Cloudflare account at dash.cloudflare.com.
2. In the dashboard open Workers and Pages, choose Create, then Pages, then "Upload assets".
3. Name the first project `pubstad-com` and upload the folder `sites/dist/pubstad.com/`.
4. Make a second project named `protocol0-org` and upload the folder `sites/dist/protocol0.org/`.
5. Each project gets an address that ends in `.pages.dev`. Open both and click through a few pages.
6. For later updates you can upload from the terminal with Cloudflare's tool: `npx wrangler pages deploy sites/dist/pubstad.com --project-name pubstad-com`, and the same for protocol0.org. The first run asks you to log in.

### GitHub Pages (the other way)

1. GitHub Pages serves 1 site per repository, so make 2 public repositories, for example `pubstad.com` and `protocol0.org`.
2. Copy the files of `sites/dist/pubstad.com/` into the first repository and the files of `sites/dist/protocol0.org/` into the second, at the top level, and push them.
3. In each repository open Settings, then Pages, and choose "Deploy from a branch" with the branch `main` and the folder `/ (root)`.
4. Each site appears at an address that ends in `.github.io` after a minute or two.

## 4. Point the domains at the host

### With Cloudflare Pages

1. Open the project `pubstad-com`, then Custom domains, and add `pubstad.com`. When the domain sits in the same Cloudflare account, Cloudflare writes the DNS record for you. When it sits at another registrar, Cloudflare shows the record to add there.
2. Do the same in `protocol0-org` with `protocol0.org`.
3. Wait until both show as active. The secure address (https) comes by itself.

### With GitHub Pages

1. In each repository open Settings, then Pages, and enter the domain under "Custom domain".
2. At your registrar add the A records that GitHub's Pages help lists for an apex domain (4 addresses that start with 185.199.), for each domain.
3. Turn on "Enforce HTTPS" in the same settings once GitHub offers it.

## 5. After the sites are online

1. Open `https://pubstad.com/` and `https://protocol0.org/` and check that the links between the 2 sites work.
2. Open an address that does not exist, for example `https://protocol0.org/nothing`, and check that the missing-address page shows.
3. Paste both addresses into a chat or social app and check that the preview image shows.
