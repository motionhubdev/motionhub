# Contributing a motion

Sharing a look means writing it down as a [`MOTION.md`](docs/motion-md.md), with the tokens and components that come with it. In your own project one `MOTION.md` is enough; on motionhub a motion is a whole directory (`hub.directory`).

A motion arrives as a pull request that adds `motions/@<you>/<slug>/` in the [format](SPEC.md). Your motionhub account is your identity here: the motion's `scope` is your handle on motionhub.dev, its id is `@<you>/<slug>`, and `authors` in `motion.json` must contain exactly one author, whose `handle` resolves to the account that submits it. An account made by signing in with GitHub before motionhub.dev gave handles has its GitHub login as its handle, and a motion before `motion/0.7` names its author by `github`. Every motion here has a scope, the maintainers' own included: there are no unscoped, official ids.

## The quick way

With the [motionhub skill](skills/motionhub/SKILL.md) installed:

```sh
npx skills add motionhubdev/motionhub -g
```

ask your agent from the project whose look you want to share:

```text
/motionhub turn this project's look into a motion
```

It runs the steps below for you and asks before it opens the pull request. By hand:

```sh
npx @motionhub/cli init <slug> --handle <you>   # ./motions/<slug>/ with every required file to fill in, scoped to you
npx @motionhub/cli upload motions/<slug>        # optional: keep it for yourself first, with no review
npx @motionhub/cli publish motions/<slug>       # the checks below, then you certify the DCO (or open the link) to open the pull request
```

`publish` needs no git, `gh` or GitHub token, so it works from any machine an agent runs on, a cloud one included. It checks the motion and uploads it to motionhub.dev, then prints a link and a code. Open the link and sign in to motionhub.dev; before your first share, sign in there once, so your handle is yours. Check the motion, type the code your terminal shows, and certify the DCO. motionhub's GitHub App then opens the pull request on your behalf. The App signs the commit, which records your account and DCO sign-off; the app shows as the pull request's author, and the pull request names you. Signed in with `npx @motionhub/cli login`, at your own terminal, `share` asks you instead to check the file list and certify the DCO there, and opens the pull request at once. Add `--wait` to have the command wait (up to 30 minutes) and print the pull request. To change it, share it again: while your pull request for it is open, the new version is added to it. Your page on motionhub.dev (`/you/`) shows it on its motion's row under Motions, with its checks, reviewer feedback and next step, and Withdraw in that row's menu closes it. `npx @motionhub/cli status` gives the same progress on the command line, `status <id>` selects one motion, and `status --pr <number>` includes a closed pull request. A link works for a day. A new motion under your scope can be submitted only by your account; a published one only by its sole author account. Only that account may read the private draft; knowing the link is not enough. Shared this way, a motion holds at most 40 files that are not text (pictures, fonts, sounds).

Never type a share's code on a page you did not open from your own terminal.

Submitting means this command and the page it opens. A fork of this repository, and `publish --pr`, are not a way to open the pull request: the ownership check does not check out fork code, so such a pull request cannot pass.

Never include credential files, private keys or secrets, even inside a tool directory. The CLI and server refuse recognized credential paths and values. Before confirming, inspect the complete file list: opening the PR makes every submitted file public, even if CI later fails or the PR is closed.

## Before you open it

```sh
npx @motionhub/cli check <slug> --author <you>     # or, in a clone of this repository: node tools/check.mjs motions/@<you>/<slug> --author <you>
```

The checker has no dependencies (Node 20 or later). It runs the same rules as the pull request's checks: the format, then the rules below.

Write `MOTION.md` in English if you can, or add an English translation next to it (`MOTION.en.md` when `MOTION.md` is in another language): more people and agents can use it. Neither is required.

## What is accepted

- **Licences.** `license.text`: `CC-BY-4.0` (the default), `CC-BY-SA-4.0` or `CC0-1.0`. `license.code`: `MIT` (the default), `Apache-2.0`, `BSD-2-Clause`, `BSD-3-Clause`, `ISC` or `0BSD`.
- **Fonts.** Open licences only (SIL Open Font License, Apache 2.0, Ubuntu Font Licence), each named in `CREDITS.md`.
- **Assets.** Your own, or CC0, CC BY or OFL, each named in `CREDITS.md` with its source. Public-domain artworks are welcome when `CREDITS.md` says where they come from. Data derived from Arphic's fonts, such as the stroke data in Make Me a Hanzi's `graphics.txt`, is accepted under the Arphic Public License: only what the motion draws, with the licence's full text beside it in `react/assets/` and `CREDITS.md` naming the data, its source, the licence and that file.
- **Size.** At most 1 MB and 300 files for the whole motion, the poster included. Every file and directory is named with letters, digits, `@`, `.`, `_` and `-`, and no two names differ only in case. No video, audio over 500 KB, or build output in the repository.
- **Scope and directory.** A motion has a `scope` (`hub.scope`) and sits in `motions/@<scope>/<slug>/`, named by its id (`hub.slug`).
- **Accounts.** Every handle a motion names, its scope and each author's `handle` (`github` before `motion/0.7`), is recorded once in `accounts/<handle>.json` as `{"login", "id"}`, where `login` is the handle and `id` the account's numeric id on motionhub (`hub.account`). motionhub.dev issues the id: an account that signed in with GitHub before it did so has its GitHub id. Only the pull request motionhub.dev opens records an account, and only its submitter's, once; a pull request opened by hand records none. A record is only ever added, never changed or removed (`hub.accounts`).
- **Built on.** Every motion named in `basedOn` is one in this catalogue (`hub.basedOn`).
- **What it is for.** `motion.json` says in `fit` ([SPEC.md](SPEC.md) §3, What it is for) what the motion is for and, where it helps, what it is not for; both are optional, but the review asks for `for`: it is what search and agents match a film against. A motion drawn over footage says there what footage it needs. `fit.kind` is no longer used; leave it out.
- **Catalogs.** You may propose the catalogs a new motion belongs in, in `catalogs.json` (HUB.md, "Catalogs"); a maintainer reviews every change to it, and sorts a motion you leave out. A catalog names only motions in the catalogue (`hub.catalogs`).
- **Signed commits.** Every commit carries a `Signed-off-by:` line (`git commit -s`), certifying the [Developer Certificate of Origin](https://developercertificate.org): you have the right to contribute what it contains under its licence.

## What makes a good motion

A motion is measured against what it says it is for. There are two rulers, one for a motion that carries many subjects and one for a motion made for one, and a floor under both. The review and the maintainers judge this; the checks only read the format.

**A motion that carries many subjects is measured by breadth.** It carries three unrelated subjects (a business story, a piece of science, a piece of history) without leaning on any of them, and its components cover most of what explanations need: a title, a figure, a comparison, steps, a term defined, a link from one thing to another, a way from one scene to the next. A strong style is welcome; `fit.not` says what it does not suit.

**A motion made for one subject or one form is measured by depth.** It names one subject or one structure in `fit.for` (things in layers, software on a screen, a map, a journey told as levels) and is the best look on motionhub for it. Its components are ones only that subject needs (a cut-away, a cursor, a camera from the globe to a town), and they take the usual ways of explaining that subject. Outside its subject it owes nothing.

**A motion drawn over footage** the maker brings, a person speaking or a screen recording, is measured by breadth over that footage, and `fit.for` says what footage it needs.

**Every motion:**

- **Honest about what it is for.** `fit` matches what the motion can do: one made for a subject does not claim many, and `not` names what it handles badly.
- **More than one film.** It makes films about different things within its range, not one film with the words changed.
- **Whole.** A film can open, explain and close in it, and its parts look like one system.
- **Made with care.** Its type, pace and colour hold up full screen; anything heavy (3D, many layers) says so in `MOTION.md`.
- **Original**, as the next section says.

## Original work

A motion is a look of your own. You may learn from any film or project, and say so in `CREDITS.md`, but you build it anew:

- No brand, logo, trademark, product interface or character of someone else, and no look that would be mistaken for one.
- No copy of another project's code, artwork, fonts or text, whatever its licence, unless that licence allows it and `CREDITS.md` names it.
- An art movement or a painter's manner is fine. A copy of a particular protected artwork is not.

Building on another motion is welcome when its licence allows it (every licence accepted here does): publish yours under your own scope, name it in `basedOn` in `motion.json` ([SPEC.md](SPEC.md) §3, a motion in this catalogue), say in `CREDITS.md` what you took and what you changed, and keep its notices for any code you copied. The motion you built on shows yours, and its creator's page counts it.

A pull request that breaks these is closed. If you hold rights in something here, open an issue and it will be looked at quickly.

## Tool directories

A tool keeps its own files in a directory named after it (SPEC.md §7). Where several people write for one tool, the directory follows that tool's convention here:

- **`react/`**: the motion's components, for any React engine. [SPEC.md](SPEC.md) §12 says what they are: where they sit, what they import, how they colour and set type, and the `meta` each exports. They run unchanged in Remotion through [`@motionhub/remotion`](packages/remotion/README.md) and in HyperFrames through [`@motionhub/hyperframes`](packages/hyperframes/README.md). Each one's `meta.purpose` is checked for every motion (`hub.purpose`), so the site and agents can see what a motion's components cover. A face Google Fonts does not serve goes in `react/fonts/` as WOFF2, cut to the characters the components draw (at most 300 KB each), with `react/fonts/fonts.json` naming each (`[{family, file, weight, style}]`) and `CREDITS.md` its licence (`hub.font`); players and bindings use it before Google Fonts. `react/sound.json` is how its world sounds: `{bpm, root, kit, roles: {land, move, draw, count, cut, out}}`, each role a voice of `@motionhub/runtime/sound` (`hub.sound`): a ready-made one, a `synth` whose settings stay within the runtime's limits (its README), or a `sample`, a recording the motion brings in `react/sounds/` as 16-bit PCM WAV, at most 2 s and 120 KB each and 300 KB and 12 files together, each named in `CREDITS.md` with where it comes from and its licence (your own, CC0 or CC BY). The reel says when with `export const cues = [{at, role, dur, pitch, gain}]` (`pitch` in semitones and `gain` from 0 to 2 are optional, so repeated cues can make a tune and accents). `react/reel.tsx` is the reel the motion's page plays live (HUB.md, "Reels"): a default export that composes the components by `useTime()`, with `Sequence`, `interpolate` and `Easing` from the runtime, and `export const reel = {seconds}`, at most 30. A reel is 1920×1080; a motion made for phones gives `width: 1080, height: 1920`, and its poster is portrait too (HUB.md, "Reels").
- **`remotion/`**: only what `react/` and `@motionhub/remotion` do not already give a Remotion project (a component that needs `@remotion/*`, say), imported from the motion's `remotion/` (`../motions/<id>/remotion` in a project), with a `README.md` saying what each piece is for and its props. Components there follow the same rules, and faces may be bundled under `remotion/fonts/` with their licence text.

A convention for another tool is added here when its first motion arrives.

## Code in a tool directory

Code under a tool directory runs in other people's browsers and render machines, so the checks refuse code that:

- reaches the network (`fetch`, `XMLHttpRequest`, `WebSocket`, `EventSource`, `navigator.sendBeacon`);
- evaluates text as code (`eval`, `new Function`, a string passed to `setTimeout` or `setInterval`) or imports at run time (`import(…)`);
- reads or writes cookies or storage (`document.cookie`, `localStorage`, `sessionStorage`, `indexedDB`).

A tool may add rules of its own for its directory.

## Review

1. The checks run on every pull request and post the result: `check` (the format, the tests and the builds) and `ownership` (your account, your motion's authors, the sign-off), which is always judged by the main branch's rules, whatever the pull request changes.
2. When enabled, once both are green, the OpenCode + configured LLM reviewer reads the motion for originality, safety and whether `MOTION.md` lets someone make a film in it, following [REVIEW.md](REVIEW.md). It leaves one review with its findings. For an established submitter it can approve only when every content, image and security gate passes; its setup and limits are in [.github/opencode/README.md](.github/opencode/README.md). It never runs the submission's code, requests changes or merges.
3. A maintainer merges, or, for an established submitter, the dedicated merge App merges when `OPENCODE_AUTO_MERGE` is enabled and every live approval and merge gate holds. A first-time contributor's pull request always waits for a person. Automatic merging uses a separate App and ruleset exemption; it does not disable code-owner review for anyone else.

## Changing a published motion

Only a motion's sole author may change it. The checks compare the submitter's numeric account id with the sole author on main, and require the updated author's id to remain the same. A rename is allowed through the immutable account mappings; replacing or adding an author is not. Credit help in CREDITS.md without granting permission. To build on someone else's motion, publish your own under your scope and credit theirs, by its id, in `CREDITS.md`.

The checks compare accounts, not handles: the account's numeric id, recorded in `accounts/`, which never changes. So if your handle changes, you keep your motions and your scope. Change them as the new handle, and publish new motions under the old scope or the new one. The pull request motionhub.dev opens records the new handle the first time you share as it. Whoever later takes your old handle gets neither. An ordinary handle rename does not move a motion's id: `@<old-handle>/<slug>` stays where it is, and your creator page shows your handle now.

A deliberate canonical scope migration is different from a rename. A maintainer moves the motions to their new ids with higher versions and records every retired id in `aliases.json` (`tools/migrate-scope.mjs` performs the mechanical migration). Historical packages and account records never change; aliases send old pages and explicit CLI gets to the canonical motion, while an old lockfile still restores its recorded historical package.

Signed in on motionhub.dev, [your page](https://motionhub.dev/you/) lists the motions you may change, one row each with what is on its way (an upload waiting to be submitted, a pull request and what it is waiting for, a private copy), and gives the prompt or commands for a new version.

A change carries a higher `version` than the published one, since a published version never changes ([SPEC.md](SPEC.md) §9). The newest version replaces the previous one in its directory; published packages of earlier versions stay where they are ([HUB.md](HUB.md)).

## Retiring a motion

Its sole author asks, by an issue (your page opens it), and a maintainer takes its directory out. Its page and its place in the catalogue go; every published package stays at its URL, so films and projects that use it keep working. A motion that others name in `basedOn` stays until they stop naming it, since the checks refuse a `basedOn` that is not in the catalogue.
