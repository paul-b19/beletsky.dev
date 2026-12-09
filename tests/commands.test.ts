import { describe, expect, it } from 'vitest';
import { completions, listPaths, parseCommand } from '../src/scripts/commands';
import { appendBounded, CommandHistory } from '../src/scripts/state';

const paths = ['about', 'experience', 'experience/nyss', 'experience/front-row', 'skills', 'skills/software'];
describe('command grammar', () => {
  it.each([
    ['  ABRIR  EXPERIENCE/NYSS ', 'open', 'experience/nyss'],
    ['idioma ES', 'lang', 'es'],
    ['cerrar about', 'close', 'about'],
    ['listar', 'ls', undefined],
    ['estado', 'status', undefined],
    ['ayuda', 'help', undefined],
  ])('normalizes %s', (input, verb, argument) => {
    expect(parseCommand(input, paths)).toEqual({ kind: 'ordinary', verb, argument });
  });

  it.each(['open', 'open experience/nope', 'ls /', 'lang fr', 'lang en es', 'clear all', 'x'.repeat(257), 'cat /etc/passwd'])('rejects %s', input => {
    expect(parseCommand(input, paths).kind).toBe('invalid');
  });

  it.each(['xyzzy', '<script>'])('identifies an unsupported verb in %s', input => {
    expect(parseCommand(input, paths).kind).toBe('unsupported');
  });

  it('distinguishes empty input, eggs and unknown sudo commands', () => {
    expect(parseCommand('  ', paths).kind).toBe('empty');
    for (const input of ['coffee', 'coffee --refill', 'ping pavel', 'sudo hire pavel', 'cat /dev/brain', 'exit']) {
      expect(parseCommand(input, paths).kind).toBe('egg');
    }
    expect(parseCommand('sudo hire someone', paths).kind).toBe('denied');
  });

  it('lists only real paths and completes verbs, children and locales', () => {
    expect(listPaths(paths)).toEqual(['about', 'experience', 'skills']);
    expect(listPaths(paths, 'experience', true)).toEqual(paths.slice(1, 4));
    expect(listPaths(paths, 'experience/nyss')).toEqual(['experience/nyss']);
    expect(completions('wh', paths)).toEqual(['whoami']);
    expect(completions('abrir experience/', paths)).toEqual(['abrir experience/nyss', 'abrir experience/front-row']);
    expect(completions('lang e', paths)).toEqual(['lang en', 'lang es']);
    expect(completions('open path extra', paths)).toEqual([]);
  });
});

it('bounds output and history and restores the in-progress draft', () => {
  const entries = Array.from({ length: 110 }, (_, index) => String(index));
  expect(appendBounded([], entries, 100)).toEqual(entries.slice(10));
  const history = new CommandHistory();
  entries.forEach(entry => history.add(entry));
  let value = history.move(-1, 'draft');
  expect(value).toBe('109');
  for (let index = 0; index < 55; index++) value = history.move(-1, value);
  expect(value).toBe('60');
  for (let index = 0; index < 50; index++) value = history.move(1, value);
  expect(value).toBe('draft');
  history.clear();
  expect(history.move(-1, 'new draft')).toBe('new draft');
});
