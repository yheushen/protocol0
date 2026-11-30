# Release checklist: what waits for your word

Each item on this list waits for your word, unless the item says that it is done. Each item is prepared so that you can do it when you decide.
The sections follow the order that works best, because some steps need an earlier one.
For example, the Windows build needs GitHub, and npm needs the licence.

Never put a password, a certificate or a key in a file that git tracks. Each step below says where a secret goes instead.

## Where each item is

| Item that waits for your word | Section |
|---|---|
| The licence | 1 |
| A contact address | 2 |
| The privacy note and the consent note | 3 |
| The words of the app | 4 |
| GitHub | 5 |
| npm | 6 |
| The relay on the internet | 7 |
| The update address | 8 |
| Signing the Mac app | 9 |
| The Windows build | 10 |
| Signing the Windows app | 11 |
| A real AI model for the helper | 12 |

## 1. The licence

Done on 1 December 2026. Yheu-Shen chose option 1 of [the licence choice](LICENSE-CHOICE.md):
Apache 2.0 for all the code (`LICENSE` and `protocol0/LICENSE`, with "Copyright 2026 Yheu-Shen Chua"),
and CC BY 4.0 for the text of the specification (`docs/LICENSE-TEXT.md`, a line at the top of `docs/PROTOCOL.md`
and in the footer of the specification page). Every `package.json` says `Apache-2.0`.

## 2. A contact address

Done on 1 December 2026. The address is x@yheushen.com, in `CONTACT_ADDRESS` of `pubstad/src/shared/config.ts`
(the app shows it under "Write to Yheu-Shen" in Settings, inside You) and in `contact` of `sites/config.json`
(both sites). `docs/SECURITY.md` names it for security reports.

## 3. The privacy note and the consent note

Both notes are drafts, and each one starts with the line "This page is a draft and may change."

1. Rewrite `docs/PRIVACY-DRAFT.md` in your own words. Keep what it says about relays and about tracking true to the app.
2. Rewrite `docs/pilot/CONSENT-DRAFT.md` in your own words. Every person of a pilot group reads and agrees to it before the pilot starts.
3. Remove the draft line from each note only when you are done with it.
4. The sites read both notes when they are built, so rebuild the sites after a change.
5. If you later add an AI model to the helper (section 12) or an update address (section 8), update the privacy note.

## 4. The words of the app

Every word of Pubstad is in `pubstad/src/words/en.ts`, in sections by screen.

1. Run `pnpm words:export`. It writes every word to `docs/words/WORDS.csv`, 1 line for each word.
2. Open `docs/words/WORDS.csv` in a spreadsheet and rewrite the words you want to change.
3. Save the file as CSV, then run `pnpm words:import`. It writes your words back into `pubstad/src/words/en.ts`.
4. Run `pnpm check:words`. It checks every word against the writing rules.
5. Run `pnpm e2e`. A few tests look for exact sentences. If 1 fails, search `pubstad/e2e` for the old sentence and change it there too.
6. Run `pnpm check:screens` to check that no line ends with 1 word alone and no text spills out of its box.
7. Commit.

## 5. GitHub

1. Create the GitHub account or organisation that will hold the code. Write down its name.
2. Create an empty repository there, for example `pubstad`. Keep it private until you are ready.
3. In `protocol0/package.json`, replace `OWNER/REPOSITORY` in the `repository` field with the real names.
4. Add the remote to this repository with `git remote add origin <address of the repository>`.
5. Push with `git push -u origin main`.
6. In the settings of the repository, turn on private reports of security problems, if GitHub offers that feature.
7. Make the repository public only after sections 1, 2 and 3 are done.

## 6. npm

The package settings are in `protocol0/package.json`. The package is ready to publish: it has no `"private": true`,
and its `main`, `types`, `exports` and `files` point at the built files in `protocol0/dist`.
Nothing is published until you log in to npm and publish it yourself.

The build: `pnpm --filter protocol0 build` turns `protocol0/src` into JavaScript and type files in `protocol0/dist`
(with `protocol0/tsconfig.build.json`), then checks that plain Node can import `dist/index.js` and make a key.
`dist` stays out of git. The workspace keeps reading `src` through the export condition `protocol0-source`, so no test needs a build.

1. Check whether the name is free with `npm view protocol0`. An error "404 Not Found" means that nobody holds it.
2. If `protocol0` is taken, use the second choice `@protocol0/core`. That needs an npm organisation named `protocol0`.
3. Create an npm account, and turn on two-factor sign-in for it.
4. Run `pnpm --filter protocol0 build` right before the publish, so the package holds the newest code.
5. Run `npm pack --dry-run` in `protocol0/` and read the list of files.
   It should hold only the files of `dist`, `README.md`, `LICENSE` and `package.json`: no test file and no file of `src`.
6. If you use `@protocol0/core`, change the `name` field to it, and add `"publishConfig": { "access": "public" }`.
7. Publish with `npm publish` or `pnpm publish` from `protocol0/`. Both read the same fields now.

## 7. The relay on the internet

The relay program is ready to run on Fly.io, and you have a Fly.io account.

1. Follow the exact steps in [the relay deploy guide](relay/DEPLOY.md).
2. Open the health address of the relay in a browser, and check that it answers.
3. Use the `https://` address of the relay, never a plain `http://` address on the internet.
4. In each group, propose a change of the constitution that adds the relay to its list of relays.
5. The change counts when more than half of the members have signed it.

A member can also run a relay on any computer that others can reach, with the 10 steps of `relay/README.md`.

## 8. The update address

"Check for updates" in Settings reads the latest release from 1 address. It runs only when the user clicks it.

1. Decide where releases live, for example the releases page of the GitHub repository of section 5.
2. Open `pubstad/src/shared/config.ts` and put the address between the quotes of `UPDATE_ADDRESS`.
   The comment above it, and the code of "Check for updates", say which format the address must answer in.
3. While the value is empty, the button stays hidden.
4. An update of the app never changes the version of protocol0 that a group runs. That still needs a decision of the group.
5. Run `pnpm test`, `pnpm e2e` and `pnpm check:quiet`, then commit.

## 9. Signing the Mac app

Today the Mac app is built unsigned, so macOS blocks it the first time a user opens it.
On recent versions of macOS, the user then allows it in System Settings, under Privacy and Security.
The settings for signing are ready in `pubstad/electron-builder.yml` and `pubstad/build/entitlements.mac.plist`.
They read every value from the environment of the build, so no secret goes into a file.
When no value is set, `pnpm build:mac` builds the app unsigned, as it does today.

Whose Apple account signs the app is not chosen yet. The name of that account is what macOS shows to every user.

### 9a. If you sign with your own Apple account as a person

1. Join the Apple Developer Program as an individual at developer.apple.com, and pay the yearly fee shown there.
2. macOS then shows your own legal name as the maker of Pubstad.
3. Go on with the common steps in 9d.

### 9b. If you sign with an Apple account of a company or organisation

1. The organisation needs a D-U-N-S number, which Apple uses to check that the organisation exists.
2. The organisation joins the Apple Developer Program, and pays the yearly fee shown there.
3. macOS then shows the name of the organisation as the maker of Pubstad.
4. The account holder of the organisation makes the certificate in 9d, or gives you the right to make it.
5. Go on with the common steps in 9d.

### 9c. If someone else signs the app for you

1. Agree in writing on who builds and signs each release, because their name is what users see.
2. That person runs the steps of 9d on their own Mac, with their own account.
3. You check each signed build with the commands at the end of 9d before you share it.

### 9d. The common steps

1. In the developer account, make a certificate of the type "Developer ID Application".
2. Export it from Keychain Access as a `.p12` file with a strong password. Keep the file outside this folder.
3. In App Store Connect, under Users and Access, make an API key for notarization.
   Download the `.p8` file and keep it outside this folder. Write down its Key ID and the Issuer ID.
4. In the terminal, set these values for that session only. Do not write them in a file of this project.

       export CSC_LINK=/path/outside/the/project/certificate.p12
       export CSC_KEY_PASSWORD='the password of the .p12 file'
       export APPLE_API_KEY=/path/outside/the/project/AuthKey.p8
       export APPLE_API_KEY_ID='the Key ID'
       export APPLE_API_ISSUER='the Issuer ID'

   Instead of the API key, an Apple ID also works with `APPLE_ID`, `APPLE_APP_SPECIFIC_PASSWORD` and `APPLE_TEAM_ID`.
5. Run `pnpm build:mac`. It prints whether it signs and notarizes, and it never prints a value.
6. Check the signature with `codesign --verify --deep --strict --verbose=2 pubstad/release/mac-universal/Pubstad.app`.
7. Check that Apple accepts it with `spctl --assess --type execute --verbose pubstad/release/mac-universal/Pubstad.app`.
   The answer should name "Notarized Developer ID".
8. Run `pnpm smoke:mac` to check that the signed app still starts.
9. To share the app with others, add a `dmg` or `zip` target next to `dir` under `mac` in `pubstad/electron-builder.yml`.

## 10. The Windows build

The workflow `.github/workflows/windows-build.yml` builds the Windows installer on a Windows computer of GitHub.
It has never run, and it starts only by hand.

1. Finish section 5, so that the code is on GitHub.
2. Open the repository on GitHub, then the tab Actions, then "Windows installer".
3. Click "Run workflow". It installs, runs every test, then builds the installer.
4. When it is done, download the file `pubstad-windows` from the page of that run.
5. Try the installer on a Windows computer before you share it.
6. The first run may need a fix, because it never ran before. Read the log of the step that failed.

## 11. Signing the Windows app

You chose no Windows signing for now. The workflow builds the installer unsigned when no signing secret is set.
It has 2 optional steps for later, and each one runs only when its secrets exist in the repository.
Secrets go in the repository on GitHub, under Settings, then Secrets and variables, then Actions.

### Option 1. Azure Artifact Signing

Azure Artifact Signing is a signing service of Microsoft. Microsoft called it Trusted Signing before, and electron-builder still uses that older name.
Microsoft checks the identity of the person or the company, and then signs each build for a monthly fee.
Microsoft limits who can use the service. The rules have covered the country of the person or company, and how many years a company has existed.
These rules change, so check the current rules on the page of Azure Artifact Signing before you plan on it.

1. Read the current rules on who can use Azure Artifact Signing, and check that you qualify.
2. Create an Azure account, then an Artifact Signing account in it.
3. Pass the identity check of Microsoft, then make a certificate profile.
4. Make an app registration for GitHub, and give it the signer role that the Azure page names for certificate profiles.
5. Add these 7 secrets to the repository: `AZURE_TENANT_ID`, `AZURE_CLIENT_ID`, `AZURE_CLIENT_SECRET`,
   `AZURE_SIGN_ENDPOINT`, `AZURE_SIGN_ACCOUNT` (the account name), `AZURE_SIGN_PROFILE` (the certificate profile name)
   and `AZURE_SIGN_PUBLISHER` (the publisher name exactly as the certificate shows it).
6. Run the workflow of section 10. The step "signed with Azure Artifact Signing" now runs, and the unsigned step is skipped.

### Option 2. A certificate from a commercial certificate authority

A certificate authority is a company that checks who you are and sells a code signing certificate for a yearly fee.
Since 2023, the rules of the industry ask that the private key sits on a hardware token or in a signing service in the cloud.
So many authorities no longer hand out a plain `.pfx` file. Ask the authority which ways of signing it supports.

1. Choose an authority, buy a code signing certificate, and pass its identity check.
2. If the authority gives you a `.pfx` file, turn it into base64 text and add it as the secret `WIN_CSC_LINK`.
   Add its password as the secret `WIN_CSC_KEY_PASSWORD`.
3. If the authority offers only a token or a cloud service, the workflow needs a custom signing step for that service.
   electron-builder supports a custom `sign` script under `win.signtoolOptions` for this case.
4. Run the workflow of section 10. The step "signed with a certificate file" now runs, and the unsigned step is skipped.

### Option 3. Unsigned at first (your choice for now)

1. Leave every signing secret empty. The workflow builds the installer unsigned.
2. Windows SmartScreen warns the user that the app comes from an unknown publisher.
3. The user clicks "More info", then "Run anyway". Write these 2 steps on the download page.
4. Move to option 1 or option 2 when more people use the app, because the warning stops some of them.

## 12. A real AI model for the helper

1. Today the helper runs a built-in brain with fixed rules in `pubstad/src/main/brain.ts`, and no AI model runs.
2. The same file holds 1 slot for a model, `MODEL_SLOT`, which stays empty and is never called.
3. When you decide, choose the model and the provider, and decide which pages the helper may send to it.
4. Write in the constitution of each group that the helper uses that model, by a decision of the group.
5. Fill the slot, and update the privacy note, because the pages then leave the computer.
6. `pnpm check:quiet` then needs the address of the model on its list, and still no test may call the model.

## Node itself

- This Mac has Node 26. pnpm sits inside the project in `.tools/`, because Node 26 ships no corepack.
- On another computer, install Node 20 or later, run `corepack enable` or install pnpm, then run `pnpm install`.
