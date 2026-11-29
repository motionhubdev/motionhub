#!/usr/bin/env node
// The motionhub command, published as @motionhub/cli: check motions against the format and the hub's rules
// (tools/check.mjs, the same checks a pull request runs); search, get, start and publish them (tools/hub.mjs); upload
// your own, for you alone (tools/private-cli.mjs).
//
//   motionhub check [dir or MOTION.md ...] [--format-only] [--author <handle>] [--author-id <account-id>] [--was <motion.json>]
//   motionhub search [words ...]
//   motionhub get [<id>] [--out <dir>] [--private]
//   motionhub init <slug> [--handle <handle>]
//   motionhub tokens [MOTION.md] [--out <file>]
//   motionhub upload <dir> | list | delete <id>[@<version>]
//   motionhub publish <dir> [--wait]
//   motionhub status [<@scope/slug>] [--pr <number>] [--json]

import {artifactCli} from '../tools/artifact-cli.mjs';
import {readFileSync} from 'node:fs';
import {main as check} from '../tools/check.mjs';
import {main as hub} from '../tools/hub.mjs';
import {privateCli} from '../tools/private-cli.mjs';
import {statusCli} from '../tools/status-cli.mjs';

const USAGE = `usage: motionhub check [dir or MOTION.md ...] [--format-only] [--author <handle>] [--author-id <account-id>] [--was <motion.json>]
       motionhub search [words ...]
       motionhub login | whoami | logout
       motionhub artifact upload <index.html|site.zip|directory> [--id <artifact-id>] [--title <name>]
       motionhub get [<id>] [--out <dir>] [--private]
       motionhub init <slug> [--handle <handle>]
       motionhub tokens [MOTION.md] [--out <file>]
       motionhub upload <dir> | motionhub list | motionhub delete <id>[@<version>]
       motionhub publish <dir> [--wait]
       motionhub status [<@scope/slug>] [--pr <number>] [--json]

check   a motion against the motion format (https://github.com/motionhubdev/motionhub/blob/main/SPEC.md) and motionhub's
        rules; with no directory, the current directory when it is a motion, else every motion under ./motions/
search  motionhub.dev's motions that have every word
get     the newest version of a motion (@motionhub/lab-notebook) into ./motions/<id>/, checked against its SHA-256 and
        recorded in ./motions.lock.json (with --out, into that directory, unrecorded); with no id, every motion the lock
        records, at its version: one missing is taken, one there is checked to be the copy as published. With
        --private, one you uploaded, signed in
init    a new motion @<you>/<slug> in ./motions/<slug>/, every required file but the poster, to fill in, under the
        handle motionhub login signed in (or --handle)
tokens  a motion in one file's tokens as tokens.json, to standard output or --out; with no file, the project's
        (./MOTION.md, else ./motion/MOTION.md)
upload  a motion of your own to motionhub.dev for you alone, signed in with motionhub login: checked against the
        format and kept as a version, which never changes once kept; get <id> --private takes it into any project.
        list shows what you uploaded, delete removes a version or a motion
publish a motion for everyone: the checks its pull request will run, against what is published, then uploaded to
        motionhub.dev and reviewed. Signed in with motionhub login, at a terminal, it lists the files and asks you to
        certify the DCO, then opens the pull request at once; otherwise open the link it prints, sign in and type its
        code. motionhub's GitHub App opens the pull request from a share/ branch (no git, gh or token needed; --wait
        waits for it). This is the only way to submit; --pr and a fork are refused
status  your submissions and their review progress: required checks, reviewer feedback and what happens next. With an
        id, the newest share for that motion; with --pr, one pull request including after it closes; --json for tools`;

const [command, ...args] = process.argv.slice(2);
try {
  if (command === 'check') process.exitCode = await check(args);
  else if (['login', 'whoami', 'logout', 'artifact'].includes(command)) await artifactCli(command, args);
  else if (['search', 'get', 'init', 'tokens', 'publish'].includes(command)) process.exitCode = await hub(command, args);
  else if (['upload', 'list', 'delete'].includes(command)) process.exitCode = await privateCli(command, args);
  else if (command === 'status') process.exitCode = await statusCli(args);
  // renamed in 0.11.0: said once, never run under the old name
  else if (command === 'share' || command === 'private') { console.error(`motionhub ${command} is now ${command === 'share' ? 'motionhub publish <dir>' : 'motionhub upload <dir>, motionhub list and motionhub delete <id>'}`); process.exitCode = 2; }
  else if (command === '--version' || command === '-v') console.log(JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8')).version);
  else { console.log(USAGE); process.exitCode = command && command !== '--help' && command !== '-h' ? 2 : 0; }
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
}
