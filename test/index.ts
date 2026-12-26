import assert from 'node:assert/strict';
import {test} from 'node:test';

import type {ExtensionAPI} from '@earendil-works/pi-coding-agent';

import context from '../app/index.ts';

test('only opens a panel in TUI mode, otherwise uses notifications when available', async t => {
  const registerCommand = t.mock.fn();

  context({
    registerCommand,
    getActiveTools: () => [],
    getAllTools: () => [],
    getSettings: () => ({}),
  } as unknown as ExtensionAPI);

  const [name, cmd] = registerCommand.mock.calls[0]?.arguments ?? [];
  assert.equal(name, 'context');
  const notify = t.mock.fn();
  const custom = t.mock.fn();

  const ctx = {
    ui: {notify, custom},
    getSystemPrompt: (): string => 'Example',
    getSystemPromptOptions: (): object => ({}),
    getContextUsage: (): undefined => undefined,
    sessionManager: {buildSessionProjection: (): object => ({messages: []})},
  };

  await cmd.handler('', {});
  assert.equal(notify.mock.callCount(), 0);
  await cmd.handler('', {...ctx, hasUI: true, mode: 'rpc'});
  assert.equal(notify.mock.callCount(), 1);
  assert.equal(custom.mock.callCount(), 0);
  assert.match(notify.mock.calls[0]?.arguments[0], /System prompt/u);
  await cmd.handler('', {...ctx, hasUI: true, mode: 'tui'});
  assert.equal(notify.mock.callCount(), 1);
  assert.equal(custom.mock.callCount(), 1);
  const [create, opts] = custom.mock.calls[0]?.arguments ?? [];
  assert.equal(opts.overlay, true);
  assert.equal(typeof create({}, {}, {}, t.mock.fn()).render, 'function');
});
