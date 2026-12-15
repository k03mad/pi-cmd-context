import type {ExtensionAPI} from '@earendil-works/pi-coding-agent';

import type {Entry} from '../app/context.ts';
import panel from '../app/panel.ts';

const entry = (label: string, value: number | Entry[]): Entry => {
  const children = typeof value === 'number' ? [] : value;

  const tokens =
    typeof value === 'number' ? value : children.reduce((sum, item) => sum + item.tokens, 0);

  return {label, tokens, children: new Map(children.map(item => [item.label, item]))};
};

const root = entry('Context', [
  entry('Tool results', [
    entry('read', [
      entry('#3 · src/auth/session.ts', 11_680),
      entry('#5 · tests/auth/login.test.ts', 10_240),
      entry('#2 · src/routes/login.ts', 8350),
      entry('#8 · src/auth/tokens.ts', 7620),
      entry('#1 · src/server.ts', 5240),
      entry('#6 · src/db/users.ts', 3840),
    ]),
    entry('bash', [entry('#7 · npm', 11_400), entry('#4 · git', 5170)]),
  ]),
  entry('Thinking', 39_940),
  entry('Assistant', 33_140),
  entry('Tool calls', [entry('edit', 20_740), entry('read', 440), entry('bash', 220)]),
  entry('Summary', [entry('Compaction', 17_920)]),
  entry('System prompt', [entry('AGENTS.md', 11_320), entry('Pi & extensions', 4270)]),
  entry('User messages', 7940),
  entry('Tools', [entry('read', 620), entry('edit', 670), entry('bash', 570), entry('write', 480)]),
]);

export default (pi: ExtensionAPI): void => {
  pi.on('session_start', (_event, ctx) => {
    const used = 212_480;
    const limit = 400_000;
    const free = limit - used;

    const stats = {
      root,
      images: 0,
      used,
      limit,
      free,
      source: 'Pi' as const,
      untilCompact: free - 16_384,
    };

    ctx.ui.custom<undefined>(
      (tui, theme, keys, done) => {
        const view = panel(stats, tui, theme, keys, done);

        // Expand Tool results, select read and expand its files.
        for (let i = 0; i < 3; i++) {
          view.handleInput?.('\u001B[C');
        }

        return view;
      },
      {overlay: true, overlayOptions: {anchor: 'center', width: 68, nonCapturing: true}},
    );
  });
};
