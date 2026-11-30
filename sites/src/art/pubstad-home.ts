// The pictures of the pubstad.com home page as markup: the film frames, the small drawings inside the cards
// and the drawing of protocol0 and its apps. They hold the made-up words of the mockup (names, numbers).

// ---------------------------------------------------------------------------------------------
// Made from the boards (FinalPubstad.html and FinalPubstadPhone.html). Do not edit by hand.
// Lifted the same way: the first scene (FlagHome), the second scene (FilmTowns), the You scene (FlagYou) and the
// 2 parts of the new last scene (FilmLeaveA, FilmLeaveB), with classes r1, r2 ... The sidebars list the 6 example groups.
// A class such as f12 or a12 is a style of the board moved out of its style attribute into home.css.
// Each town block carries data-town, so the build gives it the width of the app (sites/src/lib/towns.ts).
// ---------------------------------------------------------------------------------------------

/** The frames of the hero film: the 7 screens, the highlight and the camera. */
export const FILM_SCREEN = `\
<div class="f1 film-stage" aria-hidden="true">\
<div class="f2 film-cam an">\
<div class="f3 film-frame an" data-scene="home">\
<div class="r1">\
<aside class="r2">\
<div class="r3">\
<div class="r4">\
<svg class="r5" data-logo width="20" height="20" viewBox="0 0 30 30" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="11" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="22" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="0" y="11" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="11" y="11" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="22.5" y="11.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="0.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="11.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="22.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
</svg>\
<span class="r6">\
Pubstad</span>\
</div>\
<div class="r7">\
<svg class="r8" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M12 5v14M5 12h14">\
</path>\
</svg>\
</div>\
</div>\
<div class="r9">\
<svg class="r8" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<circle cx="11" cy="11" r="7">\
</circle>\
<path d="M20 20l-4-4">\
</path>\
</svg>\
<span class="bal">\
Search or jump to</span>\
<span class="r10 bal">\
Cmd K</span>\
</div>\
<div class="r11">\
<span class="bal">\
Your groups</span>\
<span class="r12 bal">\
All groups</span>\
</div>\
<div class="r13">\
<div class="r14" data-logo>\
<div class="r15">\
</div>\
<div class="r16">\
</div>\
<div class="r17">\
</div>\
<div class="r18">\
</div>\
<div class="r19">\
</div>\
<div class="r20">\
</div>\
<div class="r21">\
</div>\
<div class="r22">\
</div>\
<div class="r23">\
</div>\
</div>\
<span class="r24 bal">\
Flood Relief Network</span>\
<span class="r25">\
4</span>\
</div>\
<div class="r13">\
<div class="r26" data-logo>\
<div class="r27">\
</div>\
<div class="r28">\
</div>\
<div class="r29">\
</div>\
<div class="r30">\
</div>\
<div class="r31">\
</div>\
<div class="r32">\
</div>\
<div class="r33">\
</div>\
<div class="r34">\
</div>\
<div class="r35">\
</div>\
</div>\
<span class="r24 bal">\
Bay Fishers Co-op</span>\
<span class="r25">\
1</span>\
</div>\
<div class="r13">\
<div class="r36" data-logo>\
<div class="r37">\
</div>\
<div class="r38">\
</div>\
<div class="r39">\
</div>\
<div class="r40">\
</div>\
<div class="r41">\
</div>\
<div class="r42">\
</div>\
<div class="r43">\
</div>\
<div class="r44">\
</div>\
</div>\
<span class="r24 bal">\
Greenfield Land Trust</span>\
<span class="r25">\
1</span>\
</div>\
<div class="r13">\
<div class="r45" data-logo>\
<div class="r46">\
</div>\
<div class="r47">\
</div>\
<div class="r48">\
</div>\
<div class="r49">\
</div>\
<div class="r50">\
</div>\
<div class="r51">\
</div>\
<div class="r52">\
</div>\
<div class="r53">\
</div>\
<div class="r54">\
</div>\
<div class="r55">\
</div>\
<div class="r56">\
</div>\
<div class="r57">\
</div>\
<div class="r58">\
</div>\
</div>\
<span class="r24 bal">\
Riders Forum</span>\
<span class="r25">\
1</span>\
</div>\
<div class="r13">\
<div class="r59" data-logo>\
<div class="r60">\
</div>\
<div class="r61">\
</div>\
<div class="r62">\
</div>\
<div class="r63">\
</div>\
<div class="r64">\
</div>\
<div class="r65">\
</div>\
<div class="r66">\
</div>\
<div class="r67">\
</div>\
<div class="r68">\
</div>\
<div class="r69">\
</div>\
<div class="r70">\
</div>\
<div class="r71">\
</div>\
<div class="r72">\
</div>\
<div class="r73">\
</div>\
</div>\
<span class="r24 bal">\
Renters Forum</span>\
<span class="r25">\
2</span>\
</div>\
<div class="r13">\
<div class="r74" data-logo>\
<div class="r75">\
</div>\
<div class="r76">\
</div>\
<div class="r77">\
</div>\
<div class="r78">\
</div>\
<div class="r79">\
</div>\
<div class="r80">\
</div>\
<div class="r81">\
</div>\
</div>\
<span class="r24 bal">\
Scam List Central</span>\
<span class="r25">\
2</span>\
</div>\
<div class="r82">\
<div class="r83">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<rect x="3" y="3" width="8" height="8" rx="1.5">\
</rect>\
<rect x="13" y="13" width="8" height="8" rx="1.5">\
</rect>\
<path d="M17 3v8M13 7h8">\
</path>\
</svg>\
<span>\
Apps</span>\
</div>\
<div class="r84">\
<div class="r85" data-logo>\
YS</div>\
<div class="r86">\
<div class="r87">\
Yheu-Shen</div>\
<div class="r88 bal">\
Key <span class="r89">\
d12923</span>\
 on this Mac</div>\
</div>\
</div>\
</div>\
</aside>\
<main class="r90">\
<div class="r91">\
<div>\
<div class="r92 bal">\
Your groups</div>\
<div class="r93 bal">\
This Mac holds 6 groups and every app that runs protocol0 can open them.</div>\
</div>\
<div class="r94">\
<div class="r95 bal">\
<svg class="r8" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1">\
</path>\
<path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1">\
</path>\
</svg>\
Join with a code</div>\
<div class="r96 bal">\
<svg class="r8" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M12 5v14M5 12h14">\
</path>\
</svg>\
Start a group</div>\
</div>\
</div>\
<div class="r97">\
<div class="r98">\
<div class="r99">\
<div class="r100" data-logo>\
<div class="r101">\
</div>\
<div class="r102">\
</div>\
<div class="r103">\
</div>\
<div class="r104">\
</div>\
<div class="r105">\
</div>\
<div class="r106">\
</div>\
<div class="r107">\
</div>\
<div class="r108">\
</div>\
<div class="r109">\
</div>\
</div>\
<div class="r110">\
<div class="r4">\
<span class="r111 bal">\
Flood Relief Network</span>\
<span class="r112 bal">\
Decide kit</span>\
</div>\
<div class="r113 bal">\
A network of 6 town groups with 214 volunteers</div>\
<div class="r114 bal">\
Network decision 9 has 3 of 6 towns and your town is missing.</div>\
</div>\
<div class="r115">\
<div class="r116">\
<div class="r117">\
<div class="r118" data-signatures data-town="Hill End">\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
</div>\
</div>\
<div class="r117">\
<div class="r118" data-signatures data-town="Mill Lane">\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
</div>\
</div>\
<div class="r117">\
<div class="r118" data-signatures data-town="Northgate">\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
</div>\
</div>\
<div class="r121">\
<div class="r118" data-signatures data-town="Riverside">\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r122">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
</div>\
</div>\
<div class="r121">\
<div class="r118" data-signatures data-town="Old Quay">\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
</div>\
</div>\
<div class="r121">\
<div class="r118" data-signatures data-town="Elm Bridge">\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
<div class="r119">\
</div>\
<div class="r120">\
</div>\
</div>\
</div>\
</div>\
</div>\
<div class="r95">\
Open</div>\
</div>\
<div class="r99">\
<div class="r123" data-logo>\
<div class="r124">\
</div>\
<div class="r125">\
</div>\
<div class="r126">\
</div>\
<div class="r127">\
</div>\
<div class="r128">\
</div>\
<div class="r129">\
</div>\
<div class="r130">\
</div>\
<div class="r131">\
</div>\
<div class="r132">\
</div>\
</div>\
<div class="r110">\
<div class="r4">\
<span class="r111 bal">\
Bay Fishers Co-op</span>\
<span class="r133 bal">\
Talk kit</span>\
</div>\
<div class="r113 bal">\
A co-op of 60 fishing families who share 1 bay</div>\
<div class="r114 bal">\
Decision 14 has 37 of the 40 signatures it needs, and yours is missing.</div>\
</div>\
<div class="r115">\
<div class="r134">\
<div class="r135" data-signatures>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r137">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
</div>\
</div>\
</div>\
<div class="r95">\
Open</div>\
</div>\
<div class="r99">\
<div class="r139" data-logo>\
<div class="r140">\
</div>\
<div class="r141">\
</div>\
<div class="r142">\
</div>\
<div class="r143">\
</div>\
<div class="r144">\
</div>\
<div class="r145">\
</div>\
<div class="r146">\
</div>\
<div class="r147">\
</div>\
</div>\
<div class="r110">\
<div class="r4">\
<span class="r111 bal">\
Greenfield Land Trust</span>\
<span class="r148 bal">\
Keep kit</span>\
</div>\
<div class="r113 bal">\
A trust of 150 households who own land together</div>\
<div class="r114 bal">\
Decision 6 has 98 of the 113 signatures it needs, and yours is missing.</div>\
</div>\
<div class="r115">\
<div class="r134">\
<div class="r135" data-signatures>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r136">\
</div>\
<div class="r137">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
<div class="r138">\
</div>\
</div>\
</div>\
</div>\
<div class="r95">\
Open</div>\
</div>\
<div class="r99">\
<div class="r149" data-logo>\
<div class="r150">\
</div>\
<div class="r151">\
</div>\
<div class="r152">\
</div>\
<div class="r153">\
</div>\
<div class="r154">\
</div>\
<div class="r155">\
</div>\
<div class="r156">\
</div>\
<div class="r157">\
</div>\
<div class="r158">\
</div>\
<div class="r159">\
</div>\
<div class="r160">\
</div>\
<div class="r161">\
</div>\
<div class="r162">\
</div>\
</div>\
<div class="r110">\
<div class="r4">\
<span class="r111 bal">\
Riders Forum</span>\
<span class="r133 bal">\
Talk kit</span>\
</div>\
<div class="r113 bal">\
An online group of 300 delivery riders in 1 city, with 12 moderators</div>\
<div class="r114 bal">\
The moderators decide on a pause, and 6 of 12 have signed.</div>\
<div class="r114 bal">\
You are a moderator, and your signature is missing.</div>\
</div>\
<div class="r115">\
<div class="r135" data-signatures>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r164">\
</div>\
<div class="r165">\
</div>\
<div class="r165">\
</div>\
<div class="r165">\
</div>\
<div class="r165">\
</div>\
<div class="r165">\
</div>\
</div>\
</div>\
<div class="r95">\
Open</div>\
</div>\
<div class="r99">\
<div class="r166" data-logo>\
<div class="r167">\
</div>\
<div class="r168">\
</div>\
<div class="r169">\
</div>\
<div class="r170">\
</div>\
<div class="r171">\
</div>\
<div class="r172">\
</div>\
<div class="r173">\
</div>\
<div class="r174">\
</div>\
<div class="r175">\
</div>\
<div class="r176">\
</div>\
<div class="r177">\
</div>\
<div class="r178">\
</div>\
<div class="r179">\
</div>\
<div class="r180">\
</div>\
</div>\
<div class="r110">\
<div class="r4">\
<span class="r111 bal">\
Renters Forum</span>\
<span class="r133 bal">\
Talk kit</span>\
</div>\
<div class="r113 bal">\
An online group of 12 renters in 1 city</div>\
<div class="r114 bal">\
Mia asks to join, and 5 of 12 members have signed.</div>\
<div class="r114 bal">\
A join request and a post wait for your signature.</div>\
</div>\
<div class="r115">\
<div class="r135" data-signatures>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r164">\
</div>\
<div class="r165">\
</div>\
<div class="r165">\
</div>\
<div class="r165">\
</div>\
<div class="r165">\
</div>\
<div class="r165">\
</div>\
<div class="r165">\
</div>\
</div>\
</div>\
<div class="r95">\
Open</div>\
</div>\
<div class="r99">\
<div class="r181" data-logo>\
<div class="r182">\
</div>\
<div class="r183">\
</div>\
<div class="r184">\
</div>\
<div class="r185">\
</div>\
<div class="r186">\
</div>\
<div class="r187">\
</div>\
<div class="r188">\
</div>\
</div>\
<div class="r110">\
<div class="r4">\
<span class="r111 bal">\
Scam List Central</span>\
<span class="r148 bal">\
Keep kit</span>\
</div>\
<div class="r113 bal">\
A group of 5 members inside a network of 5 groups</div>\
<div class="r114 bal">\
Network decision 4. Put parcel-refund.example on the shared list of scam sites.</div>\
<div class="r114 bal">\
2 of 5 groups have signed, and yours is missing.</div>\
</div>\
<div class="r115">\
<div class="r135" data-signatures>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r164">\
</div>\
<div class="r165">\
</div>\
<div class="r165">\
</div>\
</div>\
</div>\
<div class="r95">\
Open</div>\
</div>\
</div>\
<div class="r189">\
<div class="r190">\
<div class="r191 bal">\
Waiting for you</div>\
<div class="r192">\
<div class="r193" data-logo>\
<div class="r194">\
</div>\
<div class="r195">\
</div>\
<div class="r196">\
</div>\
<div class="r197">\
</div>\
<div class="r198">\
</div>\
<div class="r199">\
</div>\
<div class="r200">\
</div>\
<div class="r201">\
</div>\
<div class="r202">\
</div>\
</div>\
<div class="r203 bal">\
Sign network decision 9 and 3 more</div>\
</div>\
<div class="r192">\
<div class="r204" data-logo>\
<div class="r205">\
</div>\
<div class="r206">\
</div>\
<div class="r207">\
</div>\
<div class="r208">\
</div>\
<div class="r209">\
</div>\
<div class="r210">\
</div>\
<div class="r211">\
</div>\
<div class="r212">\
</div>\
<div class="r213">\
</div>\
</div>\
<div class="r203 bal">\
Sign the bay closure or object</div>\
</div>\
<div class="r192">\
<div class="r214" data-logo>\
<div class="r215">\
</div>\
<div class="r216">\
</div>\
<div class="r217">\
</div>\
<div class="r218">\
</div>\
<div class="r219">\
</div>\
<div class="r220">\
</div>\
<div class="r221">\
</div>\
<div class="r222">\
</div>\
</div>\
<div class="r203 bal">\
Sign the sale of the north field or object</div>\
</div>\
<div class="r192">\
<div class="r223" data-logo>\
<div class="r224">\
</div>\
<div class="r225">\
</div>\
<div class="r226">\
</div>\
<div class="r227">\
</div>\
<div class="r228">\
</div>\
<div class="r229">\
</div>\
<div class="r230">\
</div>\
<div class="r231">\
</div>\
<div class="r232">\
</div>\
<div class="r233">\
</div>\
<div class="r234">\
</div>\
<div class="r235">\
</div>\
<div class="r236">\
</div>\
</div>\
<div class="r203 bal">\
Sign the pause for Finn</div>\
</div>\
<div class="r192">\
<div class="r237" data-logo>\
<div class="r238">\
</div>\
<div class="r239">\
</div>\
<div class="r240">\
</div>\
<div class="r241">\
</div>\
<div class="r242">\
</div>\
<div class="r243">\
</div>\
<div class="r244">\
</div>\
<div class="r245">\
</div>\
<div class="r246">\
</div>\
<div class="r247">\
</div>\
<div class="r248">\
</div>\
<div class="r249">\
</div>\
<div class="r250">\
</div>\
<div class="r251">\
</div>\
</div>\
<div class="r203 bal">\
Let Mia in and hide 1 post</div>\
</div>\
<div class="r192">\
<div class="r252" data-logo>\
<div class="r253">\
</div>\
<div class="r254">\
</div>\
<div class="r255">\
</div>\
<div class="r256">\
</div>\
<div class="r257">\
</div>\
<div class="r258">\
</div>\
<div class="r259">\
</div>\
</div>\
<div class="r203 bal">\
Sign network decision 4</div>\
</div>\
</div>\
</div>\
</div>\
</main>\
</div>\
</div>\
<div class="f52 film-frame an" data-scene="towns">\
<div class="r260">\
<aside class="r261">\
<div class="r3">\
<div class="r4">\
<svg class="r5" data-logo width="20" height="20" viewBox="0 0 30 30" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="11" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="22" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="0" y="11" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="11" y="11" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="22.5" y="11.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="0.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="11.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="22.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
</svg>\
<span class="r6">\
Pubstad</span>\
</div>\
<div class="r7">\
<svg class="r8" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M12 5v14M5 12h14">\
</path>\
</svg>\
</div>\
</div>\
<div class="r9">\
<svg class="r8" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<circle cx="11" cy="11" r="7">\
</circle>\
<path d="M20 20l-4-4">\
</path>\
</svg>\
<span class="bal">\
Search or jump to</span>\
<span class="r10 bal">\
Cmd K</span>\
</div>\
<div class="r11">\
<span class="bal">\
Your groups</span>\
</div>\
<div class="r262">\
<div class="r14" data-logo>\
<div class="r15">\
</div>\
<div class="r16">\
</div>\
<div class="r17">\
</div>\
<div class="r18">\
</div>\
<div class="r19">\
</div>\
<div class="r20">\
</div>\
<div class="r21">\
</div>\
<div class="r22">\
</div>\
<div class="r23">\
</div>\
</div>\
<span class="r24 bal">\
Flood Relief Network</span>\
<span class="r25">\
4</span>\
</div>\
<div class="r263">\
<div class="r264">\
<svg class="r8" data-logo width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<rect x="3" y="3" width="7" height="7" rx="1.5">\
</rect>\
<rect x="14" y="3" width="7" height="7" rx="1.5">\
</rect>\
<rect x="3" y="14" width="7" height="7" rx="1.5">\
</rect>\
<rect x="14" y="14" width="7" height="7" rx="1.5">\
</rect>\
</svg>\
<span>\
Overview</span>\
</div>\
<div class="r265">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16803c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z">\
</path>\
</svg>\
<span>\
Talk</span>\
</div>\
<div class="r265">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1b32d1" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<rect x="3" y="3" width="18" height="18" rx="2">\
</rect>\
<path d="M8 12l3 3 5-6">\
</path>\
</svg>\
<span>\
Decide</span>\
<span class="r266">\
4</span>\
</div>\
<div class="r265">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a16207" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z">\
</path>\
<path d="M14 3v6h6">\
</path>\
<path d="M8 13h8M8 17h6">\
</path>\
</svg>\
<span>\
Keep</span>\
</div>\
<div class="r265">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M12 3l9 5-9 5-9-5z">\
</path>\
<path d="M3 13l9 5 9-5">\
</path>\
</svg>\
<span>\
Teams</span>\
</div>\
<div class="r265">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<circle cx="9" cy="8" r="3.5">\
</circle>\
<path d="M2.5 20a6.5 6.5 0 0 1 13 0">\
</path>\
<path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5">\
</path>\
</svg>\
<span>\
Members</span>\
</div>\
<div class="r265">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<circle cx="12" cy="12" r="9">\
</circle>\
<path d="M12 7v5l3 2">\
</path>\
</svg>\
<span>\
Record</span>\
</div>\
<div class="r265">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6d28d9" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<rect x="4" y="8" width="16" height="12" rx="3">\
</rect>\
<path d="M12 8V4">\
</path>\
<circle cx="9" cy="14" r="1">\
</circle>\
<circle cx="15" cy="14" r="1">\
</circle>\
</svg>\
<span>\
Helper</span>\
</div>\
</div>\
<div class="r13">\
<div class="r26" data-logo>\
<div class="r27">\
</div>\
<div class="r28">\
</div>\
<div class="r29">\
</div>\
<div class="r30">\
</div>\
<div class="r31">\
</div>\
<div class="r32">\
</div>\
<div class="r33">\
</div>\
<div class="r34">\
</div>\
<div class="r35">\
</div>\
</div>\
<span class="r24 bal">\
Bay Fishers Co-op</span>\
<span class="r25">\
1</span>\
</div>\
<div class="r13">\
<div class="r36" data-logo>\
<div class="r37">\
</div>\
<div class="r38">\
</div>\
<div class="r39">\
</div>\
<div class="r40">\
</div>\
<div class="r41">\
</div>\
<div class="r42">\
</div>\
<div class="r43">\
</div>\
<div class="r44">\
</div>\
</div>\
<span class="r24 bal">\
Greenfield Land Trust</span>\
<span class="r25">\
1</span>\
</div>\
<div class="r13">\
<div class="r45" data-logo>\
<div class="r46">\
</div>\
<div class="r47">\
</div>\
<div class="r48">\
</div>\
<div class="r49">\
</div>\
<div class="r50">\
</div>\
<div class="r51">\
</div>\
<div class="r52">\
</div>\
<div class="r53">\
</div>\
<div class="r54">\
</div>\
<div class="r55">\
</div>\
<div class="r56">\
</div>\
<div class="r57">\
</div>\
<div class="r58">\
</div>\
</div>\
<span class="r24 bal">\
Riders Forum</span>\
<span class="r25">\
1</span>\
</div>\
<div class="r13">\
<div class="r59" data-logo>\
<div class="r60">\
</div>\
<div class="r61">\
</div>\
<div class="r62">\
</div>\
<div class="r63">\
</div>\
<div class="r64">\
</div>\
<div class="r65">\
</div>\
<div class="r66">\
</div>\
<div class="r67">\
</div>\
<div class="r68">\
</div>\
<div class="r69">\
</div>\
<div class="r70">\
</div>\
<div class="r71">\
</div>\
<div class="r72">\
</div>\
<div class="r73">\
</div>\
</div>\
<span class="r24 bal">\
Renters Forum</span>\
<span class="r25">\
2</span>\
</div>\
<div class="r13">\
<div class="r74" data-logo>\
<div class="r75">\
</div>\
<div class="r76">\
</div>\
<div class="r77">\
</div>\
<div class="r78">\
</div>\
<div class="r79">\
</div>\
<div class="r80">\
</div>\
<div class="r81">\
</div>\
</div>\
<span class="r24 bal">\
Scam List Central</span>\
<span class="r25">\
2</span>\
</div>\
<div class="r82">\
<div class="r83">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<rect x="3" y="3" width="8" height="8" rx="1.5">\
</rect>\
<rect x="13" y="13" width="8" height="8" rx="1.5">\
</rect>\
<path d="M17 3v8M13 7h8">\
</path>\
</svg>\
<span>\
Apps</span>\
</div>\
<div class="r84">\
<div class="r85" data-logo>\
YS</div>\
<div class="r86">\
<div class="r87">\
Yheu-Shen</div>\
<div class="r88 bal">\
Key <span class="r89">\
d12923</span>\
 on this Mac</div>\
</div>\
</div>\
</div>\
</aside>\
<main class="r267">\
<div class="r268">\
<div class="r269" data-logo>\
<div class="r270">\
</div>\
<div class="r271">\
</div>\
<div class="r272">\
</div>\
<div class="r273">\
</div>\
<div class="r274">\
</div>\
<div class="r275">\
</div>\
<div class="r276">\
</div>\
<div class="r277">\
</div>\
<div class="r278">\
</div>\
</div>\
<div class="r86">\
<div class="r4">\
<span class="r279 bal">\
Flood Relief Network</span>\
<span class="r112 bal">\
Decide kit</span>\
</div>\
<div class="r113 bal">\
A network of 6 towns that runs protocol0 0.1 with the code 5b8e21.</div>\
</div>\
<div class="r280">\
<div class="r95 bal">\
<svg class="r8" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M12 5v14M5 12h14">\
</path>\
</svg>\
Propose a change</div>\
</div>\
</div>\
<div class="r281">\
<div class="r282">\
<div class="r283">\
<div class="r284">\
Volunteers</div>\
<div class="r285">\
214</div>\
<div class="r286 bal">\
4 of 6 towns decide for the network.</div>\
</div>\
<div class="r283">\
<div class="r284 bal">\
Open decisions</div>\
<div class="r285">\
4</div>\
<div class="r286 bal">\
The next open decision ends on 4 December.</div>\
</div>\
<div class="r283">\
<div class="r284 bal">\
Entries in the record</div>\
<div class="r285">\
1,262</div>\
<div class="r286 bal">\
The last entry was written today at 07:15.</div>\
</div>\
</div>\
<div class="r287">\
<div class="r283">\
<div class="r284 bal">\
Waiting for your signature</div>\
<div class="r288">\
4</div>\
<div class="r289 bal">\
Decisions 9, 10, 11 and 1 more</div>\
</div>\
</div>\
</div>\
<div class="r281">\
<div class="r98">\
<div class="r290 bal">\
Open decisions</div>\
<div class="r291">\
<div class="r292">\
<span class="r293">\
9</span>\
<div class="r98">\
<div class="r294 bal">\
Send the next $40,000 from the relief fund to Hill End where the river broke its bank</div>\
<div class="r286 bal">\
The network needs 4 towns</div>\
</div>\
<div class="r295">\
<div class="r296">\
</div>\
<div class="r297">\
</div>\
</div>\
<span class="r298 bal">\
3 of 6</span>\
</div>\
<div class="r299">\
<span class="r293">\
10</span>\
<div class="r98">\
<div class="r294 bal">\
Keep 400 sandbags in every town from October to March</div>\
<div class="r286 bal">\
The network needs 4 towns</div>\
</div>\
<div class="r295">\
<div class="r300">\
</div>\
<div class="r297">\
</div>\
</div>\
<span class="r298 bal">\
1 of 6</span>\
</div>\
<div class="r299">\
<span class="r293">\
11</span>\
<div class="r98">\
<div class="r294 bal">\
Change Article 3 so that spending more than $2,000 needs a network decision</div>\
<div class="r286 bal">\
The network needs 4 towns</div>\
</div>\
<div class="r295">\
<div class="r297">\
</div>\
</div>\
<span class="r298 bal">\
0 of 6</span>\
</div>\
<div class="r299">\
<span class="r293">\
8</span>\
<div class="r98">\
<div class="r294 bal">\
Boat rota for the week of 30 November</div>\
<div class="r286 bal">\
The Boat crews team, needs 7</div>\
</div>\
<div class="r295">\
<div class="r301">\
</div>\
<div class="r302">\
</div>\
</div>\
<span class="r298 bal">\
5 of 12</span>\
</div>\
</div>\
<div class="r304 bal">\
The thin mark on each bar shows the number of signatures it needs.</div>\
</div>\
<div class="r287">\
<div class="r305">\
<div class="r306">\
<span class="r294 bal">\
The 6 towns of the network</span>\
<span class="r307 bal">\
214 volunteers</span>\
</div>\
<div class="r308">\
<div class="r309">\
<div class="r310">\
<span class="r294 bal">\
Hill End</span>\
<span class="r307">\
41</span>\
</div>\
<div class="r311" data-signatures data-town="Hill End">\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
</div>\
</div>\
<div class="r309">\
<div class="r310">\
<span class="r294 bal">\
Mill Lane</span>\
<span class="r307">\
30</span>\
</div>\
<div class="r311" data-signatures data-town="Mill Lane">\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
</div>\
</div>\
<div class="r309">\
<div class="r310">\
<span class="r294">\
Northgate</span>\
<span class="r307">\
33</span>\
</div>\
<div class="r311" data-signatures data-town="Northgate">\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
</div>\
</div>\
<div class="r314">\
<div class="r310">\
<span class="r315">\
Riverside</span>\
<span class="r307">\
46</span>\
</div>\
<div class="r311" data-signatures data-town="Riverside">\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r316">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
</div>\
</div>\
<div class="r314">\
<div class="r310">\
<span class="r294 bal">\
Old Quay</span>\
<span class="r307">\
28</span>\
</div>\
<div class="r311" data-signatures data-town="Old Quay">\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
</div>\
</div>\
<div class="r314">\
<div class="r310">\
<span class="r294 bal">\
Elm Bridge</span>\
<span class="r307">\
36</span>\
</div>\
<div class="r311" data-signatures data-town="Elm Bridge">\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
<div class="r312">\
</div>\
<div class="r313">\
</div>\
</div>\
</div>\
</div>\
<div class="r317 bal">\
The charter, the relief fund and the list of towns stay with all 6 towns.</div>\
</div>\
</div>\
</div>\
</main>\
</div>\
</div>\
<div class="f89 film-frame an" data-scene="talk">\
<div class="f4">\
<div class="f5">\
<div class="f6">\
<div class="f7 bal">Pubstad</div>\
<svg class="f8" width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" focusable="false">\
<rect x="0.5" y="0.5" width="27" height="27" rx="7.5" fill="#ffffff" stroke="#dcdfe6" stroke-width="1"/>\
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" x="7.5" y="7.5">\
<path d="M12 5v14M5 12h14">\
</path>\
</svg>\
</svg>\
</div>\
<div class="f9">\
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<circle cx="11" cy="11" r="7">\
</circle>\
<path d="M20 20l-4-4">\
</path>\
</svg>\
<span>Search or jump to</span>\
<span class="f11">Cmd K</span>\
</div>\
<div class="f12 bal">\
<span>Your groups</span>\
</div>\
<div class="r13">\
<div class="r14" data-logo>\
<div class="r15">\
</div>\
<div class="r16">\
</div>\
<div class="r17">\
</div>\
<div class="r18">\
</div>\
<div class="r19">\
</div>\
<div class="r20">\
</div>\
<div class="r21">\
</div>\
<div class="r22">\
</div>\
<div class="r23">\
</div>\
</div>\
<span class="r24 bal">\
Flood Relief Network</span>\
<span class="r25">\
4</span>\
</div>\
<div class="r13">\
<div class="r26" data-logo>\
<div class="r27">\
</div>\
<div class="r28">\
</div>\
<div class="r29">\
</div>\
<div class="r30">\
</div>\
<div class="r31">\
</div>\
<div class="r32">\
</div>\
<div class="r33">\
</div>\
<div class="r34">\
</div>\
<div class="r35">\
</div>\
</div>\
<span class="r24 bal">\
Bay Fishers Co-op</span>\
<span class="r25">\
1</span>\
</div>\
<div class="r13">\
<div class="r36" data-logo>\
<div class="r37">\
</div>\
<div class="r38">\
</div>\
<div class="r39">\
</div>\
<div class="r40">\
</div>\
<div class="r41">\
</div>\
<div class="r42">\
</div>\
<div class="r43">\
</div>\
<div class="r44">\
</div>\
</div>\
<span class="r24 bal">\
Greenfield Land Trust</span>\
<span class="r25">\
1</span>\
</div>\
<div class="f53 bal">\
<svg class="f15" data-logo width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="24" height="24" rx="6" fill="#fdeee5"/>\
<rect x="3" y="3" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="6.59" y="3" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="10.19" y="3" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="13.8" y="3" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="17.39" y="3" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="10.19" y="6.59" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="3" y="10.19" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="6.59" y="10.19" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="10.19" y="10.19" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="13.8" y="10.19" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="17.39" y="10.19" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="10.19" y="13.8" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="10.19" y="17.39" width="3.59" height="3.59" fill="#c2410c"/>\
</svg>\
<span class="f16">Riders Forum</span>\
<span class="f17 bal">1</span>\
</div>\
<div class="f54">\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="3" y="3" width="7" height="7" rx="1.5">\
</rect>\
<rect x="14" y="3" width="7" height="7" rx="1.5">\
</rect>\
<rect x="3" y="14" width="7" height="7" rx="1.5">\
</rect>\
<rect x="14" y="14" width="7" height="7" rx="1.5">\
</rect>\
</svg>\
<span>Overview</span>\
</div>\
<div class="f55 bal">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16803c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z">\
</path>\
</svg>\
<span>Talk</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1b32d1" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="3" y="3" width="18" height="18" rx="2">\
</rect>\
<path d="M8 12l3 3 5-6">\
</path>\
</svg>\
<span>Decide</span>\
<span class="f57 bal">1</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a16207" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z">\
</path>\
<path d="M14 3v6h6">\
</path>\
<path d="M8 13h8M8 17h6">\
</path>\
</svg>\
<span>Keep</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M12 3l9 5-9 5-9-5z">\
</path>\
<path d="M3 13l9 5 9-5">\
</path>\
</svg>\
<span>Teams</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<circle cx="9" cy="8" r="3.5">\
</circle>\
<path d="M2.5 20a6.5 6.5 0 0 1 13 0">\
</path>\
<path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5">\
</path>\
</svg>\
<span>Members</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<circle cx="12" cy="12" r="9">\
</circle>\
<path d="M12 7v5l3 2">\
</path>\
</svg>\
<span>Record</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6d28d9" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="4" y="8" width="16" height="12" rx="3">\
</rect>\
<path d="M12 8V4">\
</path>\
<circle cx="9" cy="14" r="1">\
</circle>\
<circle cx="15" cy="14" r="1">\
</circle>\
</svg>\
<span>Helper</span>\
</div>\
</div>\
<div class="f14">\
<svg class="f15" data-logo width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="24" height="24" rx="6" fill="#fbe8f1"/>\
<rect x="6.59" y="3" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="10.19" y="3" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="13.8" y="3" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="3" y="6.59" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="17.39" y="6.59" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="6.59" y="10.19" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="10.19" y="10.19" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="13.8" y="10.19" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="6.59" y="13.8" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="10.19" y="13.8" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="13.8" y="13.8" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="3" y="17.39" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="10.19" y="17.39" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="17.39" y="17.39" width="3.59" height="3.59" fill="#be185d"/>\
</svg>\
<span class="f16">Renters Forum</span>\
<span class="f17 bal">2</span>\
</div>\
<div class="f14">\
<svg class="f15" data-logo width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="24" height="24" rx="6" fill="#e2f1fa"/>\
<rect x="6.59" y="3" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="13.8" y="3" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="10.19" y="6.59" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="6.59" y="10.19" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="10.19" y="10.19" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="13.8" y="10.19" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="10.19" y="17.39" width="3.59" height="3.59" fill="#0369a1"/>\
</svg>\
<span class="f16">Scam List Central</span>\
<span class="f17 bal">2</span>\
</div>\
<div class="f18">\
<div class="f19">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="3" y="3" width="8" height="8" rx="1.5">\
</rect>\
<rect x="13" y="13" width="8" height="8" rx="1.5">\
</rect>\
<path d="M17 3v8M13 7h8">\
</path>\
</svg>\
<span>Apps</span>\
</div>\
<div class="f20">\
<svg class="f21" data-logo width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="26" height="26" rx="8" fill="#e5f3ec"/>\
<text x="13" y="13" text-anchor="middle" dominant-baseline="central" font-size="10px" font-weight="600" fill="#31333f">YS</text>\
</svg>\
<div class="f22">\
<div class="f23 bal">Yheu-Shen</div>\
<div class="f24">Key <span class="f25">d12923</span> on this Mac</div>\
</div>\
</div>\
</div>\
</div>\
<div class="f90">\
<div class="f91">\
<svg class="f15" data-logo width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="32" height="32" rx="8" fill="#fdeee5"/>\
<rect x="3" y="3" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="8.19" y="3" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="13.39" y="3" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="18.59" y="3" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="23.8" y="3" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="13.39" y="8.19" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="3" y="13.39" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="8.19" y="13.39" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="13.39" y="13.39" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="18.59" y="13.39" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="23.8" y="13.39" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="13.39" y="18.59" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="13.39" y="23.8" width="5.19" height="5.19" fill="#c2410c"/>\
</svg>\
<div class="f22">\
<div class="f92 bal">Riders Forum</div>\
<div class="f24">An online group of 300 delivery riders in 1 city, with 12 moderators. It opens on talk.</div>\
</div>\
</div>\
<div class="f93 bal">Sub chats</div>\
<div class="f94">\
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M5 9h15M4 15h15M10 3 8 21M16 3l-2 18">\
</path>\
</svg>\
<span>General</span>\
</div>\
<div class="f95 bal">\
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M5 9h15M4 15h15M10 3 8 21M16 3l-2 18">\
</path>\
</svg>\
<span>Road warnings</span>\
</div>\
<div class="f96">\
<div class="f97">\
</div>\
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M5 9h15M4 15h15M10 3 8 21M16 3l-2 18">\
</path>\
</svg>\
<span>Flooded roads</span>\
</div>\
<div class="f95 bal">\
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M5 9h15M4 15h15M10 3 8 21M16 3l-2 18">\
</path>\
</svg>\
<span>Pay changes</span>\
</div>\
<div class="f94">\
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M5 9h15M4 15h15M10 3 8 21M16 3l-2 18">\
</path>\
</svg>\
<span>Newcomers</span>\
</div>\
<div class="f98 bal">Closed sub chats</div>\
<div class="f99 bal">\
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#d92d2d" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="4" y="11" width="16" height="10" rx="2">\
</rect>\
<path d="M8 11V7a4 4 0 0 1 8 0v4">\
</path>\
</svg>\
<span>Moderators</span>\
</div>\
<div class="f100">\
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M12 5v14M5 12h14">\
</path>\
</svg>\
<span>New sub chat</span>\
</div>\
</div>\
<div class="f26">\
<div class="f101">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="4" y="11" width="16" height="10" rx="2">\
</rect>\
<path d="M8 11V7a4 4 0 0 1 8 0v4">\
</path>\
</svg>\
<div class="f102 bal">Moderators</div>\
<span class="f40">Closed sub chat with 12 members, and you are 1 of them</span>\
<div class="f103">\
<div class="f104">\
<div class="f105">\
<svg class="f21" data-logo width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="24" height="24" rx="8" fill="#fcefdf"/>\
<text x="12" y="12" text-anchor="middle" dominant-baseline="central" font-size="10px" font-weight="600" fill="#31333f">YS</text>\
</svg>\
</div>\
<div class="f106">\
<svg class="f21" data-logo width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="24" height="24" rx="8" fill="#e8eefb"/>\
<text x="12" y="12" text-anchor="middle" dominant-baseline="central" font-size="10px" font-weight="600" fill="#31333f">O</text>\
</svg>\
</div>\
<div class="f106">\
<svg class="f21" data-logo width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="24" height="24" rx="8" fill="#f8e8ea"/>\
<text x="12" y="12" text-anchor="middle" dominant-baseline="central" font-size="10px" font-weight="600" fill="#31333f">R</text>\
</svg>\
</div>\
<div class="f106">\
<svg class="f21" data-logo width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="24" height="24" rx="8" fill="#f2e9f8"/>\
<text x="12" y="12" text-anchor="middle" dominant-baseline="central" font-size="10px" font-weight="600" fill="#31333f">R8</text>\
</svg>\
</div>\
<div class="f106">\
<svg class="f21" data-logo width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="24" height="24" rx="8" fill="#e5f3ec"/>\
<text x="12" y="12" text-anchor="middle" dominant-baseline="central" font-size="10px" font-weight="600" fill="#31333f">R9</text>\
</svg>\
</div>\
<span class="f107">12</span>\
</div>\
</div>\
</div>\
<div class="f108">\
<div class="f109">\
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#1b32d1" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="3" y="3" width="18" height="18" rx="2">\
</rect>\
<path d="M8 12l3 3 5-6">\
</path>\
</svg>\
<span>Decision of the Moderators team</span>\
</div>\
<div class="f110">\
<div class="f34">\
<div class="f111 bal">Finn cannot post for 30 days</div>\
<div class="f113">Finn can still read, and can appeal to all members.</div>\
<div class="f112">\
<div>\
<div class="sg" data-signatures style="--sg:14px;--sg-gap:4px;--sg-cols:12">\
<i class="sg-s"></i>\
<i class="sg-s"></i>\
<i class="sg-s"></i>\
<i class="sg-s"></i>\
<i class="sg-s"></i>\
<i class="sg-s"></i>\
<i class="sg-s"></i>\
<i class="sg-o"></i>\
<i class="sg-o"></i>\
<i class="sg-o"></i>\
<i class="sg-o"></i>\
<i class="sg-o"></i>\
</div>\
</div>\
<span class="f113">\
<strong>7</strong> of 12 moderators signed the pause.</span>\
</div>\
</div>\
<div class="f114">\
<span class="f44 bal">Decided</span>\
</div>\
</div>\
</div>\
<div class="f115">\
<div class="f116">\
<div class="f117">\
</div>Today<div class="f117">\
</div>\
</div>\
<div class="f118">\
<svg class="f21" data-logo width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="34" height="34" rx="8" fill="#fcefdf"/>\
<text x="17" y="17" text-anchor="middle" dominant-baseline="central" font-size="14px" font-weight="600" fill="#31333f">R</text>\
</svg>\
<div class="f119">\
<div class="f120">\
<span class="f74 bal">Ruth</span> <span class="f66">08:52</span>\
</div>\
<div class="f121">Finn posted the home address of a customer again. It is his third post of that kind.</div>\
</div>\
</div>\
<div class="f122">\
<div class="f123">\
<div class="f124">\
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M9 14 4 9l5-5">\
</path>\
<path d="M4 9h11a5 5 0 0 1 5 5v4">\
</path>\
</svg>\
</div>\
<div class="f124">\
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M3 3l18 18">\
</path>\
<path d="M10.6 6.1A10 10 0 0 1 22 12a14 14 0 0 1-3 3.6M6.6 6.6A14 14 0 0 0 2 12s4 7 10 7a9.6 9.6 0 0 0 4.4-1">\
</path>\
</svg>\
</div>\
<div class="f124">\
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="6" y="4" width="4" height="16" rx="1">\
</rect>\
<rect x="14" y="4" width="4" height="16" rx="1">\
</rect>\
</svg>\
</div>\
</div>\
<svg class="f21" data-logo width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="34" height="34" rx="8" fill="#e8eefb"/>\
<text x="17" y="17" text-anchor="middle" dominant-baseline="central" font-size="14px" font-weight="600" fill="#31333f">O</text>\
</svg>\
<div class="f119">\
<div class="f120">\
<span class="f74 bal">Owen</span> <span class="f66">08:55</span>\
</div>\
<div class="f121">Rule 3 forbids home addresses. I propose a pause of 30 days.</div>\
</div>\
</div>\
<div class="f118">\
<svg class="f21" data-logo width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="34" height="34" rx="8" fill="#f8e8ea"/>\
<text x="17" y="17" text-anchor="middle" dominant-baseline="central" font-size="14px" font-weight="600" fill="#31333f">YS</text>\
</svg>\
<div class="f119">\
<div class="f120">\
<span class="f74 bal">Yheu-Shen</span> <span class="f66">09:02</span>\
</div>\
<div class="f121">I agree with a pause.</div>\
</div>\
</div>\
</div>\
<div class="f125">\
<div class="f126">\
<span class="f127">Write to Moderators</span>\
<div class="f128 bal">Post</div>\
</div>\
</div>\
<div class="f129">\
<svg class="f8" width="20" height="20" viewBox="0 0 20 20" aria-hidden="true" focusable="false">\
<circle cx="10" cy="10" r="10" fill="#1b32d1"/>\
<svg width="13.08" height="13.08" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" x="3.46" y="3.52">\
<path d="M5 12l5 5 9-10">\
</path>\
</svg>\
</svg>\
<span>You signed and 7 of 12 have signed, so the pause is decided.</span>\
</div>\
</div>\
</div>\
</div>\
<div class="f131 film-frame an" data-scene="appeal">\
<div class="f4">\
<div class="f5">\
<div class="f6">\
<div class="f7 bal">Pubstad</div>\
<svg class="f8" width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" focusable="false">\
<rect x="0.5" y="0.5" width="27" height="27" rx="7.5" fill="#ffffff" stroke="#dcdfe6" stroke-width="1"/>\
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" x="7.5" y="7.5">\
<path d="M12 5v14M5 12h14">\
</path>\
</svg>\
</svg>\
</div>\
<div class="f9">\
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<circle cx="11" cy="11" r="7">\
</circle>\
<path d="M20 20l-4-4">\
</path>\
</svg>\
<span>Search or jump to</span>\
<span class="f11">Cmd K</span>\
</div>\
<div class="f12 bal">\
<span>Your groups</span>\
</div>\
<div class="r13">\
<div class="r14" data-logo>\
<div class="r15">\
</div>\
<div class="r16">\
</div>\
<div class="r17">\
</div>\
<div class="r18">\
</div>\
<div class="r19">\
</div>\
<div class="r20">\
</div>\
<div class="r21">\
</div>\
<div class="r22">\
</div>\
<div class="r23">\
</div>\
</div>\
<span class="r24 bal">\
Flood Relief Network</span>\
<span class="r25">\
4</span>\
</div>\
<div class="r13">\
<div class="r26" data-logo>\
<div class="r27">\
</div>\
<div class="r28">\
</div>\
<div class="r29">\
</div>\
<div class="r30">\
</div>\
<div class="r31">\
</div>\
<div class="r32">\
</div>\
<div class="r33">\
</div>\
<div class="r34">\
</div>\
<div class="r35">\
</div>\
</div>\
<span class="r24 bal">\
Bay Fishers Co-op</span>\
<span class="r25">\
1</span>\
</div>\
<div class="r13">\
<div class="r36" data-logo>\
<div class="r37">\
</div>\
<div class="r38">\
</div>\
<div class="r39">\
</div>\
<div class="r40">\
</div>\
<div class="r41">\
</div>\
<div class="r42">\
</div>\
<div class="r43">\
</div>\
<div class="r44">\
</div>\
</div>\
<span class="r24 bal">\
Greenfield Land Trust</span>\
<span class="r25">\
1</span>\
</div>\
<div class="f53 bal">\
<svg class="f15" data-logo width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="24" height="24" rx="6" fill="#fdeee5"/>\
<rect x="3" y="3" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="6.59" y="3" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="10.19" y="3" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="13.8" y="3" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="17.39" y="3" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="10.19" y="6.59" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="3" y="10.19" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="6.59" y="10.19" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="10.19" y="10.19" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="13.8" y="10.19" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="17.39" y="10.19" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="10.19" y="13.8" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="10.19" y="17.39" width="3.59" height="3.59" fill="#c2410c"/>\
</svg>\
<span class="f16">Riders Forum</span>\
</div>\
<div class="f54">\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="3" y="3" width="7" height="7" rx="1.5">\
</rect>\
<rect x="14" y="3" width="7" height="7" rx="1.5">\
</rect>\
<rect x="3" y="14" width="7" height="7" rx="1.5">\
</rect>\
<rect x="14" y="14" width="7" height="7" rx="1.5">\
</rect>\
</svg>\
<span>Overview</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16803c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z">\
</path>\
</svg>\
<span>Talk</span>\
</div>\
<div class="f55 bal">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1b32d1" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="3" y="3" width="18" height="18" rx="2">\
</rect>\
<path d="M8 12l3 3 5-6">\
</path>\
</svg>\
<span>Decide</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a16207" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z">\
</path>\
<path d="M14 3v6h6">\
</path>\
<path d="M8 13h8M8 17h6">\
</path>\
</svg>\
<span>Keep</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M12 3l9 5-9 5-9-5z">\
</path>\
<path d="M3 13l9 5 9-5">\
</path>\
</svg>\
<span>Teams</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<circle cx="9" cy="8" r="3.5">\
</circle>\
<path d="M2.5 20a6.5 6.5 0 0 1 13 0">\
</path>\
<path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5">\
</path>\
</svg>\
<span>Members</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<circle cx="12" cy="12" r="9">\
</circle>\
<path d="M12 7v5l3 2">\
</path>\
</svg>\
<span>Record</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6d28d9" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="4" y="8" width="16" height="12" rx="3">\
</rect>\
<path d="M12 8V4">\
</path>\
<circle cx="9" cy="14" r="1">\
</circle>\
<circle cx="15" cy="14" r="1">\
</circle>\
</svg>\
<span>Helper</span>\
</div>\
</div>\
<div class="f14">\
<svg class="f15" data-logo width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="24" height="24" rx="6" fill="#fbe8f1"/>\
<rect x="6.59" y="3" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="10.19" y="3" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="13.8" y="3" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="3" y="6.59" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="17.39" y="6.59" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="6.59" y="10.19" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="10.19" y="10.19" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="13.8" y="10.19" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="6.59" y="13.8" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="10.19" y="13.8" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="13.8" y="13.8" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="3" y="17.39" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="10.19" y="17.39" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="17.39" y="17.39" width="3.59" height="3.59" fill="#be185d"/>\
</svg>\
<span class="f16">Renters Forum</span>\
<span class="f17 bal">2</span>\
</div>\
<div class="f14">\
<svg class="f15" data-logo width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="24" height="24" rx="6" fill="#e2f1fa"/>\
<rect x="6.59" y="3" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="13.8" y="3" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="10.19" y="6.59" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="6.59" y="10.19" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="10.19" y="10.19" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="13.8" y="10.19" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="10.19" y="17.39" width="3.59" height="3.59" fill="#0369a1"/>\
</svg>\
<span class="f16">Scam List Central</span>\
<span class="f17 bal">2</span>\
</div>\
<div class="f18">\
<div class="f19">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="3" y="3" width="8" height="8" rx="1.5">\
</rect>\
<rect x="13" y="13" width="8" height="8" rx="1.5">\
</rect>\
<path d="M17 3v8M13 7h8">\
</path>\
</svg>\
<span>Apps</span>\
</div>\
<div class="f20">\
<svg class="f21" data-logo width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="26" height="26" rx="8" fill="#e5f3ec"/>\
<text x="13" y="13" text-anchor="middle" dominant-baseline="central" font-size="10px" font-weight="600" fill="#31333f">YS</text>\
</svg>\
<div class="f22">\
<div class="f23 bal">Yheu-Shen</div>\
<div class="f24">Key <span class="f25">d12923</span> on this Mac</div>\
</div>\
</div>\
</div>\
</div>\
<div class="f26">\
<div class="f58">\
<svg class="f15" data-logo width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="32" height="32" rx="8" fill="#fdeee5"/>\
<rect x="3" y="3" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="8.19" y="3" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="13.39" y="3" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="18.59" y="3" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="23.8" y="3" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="13.39" y="8.19" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="3" y="13.39" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="8.19" y="13.39" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="13.39" y="13.39" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="18.59" y="13.39" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="23.8" y="13.39" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="13.39" y="18.59" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="13.39" y="23.8" width="5.19" height="5.19" fill="#c2410c"/>\
</svg>\
<div class="f22">\
<div class="f37">\
<span class="f59 bal">Riders Forum</span>\
<span class="f39 bal">Talk kit</span>\
</div>\
<div class="f40">An online group of 300 delivery riders in 1 city, with 12 moderators. It opens on talk.</div>\
</div>\
<div class="f60">\
</div>\
</div>\
<div class="f132">\
<div>\
<div class="f133" data-signatures>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
<div class="f133b">\
</div>\
<div class="f133b">\
</div>\
<div class="f134">\
</div>\
<div class="f134">\
</div>\
</div>\
<div class="f135">\
<span>Blue: signed</span>\
<span>Empty: not signed</span>\
</div>\
</div>\
<div class="f36">\
<div class="f66">Objection to decision 2 of the Moderators team. It was decided today.</div>\
<div class="f136 bal">End the pause, on Finn's appeal</div>\
<div class="f137">\
<span class="f138">151</span>\
<span class="f139">of 300 members have signed and it needed 151.</span>\
</div>\
<div class="f140">The change is now in the record.</div>\
<div class="f141">\
<span class="f44 bal">Decided</span>\
</div>\
<div class="f142">\
<div class="f74 bal">What it changes</div>\
<div>It undoes decision 2 because 151 signatures were reached.</div>\
</div>\
<div class="f143">\
<div class="f74 bal">Who could sign</div>\
<div>All 300 members can sign an objection, even when a team made the decision.</div>\
</div>\
</div>\
</div>\
</div>\
</div>\
</div>\
<div class="f144 film-frame an" data-scene="record">\
<div class="f4">\
<div class="f5">\
<div class="f6">\
<div class="f7 bal">Pubstad</div>\
<svg class="f8" width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" focusable="false">\
<rect x="0.5" y="0.5" width="27" height="27" rx="7.5" fill="#ffffff" stroke="#dcdfe6" stroke-width="1"/>\
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" x="7.5" y="7.5">\
<path d="M12 5v14M5 12h14">\
</path>\
</svg>\
</svg>\
</div>\
<div class="f9">\
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<circle cx="11" cy="11" r="7">\
</circle>\
<path d="M20 20l-4-4">\
</path>\
</svg>\
<span>Search or jump to</span>\
<span class="f11">Cmd K</span>\
</div>\
<div class="f12 bal">\
<span>Your groups</span>\
</div>\
<div class="r13">\
<div class="r14" data-logo>\
<div class="r15">\
</div>\
<div class="r16">\
</div>\
<div class="r17">\
</div>\
<div class="r18">\
</div>\
<div class="r19">\
</div>\
<div class="r20">\
</div>\
<div class="r21">\
</div>\
<div class="r22">\
</div>\
<div class="r23">\
</div>\
</div>\
<span class="r24 bal">\
Flood Relief Network</span>\
<span class="r25">\
4</span>\
</div>\
<div class="r13">\
<div class="r26" data-logo>\
<div class="r27">\
</div>\
<div class="r28">\
</div>\
<div class="r29">\
</div>\
<div class="r30">\
</div>\
<div class="r31">\
</div>\
<div class="r32">\
</div>\
<div class="r33">\
</div>\
<div class="r34">\
</div>\
<div class="r35">\
</div>\
</div>\
<span class="r24 bal">\
Bay Fishers Co-op</span>\
<span class="r25">\
1</span>\
</div>\
<div class="r13">\
<div class="r36" data-logo>\
<div class="r37">\
</div>\
<div class="r38">\
</div>\
<div class="r39">\
</div>\
<div class="r40">\
</div>\
<div class="r41">\
</div>\
<div class="r42">\
</div>\
<div class="r43">\
</div>\
<div class="r44">\
</div>\
</div>\
<span class="r24 bal">\
Greenfield Land Trust</span>\
<span class="r25">\
1</span>\
</div>\
<div class="f53 bal">\
<svg class="f15" data-logo width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="24" height="24" rx="6" fill="#fdeee5"/>\
<rect x="3" y="3" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="6.59" y="3" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="10.19" y="3" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="13.8" y="3" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="17.39" y="3" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="10.19" y="6.59" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="3" y="10.19" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="6.59" y="10.19" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="10.19" y="10.19" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="13.8" y="10.19" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="17.39" y="10.19" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="10.19" y="13.8" width="3.59" height="3.59" fill="#c2410c"/>\
<rect x="10.19" y="17.39" width="3.59" height="3.59" fill="#c2410c"/>\
</svg>\
<span class="f16">Riders Forum</span>\
</div>\
<div class="f54">\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="3" y="3" width="7" height="7" rx="1.5">\
</rect>\
<rect x="14" y="3" width="7" height="7" rx="1.5">\
</rect>\
<rect x="3" y="14" width="7" height="7" rx="1.5">\
</rect>\
<rect x="14" y="14" width="7" height="7" rx="1.5">\
</rect>\
</svg>\
<span>Overview</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16803c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z">\
</path>\
</svg>\
<span>Talk</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1b32d1" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="3" y="3" width="18" height="18" rx="2">\
</rect>\
<path d="M8 12l3 3 5-6">\
</path>\
</svg>\
<span>Decide</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a16207" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z">\
</path>\
<path d="M14 3v6h6">\
</path>\
<path d="M8 13h8M8 17h6">\
</path>\
</svg>\
<span>Keep</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M12 3l9 5-9 5-9-5z">\
</path>\
<path d="M3 13l9 5 9-5">\
</path>\
</svg>\
<span>Teams</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<circle cx="9" cy="8" r="3.5">\
</circle>\
<path d="M2.5 20a6.5 6.5 0 0 1 13 0">\
</path>\
<path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5">\
</path>\
</svg>\
<span>Members</span>\
</div>\
<div class="f55 bal">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<circle cx="12" cy="12" r="9">\
</circle>\
<path d="M12 7v5l3 2">\
</path>\
</svg>\
<span>Record</span>\
</div>\
<div class="f56">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6d28d9" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="4" y="8" width="16" height="12" rx="3">\
</rect>\
<path d="M12 8V4">\
</path>\
<circle cx="9" cy="14" r="1">\
</circle>\
<circle cx="15" cy="14" r="1">\
</circle>\
</svg>\
<span>Helper</span>\
</div>\
</div>\
<div class="f14">\
<svg class="f15" data-logo width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="24" height="24" rx="6" fill="#fbe8f1"/>\
<rect x="6.59" y="3" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="10.19" y="3" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="13.8" y="3" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="3" y="6.59" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="17.39" y="6.59" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="6.59" y="10.19" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="10.19" y="10.19" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="13.8" y="10.19" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="6.59" y="13.8" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="10.19" y="13.8" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="13.8" y="13.8" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="3" y="17.39" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="10.19" y="17.39" width="3.59" height="3.59" fill="#be185d"/>\
<rect x="17.39" y="17.39" width="3.59" height="3.59" fill="#be185d"/>\
</svg>\
<span class="f16">Renters Forum</span>\
<span class="f17 bal">2</span>\
</div>\
<div class="f14">\
<svg class="f15" data-logo width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="24" height="24" rx="6" fill="#e2f1fa"/>\
<rect x="6.59" y="3" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="13.8" y="3" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="10.19" y="6.59" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="6.59" y="10.19" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="10.19" y="10.19" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="13.8" y="10.19" width="3.59" height="3.59" fill="#0369a1"/>\
<rect x="10.19" y="17.39" width="3.59" height="3.59" fill="#0369a1"/>\
</svg>\
<span class="f16">Scam List Central</span>\
<span class="f17 bal">2</span>\
</div>\
<div class="f18">\
<div class="f19">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="3" y="3" width="8" height="8" rx="1.5">\
</rect>\
<rect x="13" y="13" width="8" height="8" rx="1.5">\
</rect>\
<path d="M17 3v8M13 7h8">\
</path>\
</svg>\
<span>Apps</span>\
</div>\
<div class="f20">\
<svg class="f21" data-logo width="26" height="26" viewBox="0 0 26 26" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="26" height="26" rx="8" fill="#e5f3ec"/>\
<text x="13" y="13" text-anchor="middle" dominant-baseline="central" font-size="10px" font-weight="600" fill="#31333f">YS</text>\
</svg>\
<div class="f22">\
<div class="f23 bal">Yheu-Shen</div>\
<div class="f24">Key <span class="f25">d12923</span> on this Mac</div>\
</div>\
</div>\
</div>\
</div>\
<div class="f26">\
<div class="f58">\
<svg class="f15" data-logo width="32" height="32" viewBox="0 0 32 32" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="32" height="32" rx="8" fill="#fdeee5"/>\
<rect x="3" y="3" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="8.19" y="3" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="13.39" y="3" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="18.59" y="3" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="23.8" y="3" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="13.39" y="8.19" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="3" y="13.39" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="8.19" y="13.39" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="13.39" y="13.39" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="18.59" y="13.39" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="23.8" y="13.39" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="13.39" y="18.59" width="5.19" height="5.19" fill="#c2410c"/>\
<rect x="13.39" y="23.8" width="5.19" height="5.19" fill="#c2410c"/>\
</svg>\
<div class="f22">\
<div class="f37">\
<span class="f59 bal">Riders Forum</span>\
<span class="f39 bal">Talk kit</span>\
</div>\
<div class="f40">The record of 565 entries</div>\
</div>\
<div class="f60">\
<div class="f145">\
<span class="f146">Newest entries</span>\
<span class="f147 bal">Try to break this group</span>\
</div>\
</div>\
</div>\
<div class="f148">\
<div class="f67">\
<div class="f49 bal">Pick an attack</div>\
<div class="f149">Each attack sends a wrong entry to copies of this group.</div>\
<div class="f150 bal">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#d92d2d" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z">\
</path>\
</svg>\
<span>Change an old entry</span>\
</div>\
<div class="f151">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z">\
</path>\
</svg>\
<span>Pass a decision with 1 signature</span>\
</div>\
<div class="f151">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z">\
</path>\
</svg>\
<span>Sign with the key of a removed member</span>\
</div>\
<div class="f151">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z">\
</path>\
</svg>\
<span>Switch the group off as the maker of Pubstad</span>\
</div>\
</div>\
<div class="f36">\
<div class="f152">\
<svg class="f8" width="40" height="40" viewBox="0 0 40 40" aria-hidden="true" focusable="false">\
<circle cx="20" cy="20" r="20" fill="#ffffff"/>\
<svg width="20.07" height="20.07" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" x="8.96" y="10.04">\
<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z">\
</path>\
</svg>\
</svg>\
<div>\
<div class="f59 bal">Refused by 5 of 5 copies</div>\
<div class="f120">Entry 566 no longer matches its code 30212d. 5 of 5 copies refuse the change and name the computer that sent it.</div>\
</div>\
</div>\
<div class="f153 bal">What each copy did</div>\
<div class="f154">\
<svg class="f21" data-logo width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="30" height="30" rx="8" fill="#fcefdf"/>\
<text x="15" y="15" text-anchor="middle" dominant-baseline="central" font-size="12px" font-weight="600" fill="#31333f">R</text>\
</svg>\
<div class="f155">\
<span class="f74 bal">Ruth</span>\
<div class="f66">Entry number 566 with code 30212d: its content no longer matches its code, so it was changed.</div>\
</div>\
<span class="f156 bal">\
<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M6 6l12 12M18 6 6 18">\
</path>\
</svg>Refused</span>\
</div>\
<div class="f154">\
<svg class="f21" data-logo width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="30" height="30" rx="8" fill="#e8eefb"/>\
<text x="15" y="15" text-anchor="middle" dominant-baseline="central" font-size="12px" font-weight="600" fill="#31333f">O</text>\
</svg>\
<div class="f155">\
<span class="f74 bal">Owen</span>\
<div class="f66">Entry number 566 with code 30212d: its content no longer matches its code, so it was changed.</div>\
</div>\
<span class="f156 bal">\
<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M6 6l12 12M18 6 6 18">\
</path>\
</svg>Refused</span>\
</div>\
<div class="f154">\
<svg class="f21" data-logo width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="30" height="30" rx="8" fill="#f2e9f8"/>\
<text x="15" y="15" text-anchor="middle" dominant-baseline="central" font-size="12px" font-weight="600" fill="#31333f">J</text>\
</svg>\
<div class="f155">\
<span class="f74 bal">Jack</span>\
<div class="f66">Entry number 566 with code 30212d: its content no longer matches its code, so it was changed.</div>\
</div>\
<span class="f156 bal">\
<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M6 6l12 12M18 6 6 18">\
</path>\
</svg>Refused</span>\
</div>\
<div class="f154">\
<svg class="f21" data-logo width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="30" height="30" rx="8" fill="#f8e8ea"/>\
<text x="15" y="15" text-anchor="middle" dominant-baseline="central" font-size="12px" font-weight="600" fill="#31333f">I</text>\
</svg>\
<div class="f155">\
<span class="f74 bal">Iris</span>\
<div class="f66">Entry number 566 with code 30212d: its content no longer matches its code, so it was changed.</div>\
</div>\
<span class="f156 bal">\
<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M6 6l12 12M18 6 6 18">\
</path>\
</svg>Refused</span>\
</div>\
<div class="f154">\
<svg class="f8" width="30" height="30" viewBox="0 0 30 30" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="30" height="30" rx="8" fill="#ffffff"/>\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" x="7" y="7">\
<rect x="4" y="5" width="16" height="11" rx="1.5">\
</rect>\
<path d="M2 19h20">\
</path>\
</svg>\
</svg>\
<div class="f155">\
<span class="f74 bal">A new computer</span>\
<div class="f66">Entry number 566 with code 30212d: its content no longer matches its code, so it was changed.</div>\
</div>\
<span class="f156 bal">\
<svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<path d="M6 6l12 12M18 6 6 18">\
</path>\
</svg>Refused</span>\
</div>\
<div class="f157">These 4 attacks belong to the 15 tests of protocol0 and anyone can run all 15 with <span class="f158">pnpm attack</span>\
</div>\
</div>\
</div>\
</div>\
</div>\
</div>\
<div class="f159 film-frame an" data-scene="you">\
<div class="r260">\
<aside class="r261">\
<div class="r3">\
<div class="r4">\
<svg class="r5" data-logo width="20" height="20" viewBox="0 0 30 30" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="11" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="22" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="0" y="11" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="11" y="11" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="22.5" y="11.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="0.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="11.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="22.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
</svg>\
<span class="r6">\
Pubstad</span>\
</div>\
<div class="r7">\
<svg class="r8" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M12 5v14M5 12h14">\
</path>\
</svg>\
</div>\
</div>\
<div class="r9">\
<svg class="r8" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<circle cx="11" cy="11" r="7">\
</circle>\
<path d="M20 20l-4-4">\
</path>\
</svg>\
<span class="bal">\
Search or jump to</span>\
<span class="r10 bal">\
Cmd K</span>\
</div>\
<div class="r11">\
<span class="bal">\
Your groups</span>\
</div>\
<div class="r13">\
<div class="r14" data-logo>\
<div class="r15">\
</div>\
<div class="r16">\
</div>\
<div class="r17">\
</div>\
<div class="r18">\
</div>\
<div class="r19">\
</div>\
<div class="r20">\
</div>\
<div class="r21">\
</div>\
<div class="r22">\
</div>\
<div class="r23">\
</div>\
</div>\
<span class="r24 bal">\
Flood Relief Network</span>\
<span class="r25">\
4</span>\
</div>\
<div class="r13">\
<div class="r26" data-logo>\
<div class="r27">\
</div>\
<div class="r28">\
</div>\
<div class="r29">\
</div>\
<div class="r30">\
</div>\
<div class="r31">\
</div>\
<div class="r32">\
</div>\
<div class="r33">\
</div>\
<div class="r34">\
</div>\
<div class="r35">\
</div>\
</div>\
<span class="r24 bal">\
Bay Fishers Co-op</span>\
<span class="r25">\
1</span>\
</div>\
<div class="r13">\
<div class="r36" data-logo>\
<div class="r37">\
</div>\
<div class="r38">\
</div>\
<div class="r39">\
</div>\
<div class="r40">\
</div>\
<div class="r41">\
</div>\
<div class="r42">\
</div>\
<div class="r43">\
</div>\
<div class="r44">\
</div>\
</div>\
<span class="r24 bal">\
Greenfield Land Trust</span>\
<span class="r25">\
1</span>\
</div>\
<div class="r13">\
<div class="r45" data-logo>\
<div class="r46">\
</div>\
<div class="r47">\
</div>\
<div class="r48">\
</div>\
<div class="r49">\
</div>\
<div class="r50">\
</div>\
<div class="r51">\
</div>\
<div class="r52">\
</div>\
<div class="r53">\
</div>\
<div class="r54">\
</div>\
<div class="r55">\
</div>\
<div class="r56">\
</div>\
<div class="r57">\
</div>\
<div class="r58">\
</div>\
</div>\
<span class="r24 bal">\
Riders Forum</span>\
<span class="r25">\
1</span>\
</div>\
<div class="r13">\
<div class="r59" data-logo>\
<div class="r60">\
</div>\
<div class="r61">\
</div>\
<div class="r62">\
</div>\
<div class="r63">\
</div>\
<div class="r64">\
</div>\
<div class="r65">\
</div>\
<div class="r66">\
</div>\
<div class="r67">\
</div>\
<div class="r68">\
</div>\
<div class="r69">\
</div>\
<div class="r70">\
</div>\
<div class="r71">\
</div>\
<div class="r72">\
</div>\
<div class="r73">\
</div>\
</div>\
<span class="r24 bal">\
Renters Forum</span>\
<span class="r25">\
2</span>\
</div>\
<div class="r13">\
<div class="r74" data-logo>\
<div class="r75">\
</div>\
<div class="r76">\
</div>\
<div class="r77">\
</div>\
<div class="r78">\
</div>\
<div class="r79">\
</div>\
<div class="r80">\
</div>\
<div class="r81">\
</div>\
</div>\
<span class="r24 bal">\
Scam List Central</span>\
<span class="r25">\
2</span>\
</div>\
<div class="r82">\
<div class="r83">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<rect x="3" y="3" width="8" height="8" rx="1.5">\
</rect>\
<rect x="13" y="13" width="8" height="8" rx="1.5">\
</rect>\
<path d="M17 3v8M13 7h8">\
</path>\
</svg>\
<span>\
Apps</span>\
</div>\
<div class="r318">\
<div class="r85" data-logo>\
YS</div>\
<div class="r86">\
<div class="r319">\
Yheu-Shen</div>\
<div class="r88 bal">\
Key <span class="r89">\
d12923</span>\
 on this Mac</div>\
</div>\
</div>\
</div>\
</aside>\
<main class="r267">\
<div class="r320">\
<div class="r92">\
You</div>\
<div class="r93 bal">\
Your key lives on your computers and no server holds an account for you.</div>\
</div>\
<div class="r321">\
<div class="r322">\
<div class="r323">\
<div class="r324">\
<div class="r325" data-logo>\
YS</div>\
<div>\
<div class="r6">\
Yheu-Shen</div>\
<div class="r284 bal">\
A member of 6 groups</div>\
</div>\
</div>\
<div class="r326">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<circle cx="8" cy="15" r="4.5">\
</circle>\
<path d="M11.5 11.5 20 3M16 7l3 3">\
</path>\
</svg>\
<span class="bal">\
Your key has the short code</span>\
<span class="r327">\
d12923</span>\
</div>\
<div class="r328 bal">\
This computer made your key on 30 November 2026 and it never leaves your computers.</div>\
</div>\
<div class="r323">\
<div class="r329 bal">\
Computers linked to your key</div>\
<div class="r330">\
<div class="r332">\
<svg class="r8" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<rect x="4" y="5" width="16" height="11" rx="1.5">\
</rect>\
<path d="M2 19h20">\
</path>\
</svg>\
</div>\
<div class="r333">\
<div class="r191 bal">\
This computer</div>\
<div class="r286 bal">\
A Mac that holds the key in its key store</div>\
</div>\
<span class="r286">\
Now</span>\
</div>\
<div class="r334">\
<div class="r95 bal">\
<svg class="r8" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M12 5v14M5 12h14">\
</path>\
</svg>\
Link another computer</div>\
</div>\
</div>\
<div class="r323">\
<div class="r329 bal">\
If you lose this computer</div>\
<div class="r335 bal">\
More than half of a group can sign your new key in. In Riverside that means 24 of its 46 volunteers. No server can reset your key because no server holds it.</div>\
</div>\
</div>\
<div class="r283">\
<div class="r323">\
<div class="r336">\
<div class="r329 bal">\
Words on paper</div>\
<div class="r95 bal">\
Hide the words</div>\
</div>\
<div class="r337 bal">\
The 24 words are your key in words. Write them on paper in this order.</div>\
<div class="r338">\
<div class="r283">\
<div class="r339">\
<span class="r340">\
1</span>\
<span class="r341">\
orbit</span>\
</div>\
<div class="r339">\
<span class="r340">\
2</span>\
<span class="r341">\
rabbit</span>\
</div>\
<div class="r339">\
<span class="r340">\
3</span>\
<span class="r341">\
zebra</span>\
</div>\
<div class="r339">\
<span class="r340">\
4</span>\
<span class="r341">\
walnut</span>\
</div>\
<div class="r339">\
<span class="r340">\
5</span>\
<span class="r341">\
quarter</span>\
</div>\
<div class="r339">\
<span class="r340">\
6</span>\
<span class="r341">\
saddle</span>\
</div>\
<div class="r339">\
<span class="r340">\
7</span>\
<span class="r341">\
garden</span>\
</div>\
<div class="r339">\
<span class="r340">\
8</span>\
<span class="r341">\
fabric</span>\
</div>\
<div class="r339">\
<span class="r340">\
9</span>\
<span class="r341">\
umbrella</span>\
</div>\
<div class="r339">\
<span class="r340">\
10</span>\
<span class="r341">\
pepper</span>\
</div>\
<div class="r339">\
<span class="r340">\
11</span>\
<span class="r341">\
kitten</span>\
</div>\
<div class="r339">\
<span class="r340">\
12</span>\
<span class="r341">\
jacket</span>\
</div>\
</div>\
<div class="r283">\
<div class="r339">\
<span class="r340">\
13</span>\
<span class="r341">\
magnet</span>\
</div>\
<div class="r339">\
<span class="r340">\
14</span>\
<span class="r341">\
cabin</span>\
</div>\
<div class="r339">\
<span class="r340">\
15</span>\
<span class="r341">\
basket</span>\
</div>\
<div class="r339">\
<span class="r340">\
16</span>\
<span class="r341">\
harbor</span>\
</div>\
<div class="r339">\
<span class="r340">\
17</span>\
<span class="r341">\
eagle</span>\
</div>\
<div class="r339">\
<span class="r340">\
18</span>\
<span class="r341">\
ladder</span>\
</div>\
<div class="r339">\
<span class="r340">\
19</span>\
<span class="r341">\
acid</span>\
</div>\
<div class="r339">\
<span class="r340">\
20</span>\
<span class="r341">\
island</span>\
</div>\
<div class="r339">\
<span class="r340">\
21</span>\
<span class="r341">\
tunnel</span>\
</div>\
<div class="r339">\
<span class="r340">\
22</span>\
<span class="r341">\
decade</span>\
</div>\
<div class="r339">\
<span class="r340">\
23</span>\
<span class="r341">\
velvet</span>\
</div>\
<div class="r339">\
<span class="r340">\
24</span>\
<span class="r341">\
yellow</span>\
</div>\
</div>\
</div>\
<div class="r342 bal">\
Anyone who has these words can use your key, so never type them into a website or a chat.</div>\
<div class="r343">\
<span class="r344 bal">\
Restore a key from 24 words</span>\
<div class="r95">\
Restore</div>\
</div>\
</div>\
<div class="r345 bal">\
The 24 words in this mockup are made up.</div>\
</div>\
</div>\
</main>\
</div>\
</div>\
<div class="fla film-frame an" data-scene="leave-a">\
<div class="r346">\
<div class="r260">\
<aside class="r261">\
<div class="r3">\
<div class="r6">\
Pubstad</div>\
<div class="r7">\
<svg class="r8" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M12 5v14M5 12h14">\
</path>\
</svg>\
</div>\
</div>\
<div class="r9">\
<svg class="r8" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<circle cx="11" cy="11" r="7">\
</circle>\
<path d="M20 20l-4-4">\
</path>\
</svg>\
<span class="bal">\
Search or jump to</span>\
<span class="r10 bal">\
Cmd K</span>\
</div>\
<div class="r11">\
<span class="bal">\
Your groups</span>\
</div>\
<div class="r13">\
<div class="r14" data-logo>\
<div class="r15">\
</div>\
<div class="r16">\
</div>\
<div class="r17">\
</div>\
<div class="r18">\
</div>\
<div class="r19">\
</div>\
<div class="r20">\
</div>\
<div class="r21">\
</div>\
<div class="r22">\
</div>\
<div class="r23">\
</div>\
</div>\
<span class="r24 bal">\
Flood Relief Network</span>\
<span class="r25">\
4</span>\
</div>\
<div class="r13">\
<div class="r26" data-logo>\
<div class="r27">\
</div>\
<div class="r28">\
</div>\
<div class="r29">\
</div>\
<div class="r30">\
</div>\
<div class="r31">\
</div>\
<div class="r32">\
</div>\
<div class="r33">\
</div>\
<div class="r34">\
</div>\
<div class="r35">\
</div>\
</div>\
<span class="r24 bal">\
Bay Fishers Co-op</span>\
<span class="r25">\
1</span>\
</div>\
<div class="r13">\
<div class="r36" data-logo>\
<div class="r37">\
</div>\
<div class="r38">\
</div>\
<div class="r39">\
</div>\
<div class="r40">\
</div>\
<div class="r41">\
</div>\
<div class="r42">\
</div>\
<div class="r43">\
</div>\
<div class="r44">\
</div>\
</div>\
<span class="r24 bal">\
Greenfield Land Trust</span>\
<span class="r25">\
1</span>\
</div>\
<div class="r262">\
<div class="r45" data-logo>\
<div class="r46">\
</div>\
<div class="r47">\
</div>\
<div class="r48">\
</div>\
<div class="r49">\
</div>\
<div class="r50">\
</div>\
<div class="r51">\
</div>\
<div class="r52">\
</div>\
<div class="r53">\
</div>\
<div class="r54">\
</div>\
<div class="r55">\
</div>\
<div class="r56">\
</div>\
<div class="r57">\
</div>\
<div class="r58">\
</div>\
</div>\
<span class="r24 bal">\
Riders Forum</span>\
</div>\
<div class="r263">\
<div class="r265">\
<svg class="r8" data-logo width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<rect x="3" y="3" width="7" height="7" rx="1.5">\
</rect>\
<rect x="14" y="3" width="7" height="7" rx="1.5">\
</rect>\
<rect x="3" y="14" width="7" height="7" rx="1.5">\
</rect>\
<rect x="14" y="14" width="7" height="7" rx="1.5">\
</rect>\
</svg>\
<span>\
Overview</span>\
</div>\
<div class="r265">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#16803c" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M21 15a2 2 0 0 1-2 2H8l-5 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z">\
</path>\
</svg>\
<span>\
Talk</span>\
</div>\
<div class="r264">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#1b32d1" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<rect x="3" y="3" width="18" height="18" rx="2">\
</rect>\
<path d="M8 12l3 3 5-6">\
</path>\
</svg>\
<span>\
Decide</span>\
</div>\
<div class="r265">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#a16207" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z">\
</path>\
<path d="M14 3v6h6">\
</path>\
<path d="M8 13h8M8 17h6">\
</path>\
</svg>\
<span>\
Keep</span>\
</div>\
<div class="r265">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M12 3l9 5-9 5-9-5z">\
</path>\
<path d="M3 13l9 5 9-5">\
</path>\
</svg>\
<span>\
Teams</span>\
</div>\
<div class="r265">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<circle cx="9" cy="8" r="3.5">\
</circle>\
<path d="M2.5 20a6.5 6.5 0 0 1 13 0">\
</path>\
<path d="M16 4.5a3.5 3.5 0 0 1 0 7M18 14.5a6.5 6.5 0 0 1 3.5 5.5">\
</path>\
</svg>\
<span>\
Members</span>\
</div>\
<div class="r265">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<circle cx="12" cy="12" r="9">\
</circle>\
<path d="M12 7v5l3 2">\
</path>\
</svg>\
<span>\
Record</span>\
</div>\
<div class="r265">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6d28d9" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<rect x="4" y="8" width="16" height="12" rx="3">\
</rect>\
<path d="M12 8V4">\
</path>\
<circle cx="9" cy="14" r="1">\
</circle>\
<circle cx="15" cy="14" r="1">\
</circle>\
</svg>\
<span>\
Helper</span>\
</div>\
</div>\
<div class="r13">\
<div class="r59" data-logo>\
<div class="r60">\
</div>\
<div class="r61">\
</div>\
<div class="r62">\
</div>\
<div class="r63">\
</div>\
<div class="r64">\
</div>\
<div class="r65">\
</div>\
<div class="r66">\
</div>\
<div class="r67">\
</div>\
<div class="r68">\
</div>\
<div class="r69">\
</div>\
<div class="r70">\
</div>\
<div class="r71">\
</div>\
<div class="r72">\
</div>\
<div class="r73">\
</div>\
</div>\
<span class="r24 bal">\
Renters Forum</span>\
<span class="r25">\
2</span>\
</div>\
<div class="r13">\
<div class="r74" data-logo>\
<div class="r75">\
</div>\
<div class="r76">\
</div>\
<div class="r77">\
</div>\
<div class="r78">\
</div>\
<div class="r79">\
</div>\
<div class="r80">\
</div>\
<div class="r81">\
</div>\
</div>\
<span class="r24 bal">\
Scam List Central</span>\
<span class="r25">\
2</span>\
</div>\
<div class="r82">\
<div class="r83">\
<svg class="r8" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<rect x="3" y="3" width="8" height="8" rx="1.5">\
</rect>\
<rect x="13" y="13" width="8" height="8" rx="1.5">\
</rect>\
<path d="M17 3v8M13 7h8">\
</path>\
</svg>\
<span>\
Apps</span>\
</div>\
<div class="r84">\
<div class="r85" data-logo>\
YS</div>\
<div class="r86">\
<div class="r87">\
Yheu-Shen</div>\
<div class="r88 bal">\
Key <span class="r89">\
d12923</span>\
 on this Mac</div>\
</div>\
</div>\
</div>\
</aside>\
<main class="r267">\
<div class="r268">\
<div class="r347" data-logo>\
<div class="r348">\
</div>\
<div class="r349">\
</div>\
<div class="r350">\
</div>\
<div class="r351">\
</div>\
<div class="r352">\
</div>\
<div class="r353">\
</div>\
<div class="r354">\
</div>\
<div class="r355">\
</div>\
<div class="r356">\
</div>\
<div class="r357">\
</div>\
<div class="r358">\
</div>\
<div class="r359">\
</div>\
<div class="r360">\
</div>\
</div>\
<div class="r86">\
<div class="r4">\
<span class="r279 bal">\
Riders Forum</span>\
<span class="r133 bal">\
Talk kit</span>\
</div>\
<div class="r113 bal">\
An online group of 300 delivery riders in 1 city, with 12 moderators. It opens on talk.</div>\
</div>\
<div class="r280">\
</div>\
</div>\
<div class="r361">\
<div>\
<div class="r362" data-signatures id="afield">\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
<div class="r363">\
</div>\
<div class="r363">\
</div>\
<div class="r364">\
</div>\
<div class="r364">\
</div>\
</div>\
<div class="r365">\
<span class="bal">\
Blue: signed</span>\
<span class="bal">\
Empty: not signed</span>\
</div>\
</div>\
<div class="r110">\
<div class="r286 bal">\
Objection to decision 2 of the Moderators team. It was decided today.</div>\
<div class="r366 bal">\
End the pause, on Finn's appeal</div>\
<div class="r367">\
<span class="r368">\
151</span>\
<span class="r369 bal">\
of 300 members have signed and it needed 151.</span>\
</div>\
<div class="r370 bal">\
The change is now in the record.</div>\
<div class="r371">\
<span class="r112">\
Decided</span>\
</div>\
<div class="r372">\
<div class="r294 bal">\
What it changes</div>\
<div class="bal">\
It undoes decision 2 because 151 signatures were reached.</div>\
</div>\
<div class="r373">\
<div class="r294 bal">\
Who could sign</div>\
<div class="bal">\
All 300 members can sign an objection, even when a team made the decision.</div>\
</div>\
</div>\
</div>\
</main>\
</div>\
<div class="r374">\
</div>\
<div class="r375">\
<div class="r376">\
<svg class="r5" data-logo width="26" height="26" viewBox="0 0 30 30" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="11" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="22" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="0" y="11" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="11" y="11" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="22.5" y="11.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="0.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="11.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="22.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
</svg>\
<span class="r377">\
Pubstad</span>\
</div>\
<div class="r378 bal">\
Pubstad has closed</div>\
<div class="r379 bal">\
Riders Forum stays whole on the computers of its 300 members. Any app that runs protocol0 can open it with every decision and every signature.</div>\
<div class="r380">\
<div class="r96 bal">\
<svg class="r8" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<rect x="3" y="3" width="8" height="8" rx="1.5">\
</rect>\
<rect x="13" y="13" width="8" height="8" rx="1.5">\
</rect>\
<path d="M17 3v8M13 7h8">\
</path>\
</svg>\
Open in another app</div>\
<div class="r95 bal">\
<svg class="r8" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z">\
</path>\
<path d="M14 3v6h6">\
</path>\
<path d="M8 13h8M8 17h6">\
</path>\
</svg>\
Save a copy of Riders Forum</div>\
</div>\
</div>\
</div>\
</div>\
<div class="flb film-frame an" data-scene="leave-b">\
<div class="r381">\
<div class="r382">\
<div class="r383">\
<svg class="r5" width="8" height="8" viewBox="0 0 8 8" aria-hidden="true" focusable="false"><circle cx="4" cy="4" r="4" fill="rgb(15, 118, 110)"/></svg>\
</div>\
<span class="r111 bal">\
Another app that runs protocol0</span>\
<span class="r385 bal">\
Opened from the copies of 300 members</span>\
</div>\
<div class="r386">\
<div class="r110">\
<div class="r387">\
<div class="r388" data-logo>\
<div class="r389">\
</div>\
<div class="r390">\
</div>\
<div class="r391">\
</div>\
<div class="r392">\
</div>\
<div class="r393">\
</div>\
<div class="r394">\
</div>\
<div class="r395">\
</div>\
<div class="r396">\
</div>\
<div class="r397">\
</div>\
<div class="r398">\
</div>\
<div class="r399">\
</div>\
<div class="r400">\
</div>\
<div class="r401">\
</div>\
</div>\
<div>\
<div class="r402 bal">\
Riders Forum</div>\
<div class="r403 bal">\
The 300 riders opened their forum here with every decision and every signature.</div>\
</div>\
</div>\
<div class="r404">\
Decisions</div>\
<div class="r405">\
<div class="r110">\
<div class="r406 bal">\
End the pause, on Finn's appeal</div>\
<div class="r407 bal">\
151 of 300 riders signed and the forum decided it.</div>\
</div>\
<span class="r408">\
Decided</span>\
</div>\
<div class="r405">\
<div class="r110">\
<div class="r406 bal">\
Pause Finn's posting for 30 days</div>\
<div class="r407 bal">\
7 of 12 moderators signed and the Moderators team decided it.</div>\
<div class="r409">\
<div class="r135" data-signatures>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r163">\
</div>\
<div class="r165">\
</div>\
<div class="r165">\
</div>\
<div class="r165">\
</div>\
<div class="r165">\
</div>\
<div class="r165">\
</div>\
</div>\
</div>\
</div>\
<span class="r408">\
Decided</span>\
</div>\
<div class="r405">\
<div class="r110">\
<div class="r406 bal">\
Add rule 3 on home addresses</div>\
<div class="r407 bal">\
171 of 300 riders signed and the forum decided it.</div>\
</div>\
<span class="r408">\
Decided</span>\
</div>\
</div>\
<div class="r410">\
<div class="r411">\
<div class="r376">\
<svg class="r8" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0f766e" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">\
<path d="M5 12l5 5 9-10">\
</path>\
</svg>\
<span class="r6 bal">\
The record matches</span>\
</div>\
<div class="r412 bal">\
The record in this app matches the copies on the computers of all 300 riders.</div>\
<div class="r413">\
Members</div>\
<div class="r369 bal">\
300 riders and 12 moderators</div>\
<div class="r414">\
Rules</div>\
<div class="r369 bal">\
The same rules the riders signed in Pubstad</div>\
</div>\
<div class="r415">\
<div class="r377 bal">\
The appeal of Finn</div>\
<div class="r416 bal">\
151 of 300 riders signed and every signature came along.</div>\
<div class="r417" data-signatures>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
<div class="r418">\
</div>\
<div class="r418">\
</div>\
<div class="r419">\
</div>\
<div class="r419">\
</div>\
</div>\
</div>\
</div>\
</div>\
</div>\
</div>\
<div class="f184 film-frame an" data-scene="end">\
<div class="f185">\
<svg width="76" height="76" viewBox="0 0 30 30" aria-hidden="true" class="f186" focusable="false" data-logo="">\
<rect x="0" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="11" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="22" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="0" y="11" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="11" y="11" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="22.5" y="11.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="0.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="11.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="22.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
</svg>\
<div class="f187 bal">Pubstad</div>\
<div class="f188">Run any community by rules only its members can change</div>\
<div class="f189">\
<div class="f190 bal">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="4" y="5" width="16" height="11" rx="1.5">\
</rect>\
<path d="M2 19h20">\
</path>\
</svg>Download for Mac</div>\
<div class="f191">\
<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="f10" focusable="false">\
<rect x="4" y="5" width="16" height="11" rx="1.5">\
</rect>\
<path d="M2 19h20">\
</path>\
</svg>Download for Windows</div>\
</div>\
<div class="f192">Version 0.1 of Pubstad is free and its code is open to read.</div>\
</div>\
</div>\
<div class="f193 film-veil an">\
</div>\
</div>\
</div>\
`;

/** The classes of the 9 captions of the film (each one carries its own animation) and of the 2 small icons. */
export const FILM_CAPTION_CLASSES = ["f194 film-cap an","f195 film-cap an","f196 film-cap an","f197 film-cap film-cap-on an","f198 film-cap an","f199 film-cap an","f200 film-cap an","fc8 film-cap an","fc9 film-cap an"];
export const FILM_TOOLS_CLASS = "f201 film-tools";

/** The small drawing at the top of each of the 6 rights. */
export const ART_RIGHTS: string[] = [
`\
<div class="a1">\
<div class="a2">\
<svg class="a3" data-logo width="28" height="28" viewBox="0 0 28 28" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="28" height="28" rx="7" fill="#fbf2dc"/>\
<rect x="11.8" y="7.4" width="4.4" height="4.4" fill="#a16207"/>\
<rect x="7.4" y="11.8" width="4.4" height="4.4" fill="#a16207"/>\
<rect x="11.8" y="11.8" width="4.4" height="4.4" fill="#a16207"/>\
<rect x="16.2" y="11.8" width="4.4" height="4.4" fill="#a16207"/>\
<rect x="3" y="16.2" width="4.4" height="4.4" fill="#a16207"/>\
<rect x="7.4" y="16.2" width="4.4" height="4.4" fill="#a16207"/>\
<rect x="11.8" y="16.2" width="4.4" height="4.4" fill="#a16207"/>\
<rect x="16.2" y="16.2" width="4.4" height="4.4" fill="#a16207"/>\
<rect x="20.6" y="16.2" width="4.4" height="4.4" fill="#a16207"/>\
</svg>\
<div class="a4">\
<div class="a5 bal">Flood Relief Network</div>\
<div class="a6">6 towns with 214 volunteers</div>\
</div>\
</div>\
<div class="a50">\
<div class="a51">\
<span class="a9">Hill End</span>\
<span class="a10">41</span>\
</div>\
<div class="a51">\
<span class="a9">Mill Lane</span>\
<span class="a10">30</span>\
</div>\
<div class="a51">\
<span class="a9">Northgate</span>\
<span class="a10">33</span>\
</div>\
<div class="a51">\
<span class="a9">Riverside</span>\
<span class="a10">46</span>\
</div>\
<div class="a51">\
<span class="a9">Old Quay</span>\
<span class="a10">28</span>\
</div>\
<div class="a51">\
<span class="a9">Elm Bridge</span>\
<span class="a10">36</span>\
</div>\
</div>\
<div class="a11">Flood Relief Network joins 6 towns and each town decides for itself.</div>\
</div>\
`,
`\
<div class="a1 a1-rows">\
<div class="a12" data-numbers>\
<div class="a13">\
<span class="a14">Bay Fishers Co-op: a rule or a page</span>\
<span class="a15">2 of every 3 families</span>\
</div>\
<div class="a16">\
<span class="a14">Greenfield Land Trust: a rule or a page</span>\
<span class="a15">3 of every 4 households</span>\
</div>\
<div class="a16">\
<span class="a14">Flood Relief Network: a network decision</span>\
<span class="a15">4 of the 6 towns</span>\
</div>\
</div>\
<div class="a11">The 2 groups wrote their own numbers into their constitutions and a network counts more than half of its towns.</div>\
</div>\
`,
`\
<div class="a1">\
<div class="a52">\
<div class="a53 a53-on">\
<div class="a54" data-signatures data-town="Hill End" role="img" aria-label="Hill End: 29 of 41 signed">\
<i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i>\
</div>\
</div>\
<div class="a53 a53-on">\
<div class="a54" data-signatures data-town="Mill Lane" role="img" aria-label="Mill Lane: 22 of 30 signed">\
<i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i>\
</div>\
</div>\
<div class="a53 a53-on">\
<div class="a54" data-signatures data-town="Northgate" role="img" aria-label="Northgate: 20 of 33 signed">\
<i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i>\
</div>\
</div>\
<div class="a53">\
<div class="a54" data-signatures data-town="Riverside" role="img" aria-label="Riverside: 19 of 46 signed">\
<i class="a56"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a57"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i>\
</div>\
</div>\
<div class="a53">\
<div class="a54" data-signatures data-town="Old Quay" role="img" aria-label="Old Quay: 9 of 28 signed">\
<i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i>\
</div>\
</div>\
<div class="a53">\
<div class="a54" data-signatures data-town="Elm Bridge" role="img" aria-label="Elm Bridge: 11 of 36 signed">\
<i class="a55"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a56"></i><i class="a55"></i><i class="a55"></i><i class="a56"></i><i class="a55"></i><i class="a56"></i>\
</div>\
</div>\
</div>\
<div class="a11">Network decision 9 has 3 of 6 towns and it needs 4.</div>\
</div>\
`,
`\
<div class="a1">\
<div class="a18">\
<div class="a19">\
<svg class="a20" data-logo width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="34" height="34" rx="8" fill="#fcefdf"/>\
<text x="17" y="17" text-anchor="middle" dominant-baseline="central" font-size="14px" font-weight="600" fill="#31333f">R</text>\
</svg>\
<div class="a21 bal">Founder</div>\
<div class="a22">1 signature</div>\
</div>\
<div class="a19">\
<svg class="a20" data-logo width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="34" height="34" rx="8" fill="#e8eefb"/>\
<text x="17" y="17" text-anchor="middle" dominant-baseline="central" font-size="14px" font-weight="600" fill="#31333f">O</text>\
</svg>\
<div class="a21 bal">Moderator</div>\
<div class="a22">1 signature</div>\
</div>\
<div class="a19">\
<svg class="a20" data-logo width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="34" height="34" rx="8" fill="#f8e8ea"/>\
<text x="17" y="17" text-anchor="middle" dominant-baseline="central" font-size="14px" font-weight="600" fill="#31333f">I</text>\
</svg>\
<div class="a21 bal">Member</div>\
<div class="a22">1 signature</div>\
</div>\
<div class="a19">\
<svg class="a20" data-logo width="34" height="34" viewBox="0 0 34 34" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="34" height="34" rx="8" fill="#e5f3ec"/>\
<text x="17" y="17" text-anchor="middle" dominant-baseline="central" font-size="14px" font-weight="600" fill="#31333f">YS</text>\
</svg>\
<div class="a21 bal">Member</div>\
<div class="a22">1 signature</div>\
</div>\
<div class="a19">\
<svg width="34" height="34" viewBox="0 0 30 30" aria-hidden="true" class="a23" focusable="false" data-logo="">\
<rect x="0" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="11" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="22" y="0" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="0" y="11" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="11" y="11" width="8" height="8" fill="#1b32d1">\
</rect>\
<rect x="22.5" y="11.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="0.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="11.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
<rect x="22.5" y="22.5" width="7" height="7" fill="#ffffff" stroke="#8b8e98" stroke-width="1.2">\
</rect>\
</svg>\
<div class="a21 bal">Maker</div>\
<div class="a22">1 signature</div>\
</div>\
</div>\
<div class="a11">Every copy refused an order from the maker to switch a group off.</div>\
</div>\
`,
`\
<div class="a1">\
<div class="a24">\
<div class="a25">\
<div class="a6">Entry 564</div>\
<div class="a26">9f04a1</div>\
</div>\
<div class="a27">\
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8b8e98" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="a28" focusable="false">\
<path d="M5 12h14M13 6l6 6-6 6">\
</path>\
</svg>\
</div>\
<div class="a25">\
<div class="a6">Entry 565</div>\
<div class="a26">30212d</div>\
</div>\
<div class="a27">\
<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#8b8e98" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="a28" focusable="false">\
<path d="M5 12h14M13 6l6 6-6 6">\
</path>\
</svg>\
</div>\
<div class="a29">\
<div class="a30">Entry 566</div>\
<div class="a31">changed</div>\
</div>\
</div>\
<div class="a32 bal">\
<svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#31333f" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" class="a28" focusable="false">\
<path d="M12 3l8 3v6c0 5-3.5 8-8 9-4.5-1-8-4-8-9V6z">\
</path>\
</svg>Refused by 5 of 5 copies</div>\
<div class="a11">A changed entry 566 no longer matched its code.</div>\
</div>\
`,
`\
<div class="a1">\
<div class="a33">\
<div>\
<svg class="a17" data-signatures width="158" height="118" viewBox="0 0 158 118" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="6" height="6" fill="#1b32d1"/>\
<rect x="8" y="0" width="6" height="6" fill="#1b32d1"/>\
<rect x="16" y="0" width="6" height="6" fill="#1b32d1"/>\
<rect x="24" y="0" width="6" height="6" fill="#1b32d1"/>\
<rect x="32" y="0" width="6" height="6" fill="#1b32d1"/>\
<rect x="40.5" y="0.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="48" y="0" width="6" height="6" fill="#1b32d1"/>\
<rect x="56.5" y="0.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="64" y="0" width="6" height="6" fill="#1b32d1"/>\
<rect x="72.5" y="0.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="80.5" y="0.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="88" y="0" width="6" height="6" fill="#1b32d1"/>\
<rect x="96" y="0" width="6" height="6" fill="#1b32d1"/>\
<rect x="104.5" y="0.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="112.5" y="0.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="120" y="0" width="6" height="6" fill="#1b32d1"/>\
<rect x="128" y="0" width="6" height="6" fill="#1b32d1"/>\
<rect x="136.5" y="0.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="144" y="0" width="6" height="6" fill="#1b32d1"/>\
<rect x="152" y="0" width="6" height="6" fill="#1b32d1"/>\
<rect x="0.5" y="8.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="8.5" y="8.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="16" y="8" width="6" height="6" fill="#1b32d1"/>\
<rect x="24.5" y="8.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="32.5" y="8.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="40.5" y="8.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="48" y="8" width="6" height="6" fill="#1b32d1"/>\
<rect x="56" y="8" width="6" height="6" fill="#1b32d1"/>\
<rect x="64" y="8" width="6" height="6" fill="#1b32d1"/>\
<rect x="72.5" y="8.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="80" y="8" width="6" height="6" fill="#1b32d1"/>\
<rect x="88" y="8" width="6" height="6" fill="#1b32d1"/>\
<rect x="96.5" y="8.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="104" y="8" width="6" height="6" fill="#1b32d1"/>\
<rect x="112" y="8" width="6" height="6" fill="#1b32d1"/>\
<rect x="120.5" y="8.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="128.5" y="8.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="136" y="8" width="6" height="6" fill="#1b32d1"/>\
<rect x="144.5" y="8.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="152.5" y="8.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="0.5" y="16.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="8.5" y="16.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="16" y="16" width="6" height="6" fill="#1b32d1"/>\
<rect x="24.5" y="16.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="32.5" y="16.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="40.5" y="16.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="48.5" y="16.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="56" y="16" width="6" height="6" fill="#1b32d1"/>\
<rect x="64.5" y="16.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="72.5" y="16.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="80" y="16" width="6" height="6" fill="#1b32d1"/>\
<rect x="88" y="16" width="6" height="6" fill="#1b32d1"/>\
<rect x="96" y="16" width="6" height="6" fill="#1b32d1"/>\
<rect x="104" y="16" width="6" height="6" fill="#1b32d1"/>\
<rect x="112" y="16" width="6" height="6" fill="#1b32d1"/>\
<rect x="120.5" y="16.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="128" y="16" width="6" height="6" fill="#1b32d1"/>\
<rect x="136.5" y="16.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="144" y="16" width="6" height="6" fill="#1b32d1"/>\
<rect x="152" y="16" width="6" height="6" fill="#1b32d1"/>\
<rect x="0.5" y="24.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="8" y="24" width="6" height="6" fill="#1b32d1"/>\
<rect x="16" y="24" width="6" height="6" fill="#1b32d1"/>\
<rect x="24" y="24" width="6" height="6" fill="#1b32d1"/>\
<rect x="32" y="24" width="6" height="6" fill="#1b32d1"/>\
<rect x="40.5" y="24.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="48.5" y="24.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="56" y="24" width="6" height="6" fill="#1b32d1"/>\
<rect x="64" y="24" width="6" height="6" fill="#1b32d1"/>\
<rect x="72.5" y="24.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="80" y="24" width="6" height="6" fill="#1b32d1"/>\
<rect x="88" y="24" width="6" height="6" fill="#1b32d1"/>\
<rect x="96.5" y="24.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="104.5" y="24.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="112.5" y="24.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="120.5" y="24.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="128" y="24" width="6" height="6" fill="#1b32d1"/>\
<rect x="136" y="24" width="6" height="6" fill="#1b32d1"/>\
<rect x="144" y="24" width="6" height="6" fill="#1b32d1"/>\
<rect x="152.5" y="24.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="0.5" y="32.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="8.5" y="32.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="16.5" y="32.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="24.5" y="32.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="32.5" y="32.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="40.5" y="32.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="48" y="32" width="6" height="6" fill="#1b32d1"/>\
<rect x="56" y="32" width="6" height="6" fill="#1b32d1"/>\
<rect x="64.5" y="32.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="72" y="32" width="6" height="6" fill="#1b32d1"/>\
<rect x="80" y="32" width="6" height="6" fill="#1b32d1"/>\
<rect x="88" y="32" width="6" height="6" fill="#1b32d1"/>\
<rect x="96.5" y="32.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="104" y="32" width="6" height="6" fill="#1b32d1"/>\
<rect x="112" y="32" width="6" height="6" fill="#1b32d1"/>\
<rect x="120.5" y="32.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="128" y="32" width="6" height="6" fill="#1b32d1"/>\
<rect x="136" y="32" width="6" height="6" fill="#1b32d1"/>\
<rect x="144" y="32" width="6" height="6" fill="#1b32d1"/>\
<rect x="152" y="32" width="6" height="6" fill="#1b32d1"/>\
<rect x="0.5" y="40.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="8.5" y="40.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="16.5" y="40.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="24.5" y="40.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="32" y="40" width="6" height="6" fill="#1b32d1"/>\
<rect x="40" y="40" width="6" height="6" fill="#1b32d1"/>\
<rect x="48" y="40" width="6" height="6" fill="#1b32d1"/>\
<rect x="56.5" y="40.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="64.5" y="40.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="72.5" y="40.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="80" y="40" width="6" height="6" fill="#1b32d1"/>\
<rect x="88.5" y="40.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="96" y="40" width="6" height="6" fill="#1b32d1"/>\
<rect x="104" y="40" width="6" height="6" fill="#1b32d1"/>\
<rect x="112.5" y="40.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="120" y="40" width="6" height="6" fill="#1b32d1"/>\
<rect x="128.5" y="40.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="136.5" y="40.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="144.5" y="40.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="152.5" y="40.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="0" y="48" width="6" height="6" fill="#1b32d1"/>\
<rect x="8.5" y="48.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="16.5" y="48.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="24.5" y="48.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="32" y="48" width="6" height="6" fill="#1b32d1"/>\
<rect x="40.5" y="48.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="48.5" y="48.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="56" y="48" width="6" height="6" fill="#1b32d1"/>\
<rect x="64" y="48" width="6" height="6" fill="#1b32d1"/>\
<rect x="72.5" y="48.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="80.5" y="48.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="88" y="48" width="6" height="6" fill="#1b32d1"/>\
<rect x="96" y="48" width="6" height="6" fill="#1b32d1"/>\
<rect x="104" y="48" width="6" height="6" fill="#1b32d1"/>\
<rect x="112.5" y="48.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="120" y="48" width="6" height="6" fill="#1b32d1"/>\
<rect x="128" y="48" width="6" height="6" fill="#1b32d1"/>\
<rect x="136.5" y="48.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="144.5" y="48.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="152.5" y="48.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="0" y="56" width="6" height="6" fill="#1b32d1"/>\
<rect x="8.5" y="56.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="16" y="56" width="6" height="6" fill="#1b32d1"/>\
<rect x="24.5" y="56.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="32" y="56" width="6" height="6" fill="#1b32d1"/>\
<rect x="40" y="56" width="6" height="6" fill="#1b32d1"/>\
<rect x="48.5" y="56.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="56" y="56" width="6" height="6" fill="#1b32d1"/>\
<rect x="64" y="56" width="6" height="6" fill="#1b32d1"/>\
<rect x="72" y="56" width="6" height="6" fill="#1b32d1"/>\
<rect x="80" y="56" width="6" height="6" fill="#1b32d1"/>\
<rect x="88.5" y="56.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="96.5" y="56.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="104.5" y="56.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="112" y="56" width="6" height="6" fill="#1b32d1"/>\
<rect x="120" y="56" width="6" height="6" fill="#1b32d1"/>\
<rect x="128.5" y="56.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="136.5" y="56.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="144" y="56" width="6" height="6" fill="#1b32d1"/>\
<rect x="152" y="56" width="6" height="6" fill="#1b32d1"/>\
<rect x="0.5" y="64.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="8" y="64" width="6" height="6" fill="#1b32d1"/>\
<rect x="16.5" y="64.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="24.5" y="64.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="32.5" y="64.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="40" y="64" width="6" height="6" fill="#1b32d1"/>\
<rect x="48.5" y="64.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="56.5" y="64.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="64.5" y="64.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="72" y="64" width="6" height="6" fill="#1b32d1"/>\
<rect x="80.5" y="64.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="88" y="64" width="6" height="6" fill="#1b32d1"/>\
<rect x="96.5" y="64.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="104" y="64" width="6" height="6" fill="#1b32d1"/>\
<rect x="112" y="64" width="6" height="6" fill="#1b32d1"/>\
<rect x="120" y="64" width="6" height="6" fill="#1b32d1"/>\
<rect x="128" y="64" width="6" height="6" fill="#1b32d1"/>\
<rect x="136.5" y="64.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="144.5" y="64.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="152" y="64" width="6" height="6" fill="#1b32d1"/>\
<rect x="0" y="72" width="6" height="6" fill="#1b32d1"/>\
<rect x="8" y="72" width="6" height="6" fill="#1b32d1"/>\
<rect x="16" y="72" width="6" height="6" fill="#1b32d1"/>\
<rect x="24" y="72" width="6" height="6" fill="#1b32d1"/>\
<rect x="32.5" y="72.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="40.5" y="72.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="48.5" y="72.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="56" y="72" width="6" height="6" fill="#1b32d1"/>\
<rect x="64" y="72" width="6" height="6" fill="#1b32d1"/>\
<rect x="72" y="72" width="6" height="6" fill="#1b32d1"/>\
<rect x="80.5" y="72.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="88.5" y="72.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="96.5" y="72.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="104" y="72" width="6" height="6" fill="#1b32d1"/>\
<rect x="112" y="72" width="6" height="6" fill="#1b32d1"/>\
<rect x="120" y="72" width="6" height="6" fill="#1b32d1"/>\
<rect x="128.5" y="72.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="136.5" y="72.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="144.5" y="72.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="152.5" y="72.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="0.5" y="80.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="8" y="80" width="6" height="6" fill="#1b32d1"/>\
<rect x="16" y="80" width="6" height="6" fill="#1b32d1"/>\
<rect x="24" y="80" width="6" height="6" fill="#1b32d1"/>\
<rect x="32" y="80" width="6" height="6" fill="#1b32d1"/>\
<rect x="40" y="80" width="6" height="6" fill="#1b32d1"/>\
<rect x="48" y="80" width="6" height="6" fill="#1b32d1"/>\
<rect x="56" y="80" width="6" height="6" fill="#1b32d1"/>\
<rect x="64.5" y="80.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="72" y="80" width="6" height="6" fill="#1b32d1"/>\
<rect x="80" y="80" width="6" height="6" fill="#1b32d1"/>\
<rect x="88.5" y="80.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="96" y="80" width="6" height="6" fill="#1b32d1"/>\
<rect x="104" y="80" width="6" height="6" fill="#1b32d1"/>\
<rect x="112" y="80" width="6" height="6" fill="#1b32d1"/>\
<rect x="120.5" y="80.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="128" y="80" width="6" height="6" fill="#1b32d1"/>\
<rect x="136.5" y="80.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="144.5" y="80.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="152" y="80" width="6" height="6" fill="#1b32d1"/>\
<rect x="0.5" y="88.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="8.5" y="88.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="16.5" y="88.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="24.5" y="88.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="32.5" y="88.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="40" y="88" width="6" height="6" fill="#1b32d1"/>\
<rect x="48.5" y="88.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="56" y="88" width="6" height="6" fill="#1b32d1"/>\
<rect x="64" y="88" width="6" height="6" fill="#1b32d1"/>\
<rect x="72.5" y="88.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="80.5" y="88.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="88.5" y="88.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="96.5" y="88.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="104" y="88" width="6" height="6" fill="#1b32d1"/>\
<rect x="112" y="88" width="6" height="6" fill="#1b32d1"/>\
<rect x="120.5" y="88.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="128" y="88" width="6" height="6" fill="#1b32d1"/>\
<rect x="136.5" y="88.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="144.5" y="88.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="152" y="88" width="6" height="6" fill="#1b32d1"/>\
<rect x="0" y="96" width="6" height="6" fill="#1b32d1"/>\
<rect x="8.5" y="96.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="16" y="96" width="6" height="6" fill="#1b32d1"/>\
<rect x="24.5" y="96.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="32.5" y="96.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="40.5" y="96.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="48.5" y="96.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="56" y="96" width="6" height="6" fill="#1b32d1"/>\
<rect x="64" y="96" width="6" height="6" fill="#1b32d1"/>\
<rect x="72" y="96" width="6" height="6" fill="#1b32d1"/>\
<rect x="80" y="96" width="6" height="6" fill="#1b32d1"/>\
<rect x="88.5" y="96.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="96" y="96" width="6" height="6" fill="#1b32d1"/>\
<rect x="104.5" y="96.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="112" y="96" width="6" height="6" fill="#1b32d1"/>\
<rect x="120.5" y="96.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="128" y="96" width="6" height="6" fill="#1b32d1"/>\
<rect x="136" y="96" width="6" height="6" fill="#1b32d1"/>\
<rect x="144" y="96" width="6" height="6" fill="#1b32d1"/>\
<rect x="152.5" y="96.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="0.5" y="104.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="8.5" y="104.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="16.5" y="104.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="24.5" y="104.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="32" y="104" width="6" height="6" fill="#1b32d1"/>\
<rect x="40" y="104" width="6" height="6" fill="#1b32d1"/>\
<rect x="48" y="104" width="6" height="6" fill="#1b32d1"/>\
<rect x="56.5" y="104.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="64" y="104" width="6" height="6" fill="#1b32d1"/>\
<rect x="72.5" y="104.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="80.5" y="104.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="88.5" y="104.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="96.5" y="104.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="104" y="104" width="6" height="6" fill="#1b32d1"/>\
<rect x="112.5" y="104.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="120" y="104" width="6" height="6" fill="#1b32d1"/>\
<rect x="128" y="104" width="6" height="6" fill="#1b32d1"/>\
<rect x="136.5" y="104.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="144.5" y="104.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="152" y="104" width="6" height="6" fill="#1b32d1"/>\
<rect x="0" y="112" width="6" height="6" fill="#1b32d1"/>\
<rect x="8" y="112" width="6" height="6" fill="#1b32d1"/>\
<rect x="16" y="112" width="6" height="6" fill="#1b32d1"/>\
<rect x="24.5" y="112.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="32" y="112" width="6" height="6" fill="#1b32d1"/>\
<rect x="40.5" y="112.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="48" y="112" width="6" height="6" fill="#1b32d1"/>\
<rect x="56.5" y="112.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="64" y="112" width="6" height="6" fill="#1b32d1"/>\
<rect x="72.5" y="112.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="80.5" y="112.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="88" y="112" width="6" height="6" fill="#1b32d1"/>\
<rect x="96.5" y="112.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="104" y="112" width="6" height="6" fill="#1b32d1"/>\
<rect x="112.5" y="112.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="120.5" y="112.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="128" y="112" width="6" height="6" fill="#1b32d1"/>\
<rect x="136" y="112" width="6" height="6" fill="#1b32d1"/>\
<rect x="144.5" y="112.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<rect x="152.5" y="112.5" width="5" height="5" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
</svg>\
</div>\
<div class="a4">\
<div class="a34">151</div>\
<div class="a35">of 300 riders</div>\
</div>\
</div>\
<div class="a11">Finn appealed his pause and 151 of the 300 riders ended it.</div>\
</div>\
`,
];

/** The small drawing of each of the 3 kits. */
export const ART_KITS: string[] = [
`\
<div class="a36">\
<div class="a37">\
<svg class="a20" data-logo width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="22" height="22" rx="8" fill="#fcefdf"/>\
<text x="11" y="11" text-anchor="middle" dominant-baseline="central" font-size="9px" font-weight="600" fill="#31333f">R</text>\
</svg>\
<div class="a38">\
</div>\
</div>\
<div class="a37">\
<svg class="a20" data-logo width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="22" height="22" rx="8" fill="#e8eefb"/>\
<text x="11" y="11" text-anchor="middle" dominant-baseline="central" font-size="9px" font-weight="600" fill="#31333f">O</text>\
</svg>\
<div class="a39">\
</div>\
</div>\
<div class="a37">\
<svg class="a20" data-logo width="22" height="22" viewBox="0 0 22 22" aria-hidden="true" focusable="false">\
<rect x="0" y="0" width="22" height="22" rx="8" fill="#f8e8ea"/>\
<text x="11" y="11" text-anchor="middle" dominant-baseline="central" font-size="9px" font-weight="600" fill="#31333f">I</text>\
</svg>\
<div class="a40">\
</div>\
</div>\
</div>\
`,
`\
<div class="a41">\
<div class="a42 bal">Buy a second water pump</div>\
<div>\
<svg class="a17" width="236" height="16" viewBox="0 0 236 16" aria-hidden="true" focusable="false">\
<rect x="0.5" y="0.5" width="15" height="15" fill="#1b32d1"/>\
<text x="8" y="8.5" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-family="Source Code Pro, monospace" fill="#ffffff">1</text>\
<rect x="20.5" y="0.5" width="15" height="15" fill="#1b32d1"/>\
<text x="28" y="8.5" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-family="Source Code Pro, monospace" fill="#ffffff">2</text>\
<rect x="40.5" y="0.5" width="15" height="15" fill="#1b32d1"/>\
<text x="48" y="8.5" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-family="Source Code Pro, monospace" fill="#ffffff">3</text>\
<rect x="60.5" y="0.5" width="15" height="15" fill="#1b32d1"/>\
<text x="68" y="8.5" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-family="Source Code Pro, monospace" fill="#ffffff">4</text>\
<rect x="80.5" y="0.5" width="15" height="15" fill="#1b32d1"/>\
<text x="88" y="8.5" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-family="Source Code Pro, monospace" fill="#ffffff">5</text>\
<rect x="100.5" y="0.5" width="15" height="15" fill="#1b32d1"/>\
<text x="108" y="8.5" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-family="Source Code Pro, monospace" fill="#ffffff">6</text>\
<rect x="120.5" y="0.5" width="15" height="15" fill="#1b32d1"/>\
<text x="128" y="8.5" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-family="Source Code Pro, monospace" fill="#ffffff">7</text>\
<rect x="140.5" y="0.5" width="15" height="15" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<text x="148" y="8.5" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-family="Source Code Pro, monospace" fill="#5a5d6a">8</text>\
<rect x="160.5" y="0.5" width="15" height="15" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<text x="168" y="8.5" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-family="Source Code Pro, monospace" fill="#5a5d6a">9</text>\
<rect x="180.5" y="0.5" width="15" height="15" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<text x="188" y="8.5" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-family="Source Code Pro, monospace" fill="#5a5d6a">10</text>\
<rect x="200.5" y="0.5" width="15" height="15" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<text x="208" y="8.5" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-family="Source Code Pro, monospace" fill="#5a5d6a">11</text>\
<rect x="220.5" y="0.5" width="15" height="15" fill="#ffffff" stroke="#8b8e98" stroke-width="1"/>\
<text x="228" y="8.5" text-anchor="middle" dominant-baseline="central" font-size="9.5" font-family="Source Code Pro, monospace" fill="#5a5d6a">12</text>\
</svg>\
</div>\
<div class="a43">7 of 12 signed</div>\
</div>\
`,
`\
<div class="a44">\
<div class="a45">\
<div class="a46 bal">The constitution</div>\
<div class="a47">\
</div>\
<div class="a48">\
</div>\
<div class="a49">\
</div>\
</div>\
</div>\
`,
];

/** The drawing of protocol0 and its apps: with labels on a wide screen, without labels on a phone. */
export const DRAWING_WIDE = `\
<svg class="drawing drawing-wide" width="1000" height="712" viewBox="0 0 1000 712" role="img" aria-label="Pubstad, the tiny example and your app stand as blocks on protocol0">\
<polygon points="12.9,268.0 761.2,700.0 761.2,676.6 12.9,244.6" fill="#c9d1f5" stroke="#a9b4ee" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<polygon points="948.2,592.0 761.2,700.0 761.2,676.6 948.2,568.6" fill="#b3bff0" stroke="#a9b4ee" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<polygon points="200.0,136.6 948.2,568.6 761.2,676.6 12.9,244.6" fill="#e8ecfc" stroke="#a9b4ee" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<g transform="matrix(0.7794 0.4500 -0.7794 0.4500 200.0 136.6)">\
<rect x="24" y="200" width="30" height="30" fill="#1b32d1">\
</rect>\
<text data-skip x="39" y="221" text-anchor="middle" font-family="Source Code Pro, ui-monospace, Menlo, Consolas, monospace" font-weight="500" font-size="15" fill="#ffffff">p0</text>\
<text data-skip x="66" y="225" font-family="Source Code Pro, ui-monospace, Menlo, Consolas, monospace" font-weight="500" font-size="26" fill="#31333f">protocol0</text>\
</g>\
<polygon points="79.2,242.4 250.7,341.4 250.7,269.4 79.2,170.3" fill="#eef0f4" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<polygon points="367.6,273.9 250.7,341.4 250.7,269.4 367.6,201.8" fill="#e2e5eb" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<polygon points="196.1,102.8 367.6,201.8 250.7,269.4 79.2,170.3" fill="#ffffff" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<g transform="matrix(0.7794 0.4500 -0.7794 0.4500 196.1 102.8)">\
<rect x="22" y="42" width="18" height="18" fill="#1b32d1">\
</rect>\
<rect x="45" y="42" width="18" height="18" fill="#1b32d1">\
</rect>\
<rect x="68" y="42" width="18" height="18" fill="#1b32d1">\
</rect>\
<rect x="22" y="65" width="18" height="18" fill="#1b32d1">\
</rect>\
<rect x="45" y="65" width="18" height="18" fill="#1b32d1">\
</rect>\
<rect x="68" y="65" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4">\
</rect>\
<rect x="22" y="88" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4">\
</rect>\
<rect x="45" y="88" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4">\
</rect>\
<rect x="68" y="88" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4">\
</rect>\
<text data-skip x="22" y="138" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-weight="700" font-size="26" fill="#31333f">Pubstad</text>\
</g>\
<polygon points="336.4,390.9 507.9,489.9 507.9,417.9 336.4,318.9" fill="#eef0f4" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<polygon points="624.8,422.4 507.9,489.9 507.9,417.9 624.8,350.4" fill="#e2e5eb" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<polygon points="453.3,251.4 624.8,350.4 507.9,417.9 336.4,318.9" fill="#ffffff" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<g transform="matrix(0.7794 0.4500 -0.7794 0.4500 453.3 251.4)">\
<rect x="22" y="42" width="66" height="66" fill="#e3f4f1">\
</rect>\
<rect x="25.0" y="45.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="73.0" y="45.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="25.0" y="57.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="73.0" y="57.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="37.0" y="57.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="61.0" y="57.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="49.0" y="57.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="37.0" y="69.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="61.0" y="69.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="37.0" y="81.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="61.0" y="81.0" width="12" height="12" fill="#0f766e">\
</rect>\
<text data-skip x="22" y="138" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-weight="700" font-size="26" fill="#31333f">Tiny example</text>\
</g>\
<polygon points="593.6,539.4 765.1,638.4 765.1,566.4 593.6,467.4" fill="rgba(255,255,255,0.4)" stroke="#5a5d6a" stroke-width="1" stroke-dasharray="5 4" stroke-linejoin="round">\
</polygon>\
<polygon points="882.0,570.9 765.1,638.4 765.1,566.4 882.0,498.9" fill="rgba(255,255,255,0.4)" stroke="#5a5d6a" stroke-width="1" stroke-dasharray="5 4" stroke-linejoin="round">\
</polygon>\
<polygon points="710.5,399.9 882.0,498.9 765.1,566.4 593.6,467.4" fill="rgba(255,255,255,0.6)" stroke="#5a5d6a" stroke-width="1" stroke-dasharray="5 4" stroke-linejoin="round">\
</polygon>\
<g transform="matrix(0.7794 0.4500 -0.7794 0.4500 710.5 399.9)">\
<rect x="22" y="42" width="66" height="66" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-dasharray="5 4">\
</rect>\
<path d="M55 60v30M40 75h30" stroke="#5a5d6a" stroke-width="2">\
</path>\
<text data-skip x="22" y="138" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-weight="700" font-size="26" fill="#31333f">Your app</text>\
</g>\
<g data-skip>\
<line x1="223.4" y1="84" x2="223.4" y2="186.1" stroke="#5a5d6a" stroke-width="1">\
</line>\
<circle cx="223.4" cy="186.1" r="3" fill="#31333f">\
</circle>\
<text data-skip x="222.4" y="22" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="15.5" font-weight="700" fill="#31333f">Pubstad</text>\
<text data-skip x="222.4" y="44" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">This desktop app gives a</text>\
<text data-skip x="222.4" y="63" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">community talk, decide and keep.</text>\
<line x1="480.6" y1="84" x2="480.6" y2="334.6" stroke="#5a5d6a" stroke-width="1">\
</line>\
<circle cx="480.6" cy="334.6" r="3" fill="#31333f">\
</circle>\
<text data-skip x="479.6" y="22" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="15.5" font-weight="700" fill="#31333f">Tiny example</text>\
<text data-skip x="479.6" y="44" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">This small program shows another</text>\
<text data-skip x="479.6" y="63" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">maker how to build on protocol0.</text>\
<line x1="737.8" y1="84" x2="737.8" y2="483.1" stroke="#5a5d6a" stroke-width="1">\
</line>\
<circle cx="737.8" cy="483.1" r="3" fill="#31333f">\
</circle>\
<text data-skip x="736.8" y="22" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="15.5" font-weight="700" fill="#31333f">Your app</text>\
<text data-skip x="736.8" y="44" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">Any maker can build an app</text>\
<text data-skip x="736.8" y="63" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">on protocol0 without asking us.</text>\
<line x1="24.6" y1="84" x2="24.6" y2="246.9" stroke="#5a5d6a" stroke-width="1">\
</line>\
<circle cx="24.6" cy="246.9" r="3" fill="#31333f">\
</circle>\
<text data-skip x="23.6" y="22" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="15.5" font-weight="700" fill="#31333f">protocol0</text>\
<text data-skip x="23.6" y="44" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">Every app above runs on</text>\
<text data-skip x="23.6" y="63" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-size="13.5" fill="#5a5d6a">the same open protocol.</text>\
</g>\
</svg>\
`;
export const DRAWING_NARROW = `\
<svg class="drawing drawing-narrow" width="342" height="238" viewBox="0 0 342 238" role="img" aria-label="Pubstad, the tiny example and your app stand as blocks on protocol0">\
<polygon points="2.1,70.1 272.2,226.1 272.2,217.7 2.1,61.7" fill="#c9d1f5" stroke="#a9b4ee" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<polygon points="339.8,187.1 272.2,226.1 272.2,217.7 339.8,178.7" fill="#b3bff0" stroke="#a9b4ee" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<polygon points="69.6,22.7 339.8,178.7 272.2,217.7 2.1,61.7" fill="#e8ecfc" stroke="#a9b4ee" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<g transform="matrix(0.2815 0.1625 -0.2815 0.1625 69.6 22.7)">\
<rect x="24" y="200" width="30" height="30" fill="#1b32d1">\
</rect>\
<text data-skip x="39" y="221" text-anchor="middle" font-family="Source Code Pro, ui-monospace, Menlo, Consolas, monospace" font-weight="500" font-size="15" fill="#ffffff">p0</text>\
<text data-skip x="66" y="225" font-family="Source Code Pro, ui-monospace, Menlo, Consolas, monospace" font-weight="500" font-size="32" fill="#31333f">protocol0</text>\
</g>\
<polygon points="26.0,60.8 87.9,96.6 87.9,70.6 26.0,34.8" fill="#eef0f4" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<polygon points="130.1,72.2 87.9,96.6 87.9,70.6 130.1,46.2" fill="#e2e5eb" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<polygon points="68.2,10.5 130.1,46.2 87.9,70.6 26.0,34.8" fill="#ffffff" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<g transform="matrix(0.2815 0.1625 -0.2815 0.1625 68.2 10.5)">\
<rect x="22" y="42" width="18" height="18" fill="#1b32d1">\
</rect>\
<rect x="45" y="42" width="18" height="18" fill="#1b32d1">\
</rect>\
<rect x="68" y="42" width="18" height="18" fill="#1b32d1">\
</rect>\
<rect x="22" y="65" width="18" height="18" fill="#1b32d1">\
</rect>\
<rect x="45" y="65" width="18" height="18" fill="#1b32d1">\
</rect>\
<rect x="68" y="65" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4">\
</rect>\
<rect x="22" y="88" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4">\
</rect>\
<rect x="45" y="88" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4">\
</rect>\
<rect x="68" y="88" width="17" height="17" fill="#ffffff" stroke="#8b8e98" stroke-width="1.4">\
</rect>\
<text data-skip x="22" y="138" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-weight="700" font-size="32" fill="#31333f">Pubstad</text>\
</g>\
<polygon points="118.9,114.5 180.8,150.2 180.8,124.2 118.9,88.5" fill="#eef0f4" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<polygon points="223.0,125.8 180.8,150.2 180.8,124.2 223.0,99.8" fill="#e2e5eb" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<polygon points="161.1,64.1 223.0,99.8 180.8,124.2 118.9,88.5" fill="#ffffff" stroke="#b8bcc6" stroke-width="1" stroke-linejoin="round">\
</polygon>\
<g transform="matrix(0.2815 0.1625 -0.2815 0.1625 161.1 64.1)">\
<rect x="22" y="42" width="66" height="66" fill="#e3f4f1">\
</rect>\
<rect x="25.0" y="45.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="73.0" y="45.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="25.0" y="57.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="73.0" y="57.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="37.0" y="57.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="61.0" y="57.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="49.0" y="57.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="37.0" y="69.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="61.0" y="69.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="37.0" y="81.0" width="12" height="12" fill="#0f766e">\
</rect>\
<rect x="61.0" y="81.0" width="12" height="12" fill="#0f766e">\
</rect>\
<text data-skip x="22" y="138" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-weight="700" font-size="32" fill="#31333f">Tiny example</text>\
</g>\
<polygon points="211.7,168.1 273.7,203.8 273.7,177.8 211.7,142.1" fill="rgba(255,255,255,0.4)" stroke="#5a5d6a" stroke-width="1" stroke-dasharray="5 4" stroke-linejoin="round">\
</polygon>\
<polygon points="315.9,179.5 273.7,203.8 273.7,177.8 315.9,153.5" fill="rgba(255,255,255,0.4)" stroke="#5a5d6a" stroke-width="1" stroke-dasharray="5 4" stroke-linejoin="round">\
</polygon>\
<polygon points="253.9,117.7 315.9,153.5 273.7,177.8 211.7,142.1" fill="rgba(255,255,255,0.6)" stroke="#5a5d6a" stroke-width="1" stroke-dasharray="5 4" stroke-linejoin="round">\
</polygon>\
<g transform="matrix(0.2815 0.1625 -0.2815 0.1625 253.9 117.7)">\
<rect x="22" y="42" width="66" height="66" fill="none" stroke="#5a5d6a" stroke-width="1.6" stroke-dasharray="5 4">\
</rect>\
<path d="M55 60v30M40 75h30" stroke="#5a5d6a" stroke-width="2">\
</path>\
<text data-skip x="22" y="138" font-family="'Source Sans 3', -apple-system, BlinkMacSystemFont, Segoe UI, sans-serif" font-weight="700" font-size="32" fill="#31333f">Your app</text>\
</g>\
</svg>\
`;
