// Signing the command line in (tools/auth-cli.mjs): where its credential is kept, and that Artifacts are gone.
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {mkdtemp, mkdir, writeFile, rm, access} from 'node:fs/promises';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {fileURLToPath} from 'node:url';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';

const run = promisify(execFile), bin = fileURLToPath(new URL('../bin/motionhub.mjs', import.meta.url));

test('whoami and logout use the credential kept in ~/.motionhub/token, and logout deletes it', async () => {
  const root = await mkdtemp(join(tmpdir(), 'motionhub-auth-'));
  try {
    await mkdir(join(root, '.motionhub'));
    await writeFile(join(root, '.motionhub/token'), 'test-credential');
    const mock = join(root, 'mock.mjs');
    await writeFile(mock, `
      import assert from 'node:assert/strict';
      globalThis.fetch = async (url, options) => {
        assert.equal(options.headers.authorization, 'Bearer test-credential');
        if (url === 'https://motionhub.dev/api/cli/me') return Response.json({id: 1, login: 'alice', name: null});
        assert.equal(url, 'https://motionhub.dev/api/cli/logout');
        return Response.json({ok: true});
      };
    `);
    const env = {...process.env, HOME: root, USERPROFILE: root, MOTIONHUB_ORIGIN: ''};
    assert.equal((await run(process.execPath, ['--import', mock, bin, 'whoami'], {env})).stdout, '@alice\n');
    await run(process.execPath, ['--import', mock, bin, 'logout'], {env});
    await assert.rejects(access(join(root, '.motionhub/token')));
    await assert.rejects(run(process.execPath, [bin, 'whoami'], {env}), (error) => error.code === 1 && /Run motionhub login first/.test(error.stderr));
  } finally {
    await rm(root, {recursive: true, force: true});
  }
});

test('artifact is not a command: Artifacts left motionhub.dev', async () => {
  await assert.rejects(run(process.execPath, [bin, 'artifact', 'upload', '.']), (error) => error.code === 2 && !/artifact/.test(error.stdout));
});
