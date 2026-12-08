const verbs = ['help', 'whoami', 'ls', 'tree', 'open', 'close', 'cat', 'cd', 'expand-all', 'collapse-all', 'lang', 'status', 'clear', 'reboot'] as const;
type Verb = typeof verbs[number];
const aliases = new Map<string, Verb>([
  ['ayuda', 'help'], ['abrir', 'open'], ['cerrar', 'close'],
  ['listar', 'ls'], ['idioma', 'lang'], ['estado', 'status'],
]);
const pathVerbs = new Set<Verb>(['ls', 'tree', 'open', 'close', 'cat', 'cd']);
export const help = 'help · whoami · ls [path] · tree [path] · open <path> · close <path> · cat <path> · cd <path> · expand-all · collapse-all · lang en|es · status · clear · reboot';
const eggs = ['coffee', 'coffee --refill', 'ping pavel', 'sudo hire pavel', 'cat /dev/brain', 'exit'];
export const inputLimit = 256;

export type Command =
  | { kind: 'ordinary'; verb: Verb; argument?: string }
  | { kind: 'egg'; index: number }
  | { kind: 'empty' | 'invalid' | 'unsupported' | 'denied' };
const normalize = (value: string) => value.trim().toLowerCase().replace(/\s+/g, ' ');
const canonical = (value: string) => aliases.get(value) ?? verbs.find(verb => verb === value);

export function parseCommand(input: string, paths: readonly string[]): Command {
  if (input.length > inputLimit) return { kind: 'invalid' };
  const normalized = normalize(input);
  if (!normalized) return { kind: 'empty' };
  const index = eggs.indexOf(normalized);
  if (index >= 0) return { kind: 'egg', index };
  const [word, argument, extra] = normalized.split(' ');
  if (word === 'sudo') return { kind: 'denied' };
  const verb = canonical(word);
  if (!verb) return { kind: 'unsupported' };
  if (extra) return { kind: 'invalid' };
  if (verb === 'lang' && argument !== 'en' && argument !== 'es') return { kind: 'invalid' };
  if (pathVerbs.has(verb)) {
    if (argument ? !paths.includes(argument) : verb !== 'ls' && verb !== 'tree') return { kind: 'invalid' };
  } else if (verb !== 'lang' && argument) return { kind: 'invalid' };
  return { kind: 'ordinary', verb, argument };
}

export function completions(input: string, paths: readonly string[]): string[] {
  const [word, fragment, extra] = input.trimStart().toLowerCase().replace(/\s+/g, ' ').split(' ');
  if (extra !== undefined) return [];
  if (fragment === undefined) return [...verbs, ...aliases.keys()].filter(verb => verb.startsWith(word));
  const verb = canonical(word);
  const candidates = verb === 'lang' ? ['en', 'es'] : verb && pathVerbs.has(verb) ? paths : [];
  return candidates.filter(candidate => candidate.startsWith(fragment)).map(candidate => `${word} ${candidate}`);
}

export function listPaths(paths: readonly string[], path = '', recursive = false): string[] {
  const prefix = path ? `${path}/` : '';
  const descendants = paths.filter(item => item.startsWith(prefix) && item !== path);
  if (recursive) return path ? [path, ...descendants] : descendants;
  if (path && descendants.length === 0) return [path];
  return descendants.filter(item => !item.slice(prefix.length).includes('/'));
}
