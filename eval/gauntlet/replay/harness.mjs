import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { execFileSync } from 'node:child_process';

export const loadPi = (pkg) => import(pathToFileURL(join(pkg, 'dist/index.js')).href);

export function isolatedCheckout(repo, revision, dest) {
  const git = (...args) => execFileSync('git', args, { stdio: ['ignore', 'pipe', 'pipe'] });
  git('init', '-q', dest);
  git('-C', dest, 'fetch', '-q', '--depth', '1', repo, revision);
  git('-C', dest, 'checkout', '-q', '--detach', 'FETCH_HEAD');
  return dest;
}
