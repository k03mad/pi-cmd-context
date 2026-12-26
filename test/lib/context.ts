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

const measure = (content: string, skill: string): {file: number; skills: number; rest: number} => {
  const stats = inspect(
    [],
    {},
    {
      getSystemPromptOptions: () => ({contextFiles: [{path: 'local', content}]}),
      getSystemPrompt: () =>
        `system<project_instructions path="local">\n${content}\n</project_instructions><available_skills><skill><name>A</name>${skill}</skill></available_skills>`,
    },
  );

  const system = stats.root.children.get('System prompt')?.children;
  const file = system?.get('local');
  const skills = system?.get('Skills');
  const rest = system?.get('Pi & extensions');
  assert.ok(file && skills && rest);
  return {file: file.tokens, skills: skills.tokens, rest: rest.tokens};
};

test('counts file and skill contents only in their own prompt sections', () => {
  const large = 'extra '.repeat(200);
  const base = measure('file', 'skill');
  const file = measure(large, 'skill');
  const skill = measure('file', large);
  assert.ok(file.file > base.file);
  assert.ok(skill.skills > base.skills);
  assert.equal(file.rest, base.rest);
  assert.equal(skill.rest, base.rest);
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
    ...['1', '0', 'missing'].map(toolCallId => ({
      role: 'toolResult',
      toolCallId,
      toolName: 'tool',
      content: [{type: 'text', text: toolCallId === '1' ? 'long '.repeat(100) : 'Result'}],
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
  const results = children.get('Tool results')?.children.get('tool')?.children;
  assert.ok(results);
  assert.deepEqual(new Set(results.keys()), new Set(['#1 · file:3', '#2 · local', 'Other']));
  assert.ok((results.get('#2 · local')?.tokens ?? 0) > (results.get('#1 · file:3')?.tokens ?? 0));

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
