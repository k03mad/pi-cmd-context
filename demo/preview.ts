import type {ExtensionAPI} from '@earendil-works/pi-coding-agent';

import {add, entry} from '../app/lib/context.ts';
import panel from '../app/lib/panel.ts';

const root = entry('Context');
add(root, 36_680, 'Tool results', 'read', '#3 · src/auth/session.ts');
add(root, 24_290, 'Tool results', 'read', '#5 · tests/auth/login.test.ts');
add(root, 17_400, 'Tool results', 'bash', '#7 · npm');
add(root, 6170, 'Tool results', 'bash', '#4 · git');
add(root, 65_940, 'Thinking');
add(root, 51_140, 'Assistant');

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
