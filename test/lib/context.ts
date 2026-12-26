import assert from 'node:assert/strict';
import {test} from 'node:test';

import type {ExtensionAPI, ExtensionCommandContext} from '@earendil-works/pi-coding-agent';

import {inspectContext, type Stats} from '../../app/lib/context.ts';

const inspect = (messages: unknown[], settings: object = {}, extra: object = {}): Stats =>
  inspectContext(
    {
      getActiveTools: () => ['read', 'hidden'],
      getAllTools: () => [{name: 'read'}, {name: 'hidden'}, {name: 'unused'}],
      getSettings: () => settings,
    } as unknown as ExtensionAPI,
    {
      cwd: '/project',
      getSystemPrompt: () => '',
      getSystemPromptOptions: () => ({}),
      getContextUsage: () => null,
      sessionManager: {buildSessionProjection: () => ({messages})},
      ...extra,
    } as unknown as ExtensionCommandContext,
  );

test('attributes only included files, skills and active non-hidden tools, using model-specific reserves', () => {
  const files = ['/project/a', '/other/a', '/project', '/', 'local', 'missing'].map(path => ({
    path,
    content: 'instructions',
  }));

  const prompt = `${files
    .slice(0, -1)
    .map(f => `<project_instructions path="${f.path}">\n${f.content}\n</project_instructions>`)
    .join('\n')}<available_skills><skill><name>skill A</name></skill></available_skills>system`;

  const stats = inspect(
    [],
    {compaction: {reserveTokens: 50, modelOverrides: {'p/m': {reserveTokens: 100}}}},
    {
      getSystemPrompt: () => prompt,
      getSystemPromptOptions: () => ({contextFiles: files, hiddenTools: ['hidden']}),
      model: {provider: 'p', id: 'm'},
      getContextUsage: () => ({tokens: 400, contextWindow: 1000}),
    },
  );

  const system = stats.root.children.get('System prompt')?.children;
  assert.ok(system);

  assert.deepEqual(
    [...system.keys()],
    ['a', '/other/a', '/project', '/', 'local', 'Skills', 'Pi & extensions'],
  );

  assert.ok(system.get('Skills')?.children.has('skill A'));
  assert.deepEqual([...(stats.root.children.get('Tools')?.children.keys() ?? [])], ['read']);
  assert.equal(stats.source, 'Pi');
  assert.equal(stats.free, 600);
  assert.equal(stats.untilCompact, 500);
});

test('links results with calls without exposing command arguments and accounts for images and summaries', () => {
  const calls = [
    {path: '/project/file', offset: 3},
    {path: 'local'},
    {command: ' git show secret'},
    {},
  ].map((args, i) => ({type: 'toolCall', id: String(i), arguments: args, name: 'tool'}));

  const messages = [
    {role: 'system', content: 'skip'},
    {
      role: 'assistant',
      content: [...calls, {type: 'text', text: 'Hi'}, {type: 'thinking', thinking: 'Think'}],
    },
    ...['0', 'missing'].map(toolCallId => ({
      role: 'toolResult',
      toolCallId,
      toolName: 'tool',
      content: [{type: 'text', text: 'Result'}],
    })),
    {
      role: 'user',
      content: [
        {type: 'image', data: 'AA=='},
        {type: 'text', text: 'Hello'},
      ],
    },
    {role: 'custom', customType: 'addon', content: 'extension'},
    {role: 'compactionSummary', summary: 'compact'},
    {role: 'branchSummary', summary: 'branch'},
    {role: 'bashExecution', command: 'date', output: 'today'},
    {role: 'unknown'},
  ];

  const stats = inspect(messages);
  const {children} = stats.root;
  assert.equal(stats.images, 1);
  assert.equal(stats.used, stats.root.tokens);
  assert.equal(stats.source, 'Est.');
  assert.equal(stats.free, 0);
  const labels = children.get('Tool calls')?.children.get('tool')?.children;
  assert.ok(labels);
  assert.deepEqual([...labels.keys()], ['#1 · file:3', '#2 · local', '#3 · git', '#4']);
  assert.ok(children.get('Tool results')?.children.get('tool')?.children.has('Other'));

  for (const name of [
    'User messages',
    'Assistant',
    'Thinking',
    'Extensions',
    'Summary',
    'Shell output',
  ]) {
    assert.ok(children.has(name), name);
  }

  const blocked = inspect(
    messages,
    {images: {blockImages: true}, compaction: {enabled: false}},
    {model: {contextWindow: 20_000}},
  );

  assert.equal(blocked.images, 0);
  assert.ok(blocked.used < stats.used);
  assert.equal(blocked.untilCompact, null);
  assert.equal(blocked.limit, 20_000);
});
