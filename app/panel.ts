import path from 'node:path';

import type {KeybindingsManager, Theme, ThemeColor} from '@earendil-works/pi-coding-agent';
import {
  type Component,
  matchesKey,
  sliceByColumn,
  truncateToWidth,
  type TUI,
  visibleWidth,
} from '@earendil-works/pi-tui';

import type {Entry, Stats} from './context.ts';

interface Row {
  node: Entry;
  parent: Entry;
  depth: number;
}

export const format = (tokens: number): string => {
  if (tokens < 1000) {
    return String(tokens);
  }

  const scale = tokens < 1_000_000 ? 1000 : 1_000_000;

  return `${Number((tokens / scale).toFixed(1))}${scale === 1000 ? 'k' : 'M'}`;
};

export const visibleRows = (root: Entry, expanded = new Set<Entry>()): Row[] => {
  const rows: Row[] = [];

  const visit = (parent: Entry, depth: number): void => {
    const children = [...parent.children.values()].toSorted((a, b) => b.tokens - a.tokens);

    for (const node of children) {
      rows.push({node, parent, depth});

      if (expanded.has(node)) {
        visit(node, depth + 1);
      }
    }
  };

  visit(root, 0);
  return rows;
};

const usageColor = (ratio: number): ThemeColor => {
  if (ratio >= 0.9) {
    return 'error';
  }

  if (ratio >= 0.7) {
    return 'warning';
  }

  return ratio >= 0.5 ? 'accent' : 'success';
};

const fit = (text: string, width: number): string => truncateToWidth(text, width, '…', true);

const renderRow = (
  row: Row,
  selected: boolean,
  expanded: boolean,
  total: number,
  width: number,
  theme: Theme,
): string => {
  const {node, depth} = row;
  const fraction = node.tokens / total;
  const percent = fraction < 0.001 ? '<0.1%' : `${(100 * fraction).toFixed(1)}%`;

  const values =
    format(node.tokens).padStart(7) + (width >= 32 ? theme.fg('dim', percent.padStart(8)) : '');

  const barWidth = depth || width < 46 ? 0 : Math.min(22, width - 39);
  const units = Math.round(barWidth * fraction * 8);

  const bar = ('█'.repeat(Math.floor(units / 8)) + ' ▏▎▍▌▋▊▉'.charAt(units % 8))
    .slice(0, barWidth)
    .padEnd(barWidth);

  const arrow = expanded ? '▾ ' : '▸ ';
  const marker = node.children.size > 0 ? arrow : '  ';
  const prefix = (selected ? '› ' : '  ') + '  '.repeat(depth) + marker;
  const available = Math.max(1, width - prefix.length - barWidth - visibleWidth(values) - 1);
  let {label} = node;

  if (node.children.size > 0 && width >= 40) {
    label += ` (${node.children.size})`;
  }

  if ((label.includes('/') || label.includes(path.sep)) && visibleWidth(label) > available) {
    label = `…${sliceByColumn(label, visibleWidth(label) - available + 1, available - 1, true)}`;
  }

  const name = prefix + fit(label, available + 1);
  const inactive = depth ? theme.fg('muted', name) : name;
  const title = selected ? theme.fg('accent', theme.bold(name)) : inactive;

  return title + theme.fg('accent', bar) + values;
};

export default (
  stats: Stats,
  tui: TUI,
  theme: Theme,
  keys: KeybindingsManager,
  done: (value?: undefined) => void,
): Component => {
  const {root, images, limit, used, source, free, untilCompact} = stats;
  const expanded = new Set<Entry>();
  let rows = visibleRows(root, expanded);
  let selected = 0;
  let pageSize = 1;
  const dim = (text: string): string => theme.fg('dim', text);
  const border = (text: string): string => theme.fg('border', text);

  const handleInput = (data: string): void => {
    const key = (action: 'up' | 'down' | 'pageUp' | 'pageDown' | 'confirm' | 'cancel'): boolean =>
      keys.matches(data, `tui.select.${action}`);

    if (key('cancel') || matchesKey(data, 'q')) {
      done();
      return;
    }

    const row = rows[selected];

    if (!row) {
      return;
    }

    const {node, parent} = row;

    if (key('up')) {
      selected--;
    } else if (key('down')) {
      selected++;
    } else if (key('pageUp')) {
      selected -= pageSize;
    } else if (key('pageDown')) {
      selected += pageSize;
    } else if (matchesKey(data, 'left')) {
      if (expanded.delete(node)) {
        rows = visibleRows(root, expanded);
      } else if (parent !== root) {
        selected = rows.findIndex(item => item.node === parent);
      }
    } else if ((key('confirm') || matchesKey(data, 'right')) && node.children.size > 0) {
      if (!expanded.has(node)) {
        expanded.add(node);
      } else if (key('confirm')) {
        expanded.delete(node);
      } else {
        selected++;
      }

      rows = visibleRows(root, expanded);
    } else {
      return;
    }

    selected = Math.max(0, Math.min(selected, rows.length - 1));
    tui.requestRender();
  };

  const render = (width: number): string[] => {
    const height = tui.terminal.rows;

    if (width < 18 || height < 6) {
      return [truncateToWidth('Esc close · Context', width)];
    }

    const inner = width - 4;

    const split = (left: string, right: string): string => {
      const space = inner - visibleWidth(right);

      return space > 1 ? `${fit(left, space - 1)} ${right}` : right;
    };

    const frame = (line: string): string => border('│ ') + fit(line, inner) + border(' │');
    const ratio = limit ? used / limit : 0;
    const color = usageColor(ratio);
    const usage = `${source}  ${format(used)}${limit && inner >= 24 ? ` / ${format(limit)}` : ''}`;
    const percentage = limit ? theme.fg(color, `${(100 * ratio).toFixed(1)}%`) : '';
    const lines = [split(theme.bold(usage), percentage)];

    if (limit && height >= 10) {
      const filled = Math.min(inner, Math.round(inner * ratio));
      lines.push(theme.fg(color, '█'.repeat(filled)) + dim('░'.repeat(inner - filled)));

      const compact =
        untilCompact === null
          ? 'auto-compact off'
          : `${format(untilCompact)} ${inner >= 38 ? 'until compaction' : 'to compact'}`;

      lines.push(dim(inner >= 31 ? split(`${format(free)} free`, compact) : compact));
    }

    if (height >= 14) {
      lines.push('');
    }

    const imageNote = images && inner >= 32 ? ` · ${images} image${images === 1 ? '' : 's'}` : '';
    const title = inner >= 38 ? 'Estimated breakdown' : 'Estimate';
    lines.push(split(theme.bold(title), dim(`~${format(root.tokens)}${imageNote}`)));
    const footer = inner >= 52 ? '↑↓ move   Enter toggle   ← back   Esc close' : '↑↓  Enter  Esc';
    pageSize = Math.max(1, Math.min(20, height - lines.length - 4));

    const start = Math.max(
      0,
      Math.min(selected - Math.floor(pageSize / 2), rows.length - pageSize),
    );

    for (const [index, row] of rows.slice(start, start + pageSize).entries()) {
      lines.push(
        renderRow(
          row,
          start + index === selected,
          expanded.has(row.node),
          root.tokens,
          inner,
          theme,
        ),
      );
    }

    if (rows.length === 0) {
      lines.push(dim('No context yet'));
    }

    if (height >= 14) {
      lines.push('');
    }

    const counter = rows.length > pageSize ? `${selected + 1}/${rows.length}` : '';
    lines.push(dim(split(footer, counter)));

    return [
      border('╭─ ') +
        theme.fg('accent', theme.bold('Context')) +
        border(` ${'─'.repeat(width - 12)}╮`),
      ...lines.map(line => frame(line)),
      border(`╰${'─'.repeat(width - 2)}╯`),
    ];
  };

  return {
    render,
    handleInput,
    invalidate(): void {
      // Every render uses the current theme and terminal size.
    },
  };
};
