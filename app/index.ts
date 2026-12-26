import type {ExtensionAPI} from '@earendil-works/pi-coding-agent';

import {inspectContext} from './lib/context.ts';
import contextPanel, {format, visibleRows} from './lib/panel.ts';

export default (pi: ExtensionAPI): void => {
  pi.registerCommand('context', {
    description: 'Inspect context usage, tool results and prompt size',
    async handler(_args, ctx) {
      if (!ctx.hasUI) {
        return;
      }

      const stats = inspectContext(pi, ctx);

      if (ctx.mode !== 'tui') {
        const lines = visibleRows(stats.root).map(
          ({node}) => `${node.label}: ~${format(node.tokens)}`,
        );

        ctx.ui.notify(
          [`Estimated breakdown: ~${format(stats.root.tokens)}`, ...lines].join('\n'),
          'info',
        );

        return;
      }

      await ctx.ui.custom<undefined>((...args) => contextPanel(stats, ...args), {
        overlay: true,
        overlayOptions: {anchor: 'center', width: 68},
      });
    },
  });
};
