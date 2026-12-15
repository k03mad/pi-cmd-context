import path from 'node:path';

import {
  DEFAULT_COMPACTION_SETTINGS,
  estimateTokens,
  type ExtensionAPI,
  type ExtensionCommandContext,
  type SessionProjection,
} from '@earendil-works/pi-coding-agent';
import {replaceControlCharacters, stripTerminalSequences} from '@earendil-works/pi-tui';

export interface Entry {
  label: string;
  tokens: number;
  children: Map<string, Entry>;
}

export interface Stats {
  root: Entry;
  images: number;
  limit: number | undefined;
  used: number;
  source: 'Pi' | 'Est.';
  free: number;
  untilCompact: number | null;
}

const entry = (label: string): Entry => ({
  label: replaceControlCharacters(stripTerminalSequences(label)).replaceAll(/\s+/gu, ' ').trim(),
  tokens: 0,
  children: new Map(),
});

const add = (root: Entry, tokens: number, ...labels: string[]): void => {
  if (!tokens) {
    return;
  }

  let node = root;
  node.tokens += tokens;

  for (const label of labels) {
    let child = node.children.get(label);

    if (!child) {
      child = entry(label);
      node.children.set(label, child);
    }

    child.tokens += tokens;
    node = child;
  }
};

const shortPath = (file: string, cwd: string): string => {
  if (!path.isAbsolute(file)) {
    return file;
  }

  const relative = path.relative(cwd, file);

  if (
    !relative ||
    relative === '..' ||
    relative.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relative)
  ) {
    return file;
  }

  return relative;
};

const textTokens = (content: string): number =>
  estimateTokens({role: 'user', content, timestamp: 0});

const addPrompt = (root: Entry, pi: ExtensionAPI, ctx: ExtensionCommandContext): void => {
  const {contextFiles = [], hiddenTools = []} = ctx.getSystemPromptOptions();
  let prompt = ctx.getSystemPrompt();

  for (const file of contextFiles) {
    const block = `<project_instructions path="${file.path}">\n${file.content}\n</project_instructions>`;

    if (prompt.includes(block)) {
      add(root, textTokens(block), 'System prompt', shortPath(file.path, ctx.cwd));
      prompt = prompt.replace(block, '');
    }
  }

  const skills = prompt.match(/<available_skills>.*?<\/available_skills>/su)?.[0] ?? '';

  for (const [block, name] of skills.matchAll(/<skill>\s*<name>([^<]+)<\/name>.*?<\/skill>/gsu)) {
    if (!name) {
      continue;
    }

    add(root, textTokens(block), 'System prompt', 'Skills', name);
    prompt = prompt.replace(block, '');
  }

  add(root, textTokens(prompt), 'System prompt', 'Pi & extensions');
  const active = new Set(pi.getActiveTools());

  for (const name of hiddenTools) {
    active.delete(name);
  }

  for (const {name, description, parameters} of pi.getAllTools()) {
    if (active.has(name)) {
      add(root, textTokens(JSON.stringify({name, description, parameters})), 'Tools', name);
    }
  }
};

const callLabel = (args: Record<string, unknown>, number: number, cwd: string): string => {
  const {path: file, offset, command} = args;

  if (typeof file === 'string') {
    const location = shortPath(file, cwd) + (Number.isInteger(offset) ? `:${offset}` : '');

    return `#${number} · ${location}`;
  }

  // Shell arguments can contain credentials. Show only the executable.
  const executable = typeof command === 'string' && command.match(/^\s*([\w./-]+)(?:\s|$)/u)?.[1];

  return executable ? `#${number} · ${executable}` : `#${number}`;
};

const addConversation = (
  root: Entry,
  messages: SessionProjection['messages'],
  cwd: string,
  blockImages: boolean,
): number => {
  const calls = new Map<string, string>();
  let images = 0;

  for (const message of messages) {
    // The current prompt and tool declarations already include system patches.
    if (message.role === 'system') {
      continue;
    }

    if (message.role === 'assistant') {
      for (const part of message.content) {
        const tokens = estimateTokens({...message, content: [part]});

        if (part.type === 'toolCall') {
          const label = callLabel(part.arguments, calls.size + 1, cwd);
          calls.set(part.id, label);
          add(root, tokens, 'Tool calls', part.name, label);
        } else {
          add(root, tokens, part.type === 'thinking' ? 'Thinking' : 'Assistant');
        }
      }

      continue;
    }

    let tokens = estimateTokens(message);

    if ('content' in message && Array.isArray(message.content)) {
      const count = message.content.filter(part => part.type === 'image').length;

      if (count > 0 && blockImages) {
        tokens = estimateTokens({
          ...message,
          content: message.content.filter(part => part.type !== 'image'),
        });
      } else {
        images += count;
      }
    }

    switch (message.role) {
      case 'toolResult': {
        const label = calls.get(message.toolCallId) ?? 'Other';
        add(root, tokens, 'Tool results', message.toolName, label);
        break;
      }

      case 'user': {
        add(root, tokens, 'User messages');
        break;
      }

      case 'compactionSummary': {
        add(root, tokens, 'Summary', 'Compaction');
        break;
      }

      case 'branchSummary': {
        add(root, tokens, 'Summary', 'Branch');
        break;
      }

      case 'bashExecution': {
        add(root, tokens, 'Shell output');
        break;
      }

      case 'custom': {
        add(root, tokens, 'Extensions', message.customType);
        break;
      }

      default: {
        break;
      }
    }
  }

  return images;
};

export const inspectContext = (pi: ExtensionAPI, ctx: ExtensionCommandContext): Stats => {
  const {images, compaction} = pi.getSettings();
  const root = entry('Context');
  addPrompt(root, pi, ctx);
  const {messages} = ctx.sessionManager.buildSessionProjection();
  const count = addConversation(root, messages, ctx.cwd, images?.blockImages ?? false);
  const usage = ctx.getContextUsage();
  const {model} = ctx;
  const limit = usage?.contextWindow ?? model?.contextWindow;
  const used = usage?.tokens || root.tokens;
  const override = compaction?.modelOverrides?.[`${model?.provider}/${model?.id}`];

  const reserve =
    override?.reserveTokens ??
    compaction?.reserveTokens ??
    DEFAULT_COMPACTION_SETTINGS.reserveTokens;

  const free = Math.max(0, (limit ?? 0) - used);
  const untilCompact = compaction?.enabled === false ? null : Math.max(0, free - reserve);

  return {
    root,
    images: count,
    limit,
    used,
    source: usage?.tokens ? 'Pi' : 'Est.',
    free,
    untilCompact,
  };
};
