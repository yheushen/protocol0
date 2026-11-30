# The licence: 2 options

**Chosen on 1 December 2026: option 1.** Apache 2.0 for all the code of the repository, and CC BY 4.0 for the text of the specification (`docs/PROTOCOL.md` and the specification page of protocol0.org). The texts are in `LICENSE`, `protocol0/LICENSE` and `docs/LICENSE-TEXT.md`.

This page set 2 options side by side, so that Yheu-Shen could choose 1 before the code goes public. It stays as the record of that choice.
The choice touches 3 parts: protocol0 (the library), Pubstad (the app) and the text of the specification (`docs/PROTOCOL.md`).

This page explains the licences in plain words and gives no legal advice. A lawyer can confirm the choice before the release.

## The 2 options side by side

| Question | Option 1. Apache 2.0 for both, CC BY 4.0 for the text | Option 2. AGPL 3.0 for Pubstad, Apache 2.0 for protocol0 |
|---|---|---|
| protocol0 | Apache 2.0 | Apache 2.0 |
| Pubstad | Apache 2.0 | AGPL 3.0 |
| The text of the specification | CC BY 4.0 | The option names no licence for it, and CC BY 4.0 fits here too. |
| Someone copies Pubstad and shares the copy | Allowed. They keep the licence and the notices with it. | Allowed. They keep the licence and the notices, and they share the source code with each copy. |
| Someone changes Pubstad and shares the changed app | Allowed. They mark what they changed, and they may keep their changes closed. | Allowed. They mark what they changed, and they share all of their changes under AGPL 3.0. |
| Someone sells Pubstad or a changed copy | Allowed, and they may keep their changes closed. | Allowed, and the buyers get the full source code under AGPL 3.0. |
| Someone runs a changed Pubstad as a service for others | Allowed, and they may keep their changes closed. | Allowed. The users of the service can ask for the source code of the changed version. |
| Someone builds a closed app on protocol0 | Allowed. | Allowed, because protocol0 stays Apache 2.0 in both options. |
| Patent promise | Apache 2.0 gives every user a licence to the patents of each contributor on their contribution. | protocol0 gets the same promise. AGPL 3.0 has its own patent promise for Pubstad. |
| Who can take Pubstad into a closed product | Anyone. | Nobody without the consent of every copyright holder, who can offer a separate licence. |

## Option 1 in plain words

Apache 2.0 is a permissive licence, so anyone may use, copy, change, sell or run the code, also inside closed products.
They have to keep the licence text and the notices, and mark the files they changed.
Apache 2.0 also gives a patent licence from each contributor, and it ends for anyone who sues over patents in the code.

CC BY 4.0 is a licence made for text such as the specification. Anyone may copy, translate and change that text.
They have to name the source and say whether they changed it.

With option 1, other people can build on all of it with the fewest conditions.
A company could also make a closed version of Pubstad and share none of its changes.

## Option 2 in plain words

AGPL 3.0 is a copyleft licence, and anyone may use, copy, change and sell Pubstad.
Whoever shares a changed Pubstad has to share the source code of the changes under AGPL 3.0 too.
AGPL 3.0 goes further than the GPL, because a person who runs a changed Pubstad as a service has to offer its source code to the users of that service.

protocol0 stays under Apache 2.0, so other apps, also closed ones, can run the same rules.
This keeps the rules open to every app, while the app Pubstad and its changed versions stay open.

With option 2, nobody can turn Pubstad into a closed product without sharing the changes.
Some companies avoid AGPL code, so fewer of them may contribute to Pubstad.

## What both options share

- protocol0 is Apache 2.0 in both, so any app can run the rules.
- Both options allow selling, and neither one asks for a fee.
- Neither option changes how a group decides, because the licence covers only the code and the text.

## A suggestion, clearly marked

This part is a suggestion only, and the choice stays open. If the main goal is that the most apps run protocol0, option 1 asks the least of them.
If the main goal is that every changed Pubstad stays open, option 2 protects that.
Yheu-Shen makes the choice, and the release checklist has the steps for each option.

## What to do after choosing

The steps are in [the release checklist](RELEASE-CHECKLIST.md), under the licence.
