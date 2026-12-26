import assert from 'node:assert/strict';
import {test, type TestContext} from 'node:test';

import type {ExtensionAPI} from '@earendil-works/pi-coding-agent';

import context from '../app/index.ts';

const setup = (
  t: TestContext,
  notify = t.mock.fn(),
  custom = t.mock.fn(),
): {
  name: string;
  cmd: {handler: (prompt: string, context: object) => Promise<void>};
  ctx: object;
  notify: typeof notify;
  custom: typeof custom;
} => {
  const registerCommand = t.mock.fn();

  context({
    registerCommand,
    getActiveTools: () => [],
    getAllTools: () => [],
    getSettings: () => ({}),
  } as unknown as ExtensionAPI);

  const [name, cmd] = registerCommand.mock.calls[0]?.arguments ?? [];

  const ctx = {
    ui: {notify, custom},
    getSystemPrompt: (): string => 'Example',
    getSystemPromptOptions: (): object => ({}),
    getContextUsage: (): undefined => undefined,
    sessionManager: {buildSessionProjection: (): object => ({messages: []})},
  };

  return {name, cmd, ctx, notify, custom};
};

test('registers the context command', t => {
  const {name} = setup(t);

  assert.equal(name, 'context');
});

test('ignores headless sessions', async t => {
  const {cmd, notify} = setup(t);

  await cmd.handler('', {});

  assert.equal(notify.mock.callCount(), 0);
});

test('uses a notification outside the TUI', async t => {
  const {cmd, ctx, notify, custom} = setup(t);

  await cmd.handler('', {...ctx, hasUI: true, mode: 'rpc'});

  assert.equal(notify.mock.callCount(), 1);
  assert.equal(custom.mock.callCount(), 0);
  assert.match(notify.mock.calls[0]?.arguments[0], /System prompt/u);
});

test('opens an overlay in the TUI', async t => {
  const {cmd, ctx, notify, custom} = setup(t);

  await cmd.handler('', {...ctx, hasUI: true, mode: 'tui'});

  assert.equal(notify.mock.callCount(), 0);
  assert.equal(custom.mock.callCount(), 1);

  const [create, opts] = custom.mock.calls[0]?.arguments ?? [];

  assert.equal(opts.overlay, true);
  assert.equal(typeof create({}, {}, {}, t.mock.fn()).render, 'function');
});
