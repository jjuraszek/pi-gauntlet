import { dirname, relative } from 'node:path';

export const DEFAULT_MARK_PREFIX = '> **Superseded by:**';
export const DEFAULT_MARK_OPEN = `${DEFAULT_MARK_PREFIX} [`;

export function defaultMarkScope(line, path, successor) {
  const href = relative(dirname(path), successor);
  const start = `${DEFAULT_MARK_OPEN}${successor}](${href.startsWith('../') ? href : `./${href}`}) - `;
  if (!line.startsWith(start) || /[\r\n\0]/.test(line)) return;
  const scope = line.slice(start.length);
  if (scope.trim()) return scope;
}

export function parseWriterMark(line, path) {
  if (!line.startsWith(DEFAULT_MARK_OPEN)) return;
  // The writer's path-derived href disambiguates delimiters inside names and scopes.
  for (let end = line.indexOf('](', DEFAULT_MARK_OPEN.length + 1); end !== -1; end = line.indexOf('](', end + 2)) {
    const successor = line.slice(DEFAULT_MARK_OPEN.length, end);
    const scope = defaultMarkScope(line, path, successor);
    if (scope !== undefined) return { successor, scope };
  }
}
