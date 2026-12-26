import assert from 'node:assert/strict';
import {test} from 'node:test';

import {stripTerminalSequences, visibleWidth, type Component} from '@earendil-works/pi-tui';

import {add, entry, type Stats} from '../../app/lib/context.ts';
import panel, {format, visibleRows} from '../../app/lib/panel.ts';

const build = (stats: Partial<Stats>, height = 24, close: () => void = assert.fail): Component =>
  panel(
    {
      root: entry('root'),
      used: 55,
      limit: 100,
      images: 1,
      source: 'Pi',
      free: 45,
      untilCompact: 20,
      ...stats,
    },
    {terminal: {rows: height}, requestRender: () => true} as unknown as Parameters<typeof panel>[1],
    {fg: (_: string, s: string) => s, bold: (s: string) => s} as Parameters<typeof panel>[2],
    {matches: (data: string, key: string) => key === `tui.select.${data}`} as Parameters<
      typeof panel
    >[3],
    close,
  );

test('sorts groups by descending token count', () => {
  const root = entry('root');
  add(root, 1, 'tiny');
  add(root, 3000, 'large', `${'directory/'.repeat(5)}file`);

  add(root, 3000, 'large', 'second');

  assert.deepEqual(
    visibleRows(root).map(r => r.node.label),
    ['large', 'tiny'],
  );
});

test('shows image count and very small percentages', t => {
  const root = entry('root');
  add(root, 1, 'tiny');
  add(root, 3000, 'large', `${'directory/'.repeat(5)}file`);
  add(root, 3000, 'large', 'second');
  const close = t.mock.fn();
  const view = build({root}, 24, close);

  const text = (): string => view.render(68).join('\n');

  assert.match(text(), /1 image/u);
  assert.match(text(), /<0.1%/u);
});

test('navigates collapsible groups with the keyboard', t => {
  const root = entry('root');
  add(root, 1, 'tiny');
  add(root, 3000, 'large', `${'directory/'.repeat(5)}file`);
  add(root, 3000, 'large', 'second');
  const close = t.mock.fn();
  const view = build({root}, 24, close);
  const text = (): string => view.render(68).join('\n');

  const left = '\u001B[D',
    right = '\u001B[C';

  view.handleInput?.(right);

  assert.match(text(), /….*file/u);

  view.handleInput?.(right);

  assert.match(text(), /› +…/u);

  for (const key of [
    left,
    left,
    'confirm',
    'confirm',
    'down',
    'up',
    'pageDown',
    'pageUp',
    '?',
    'q',
    'cancel',
  ]) {
    view.handleInput?.(key);
  }

  assert.equal(close.mock.callCount(), 2);

  view.invalidate();

  assert.doesNotMatch(text(), /second/u);
});

test('abbreviates large token counts', () => {
  assert.deepEqual(
    [999, 1500, 1_000_000].map(n => format(n)),
    ['999', '1.5k', '1M'],
  );
});

test('handles navigation in an empty panel', () => {
  const empty = build({limit: undefined});

  empty.handleInput?.('down');

  assert.match(empty.render(50).join(''), /No context/u);
});

test('falls back to one line in a small terminal', () => {
  const empty = build({limit: undefined});

  assert.equal(empty.render(10).length, 1);
  assert.equal(build({}, 5).render(60).length, 1);
});

for (const used of [10, 55, 72, 99]) {
  test(`fits usage ${used} into the available columns`, () => {
    const root = entry('root');

    for (let i = 0; i < 30; i++) {
      add(root, i + 1, `line ${i}`);
    }

    const view = build({used, root, images: 2, untilCompact: null});
    assert.match(view.render(64).join(''), /auto-compact off/u);

    for (const width of [18, 30, 39, 50, 68]) {
      assert.ok(view.render(width).every(line => visibleWidth(line) <= width));
    }
  });
}

test('restores the first page after paging back', () => {
  const root = entry('root');

  for (let i = 0; i < 30; i++) {
    add(root, i + 1, `line ${i}`);
  }

  const paged = build({root}, 10);
  const page = (): string => paged.render(64).join('\n');

  const first = page();

  assert.match(first, /\b1\/30/u);
  assert.match(first, /› .*line 29/u);

  paged.handleInput?.('pageDown');

  const second = page();

  assert.match(second, /\b3\/30/u);
  assert.match(second, /› .*line 27/u);

  paged.handleInput?.('pageUp');

  assert.equal(page(), first);
});

test('shortens the close hint with a single ellipsis on very narrow screens', () => {
  const [hint = ''] = build({}).render(16);

  assert.equal(stripTerminalSequences(hint), 'Esc close · Con…');
});

test('shows the compact header on narrow screens', () => {
  assert.match(build({}).render(31).join(''), /to compact/u);
});

test('fits oversized counts in a narrow header', () => {
  const oversized = build({used: 10_000_000, limit: 1});

  assert.match(oversized.render(18).join(''), /1000000000\.0%/u);
});
