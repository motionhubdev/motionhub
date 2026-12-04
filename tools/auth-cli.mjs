// Signing the command line in to motionhub.dev: `motionhub login`, `whoami` and `logout`, and the signed-in calls the
// other commands make (tools/hub.mjs, tools/private-cli.mjs, tools/status-cli.mjs). The credential is kept in
// ~/.motionhub/token, one file per origin (MOTIONHUB_ORIGIN names another, as a staging site).
import {mkdir, readFile, unlink, writeFile} from 'node:fs/promises';
import {homedir} from 'node:os';
import {join} from 'node:path';
import {setTimeout as delay} from 'node:timers/promises';

const home = join(homedir(), '.motionhub');
const production = 'https://motionhub.dev';
const base = process.env.MOTIONHUB_ORIGIN || production;
const credentialPath = () => {
  const origin = new URL(base);
  if (origin.protocol !== 'https:' || origin.origin !== base) throw new Error('MOTIONHUB_ORIGIN must be an HTTPS origin.');
  return join(home, origin.origin === production ? 'token' : 'token-' + encodeURIComponent(origin.host));
};
const readToken = () => readFile(credentialPath(), 'utf8').catch((error) => {
  if (error.code === 'ENOENT') return '';
  throw error;
});

async function api(path, method, token, body, headers = {}) {
  credentialPath();
  if (token) headers.authorization = 'Bearer ' + token;
  const response = await fetch(base + path, {method, headers, body, redirect: 'error', signal: AbortSignal.timeout(30000)});
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw Object.assign(new Error(data.error ?? `MotionHub returned HTTP ${response.status}.`), {status: response.status});
  return data;
}

/**
 * `send(token)` as the signed-in command line: with the token kept from `motionhub login`, else after signing in (a
 * link to open, as login does), and once more after signing in again when the kept token is refused (expired, or
 * logged out elsewhere). Private motions (tools/private-cli.mjs) ask this way.
 */
export async function asSignedIn(send) {
  const token = await readToken();
  return send(token || await login()).catch(async (error) => {
    if (error.status !== 401 || !token) throw error;
    return send(await login());
  });
}

/** The bytes at `path` on motionhub.dev, asked with `token`: an error with the status when it answers anything but 200. */
export async function bytesAt(path, token) {
  credentialPath();
  const response = await fetch(base + path, {headers: {authorization: 'Bearer ' + token}, redirect: 'error', signal: AbortSignal.timeout(30000)});
  if (!response.ok) {
    const data = await response.json().catch(() => ({}));
    throw Object.assign(new Error(data.error ?? `MotionHub returned HTTP ${response.status}.`), {status: response.status});
  }
  return Buffer.from(await response.arrayBuffer());
}

export {api, base as origin};

/** The credential `motionhub login` kept for this origin, or '' when the command line is not signed in. */
export const keptToken = () => readToken();

/** The account the command line is signed in as (`{id, login, name}`, `login` its handle), or undefined: never signs in. */
export async function signedIn() {
  const token = await readToken();
  if (!token) return undefined;
  return api('/api/cli/me', 'GET', token).catch((error) => {
    if (error.status === 401) return undefined;
    throw error;
  });
}

async function login() {
  const device = await api('/api/cli/device', 'POST');
  console.log('Open this link in your browser, signed in to motionhub.dev, and confirm it is you:\n' + device.url);
  const end = Date.now() + 600000;
  while (Date.now() < end) {
    await delay(5000);
    const result = await api('/api/cli/token', 'POST', device.secret);
    if (result.token) {
      await mkdir(home, {recursive: true, mode: 0o700});
      await writeFile(credentialPath(), result.token, {mode: 0o600});
      return result.token;
    }
  }
  throw new Error('Device authorization expired.');
}

export async function authCli(command, args) {
  if (command === 'login' && !args.length) {
    const old = await readToken();
    const me = old && await api('/api/cli/me', 'GET', old).catch((error) => {
      if (error.status !== 401) throw error;
    });
    console.log('Signed in as @' + (me || await api('/api/cli/me', 'GET', await login())).login);
    return;
  }
  const token = await readToken();
  if (command === 'whoami' && !args.length) {
    if (!token) throw new Error('Run motionhub login first.');
    console.log('@' + (await api('/api/cli/me', 'GET', token)).login);
    return;
  }
  if (command === 'logout' && !args.length) {
    if (token) {
      await api('/api/cli/logout', 'POST', token);
      await unlink(credentialPath());
    }
    return;
  }
  throw new Error('Usage: motionhub login | whoami | logout');
}
