# Changelog

## 0.19.0

- Applications using `@motionhub/cli/hub` can pass a final `{fetch}` to `index(base)`, `getMotion(id, out, base, rows)` and `restore(root, base)` for public catalogue and package requests. Omit it to use the runtime's fetch. Private downloads still use the CLI's signed-in connection.

## 0.18.0

Breaking change. motionhub.dev no longer hosts Artifacts; a film made with OpenMotionStudio is played on the web from openmotion.studio.

- `artifact upload` is gone, and with it every Artifact page and link on motionhub.dev.
- The credential `login` keeps is `~/.motionhub/token` (`~/.motionhub/artifact-token` before), and the variable that names another site is `MOTIONHUB_ORIGIN` (`MOTIONHUB_ARTIFACT_ORIGIN` before). Run `motionhub login` once again, and delete `~/.motionhub/artifact-token`.

## 0.17.0

- A reel may be portrait, for a motion made for phones: `export const reel = {seconds, width: 1080, height: 1920}`. `check` and `publish` refuse any other size than 1920×1080 or 1080×1920, and a poster whose shape is not its reel's. The index gives each reel's `aspect`, `16:9` or `9:16`, and a portrait reel is rendered to a 1080×1920 video.
- The reel player is transparent in a frame, so the page behind it shows at the sides of a reel of another shape than the frame's; on its own, rendering, or full screen it stays black.

## 0.16.0

- `artifact upload` takes a film made with OpenMotionStudio: the folder `oms player <project> --out <folder>` writes, or it as a ZIP, up to 20 MiB (8 MiB before). motionhub.dev refuses any other page or file.

## 0.15.0

- `check` and `publish` accept the voices `@motionhub/runtime` 0.10.0 adds to `react/sound.json`. A `synth` is refused when a setting is outside the runtime's limits or one it does not have. A `sample` must name a file in `react/sounds/`. That file must be a 16-bit PCM WAV of at most 2 s and 120 KB, at most 300 KB and 12 files together, and `CREDITS.md` must name it. Earlier versions refuse a motion that uses either voice.

## 0.14.0

- `check` and `publish` accept the sounds `@motionhub/runtime` 0.9.0 adds: the voices `buzz`, `ratchet` and `pop` in `react/sound.json`, and `clap` and `shaker` in its bed's `kit`. A reel's cues may carry `pitch` (semitones) and `gain`. Earlier versions refuse a motion that uses them.

## 0.13.0

- The motion index can carry `aliases` from a retired canonical id to its current id. `get <old-id>` follows the alias, reports the move and records the canonical id and package. Restoring an existing old lockfile still uses its recorded old URL, version and SHA-256.

## 0.12.0

- `status` shows your shares waiting to be submitted, submission history, open pull requests, both required checks, the reviewer workflow, the latest review decision and concrete reviewer feedback. `status <id>` selects one motion, `status --pr <number>` reads a pull request after it closes too, and `--json` returns the records for tools. It uses the same motionhub.dev login as `publish`, with no GitHub token.

## 0.11.0

Breaking change. A motion belongs to a motionhub account, and its author is named by a handle (`motion/0.7`).

- The format is `motion/0.7`: an author is `{"name", "handle"}` and `scope` is a handle on the hub that holds the motion. A motion at `motion/0.6` or earlier is read as before, its `github` read as the handle.
- `init` writes a `motion/0.7` motion scoped to the account `motionhub login` signed in, or to `--handle <handle>`. `--github` is removed, and `init` no longer asks `gh`.
- `publish` no longer asks GitHub about an author that is not recorded yet: motionhub.dev records the submitter's account with the pull request. Sign in to motionhub.dev once before publishing a first motion, so the handle is yours.
- `@motionhub/cli/hub` no longer exports `githubAccount` or `githubUser`.
- `share` is now `publish`, and `private push`, `private list` and `private delete` are now `upload`, `list` and `delete`: one word for keeping a motion for yourself, one for making it public. The old names say the new ones and run nothing.
- Signed in with `login`, at a terminal, `publish` lists the files, asks you to certify the DCO, and opens the pull request at once, with no link or code. Without a terminal (an agent), or with a sign-in from before this version, it gives the link as before; `login` again to share from the terminal.
- In the catalogue, only the pull request motionhub.dev opens records an account, and only its submitter's, once. A pull request opened by hand records none. An account id may be one motionhub.dev issues, above any GitHub gives.

## 0.10.0

Breaking change. `motionhub share` submits only through motionhub.dev.

- `share --pr` is removed. It forked `motionhub-dev/motionhub` with the author's own GitHub token and opened a pull request from that fork. Those pull requests fail the `ownership` check, which does not check out fork code. Run `motionhub share <dir>`, open the link, and sign in with GitHub. motionhub's GitHub App opens the pull request from a `share/` branch.
- `share --github` is removed. `motionhub check <dir> --author <login>` runs the checks as that account without uploading.
- `share` still needs no git, `gh` or GitHub token. `--wait` still waits for the pull request.
- `@motionhub/cli/hub` no longer exports `share` or `forkOf`. `shareLink` is the submission.
