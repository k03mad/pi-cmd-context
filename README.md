<p align="center">
  <a href="https://github.com/k03mad/pi-cmd-btw">cmd-btw</a> · <strong><code>cmd-context</code></strong><br>
  <a href="https://github.com/k03mad/pi-prompt-code-audit">prompt-code-audit</a> · <a href="https://github.com/k03mad/pi-prompt-codex-image">prompt-codex-image</a> · <a href="https://github.com/k03mad/pi-prompt-deps-rollout">prompt-deps-rollout</a><br>
  <a href="https://github.com/k03mad/pi-tool-background">tool-background</a> · <a href="https://github.com/k03mad/pi-tool-recall">tool-recall</a> · <a href="https://github.com/k03mad/pi-tool-reload">tool-reload</a> · <a href="https://github.com/k03mad/pi-tool-todo">tool-todo</a> · <a href="https://github.com/k03mad/pi-tool-web">tool-web</a><br>
  <a href="https://github.com/k03mad/pi-ui-bell">ui-bell</a> · <a href="https://github.com/k03mad/pi-ui-clean-copy">ui-clean-copy</a> · <a href="https://github.com/k03mad/pi-ui-edit">ui-edit</a> · <a href="https://github.com/k03mad/pi-ui-footer">ui-footer</a> · <a href="https://github.com/k03mad/pi-ui-rounded">ui-rounded</a> · <a href="https://github.com/k03mad/pi-ui-shell">ui-shell</a> · <a href="https://github.com/k03mad/pi-ui-sidebar">ui-sidebar</a> · <a href="https://github.com/k03mad/pi-ui-timer">ui-timer</a><br>
  <a href="https://github.com/k03mad/pi-session-name">session-name</a> · <a href="https://github.com/k03mad/pi-session-temp">session-temp</a><br>
  <a href="https://github.com/k03mad/pi-agents-md">agents-md</a> · <a href="https://github.com/k03mad/pi-config-backup">config-backup</a> · <a href="https://github.com/k03mad/pi-openai-fast">openai-fast</a>
</p>

# Pi Cmd Context

See what’s filling your [Pi](https://pi.dev) context window.

![Pi’s context panel at 53.1% usage with read results expanded to show token estimates for two files](./screenshot.svg)

## Install

```bash
pi install npm:@k03mad/pi-cmd-context
```

## Features

- See how many tokens are free and how close you are to automatic compaction.
- Compare instructions, skills, messages and tools by estimated token count. Expand a tool to find its largest calls or results.
- Inspect the current session locally without making a model request.

## Usage

Run `/context` to open the panel. The total comes from Pi when available. The breakdown is an estimate, so the numbers may not add up to the total.

| Key                 | Action                                                     |
| ------------------- | ---------------------------------------------------------- |
| ↑ / ↓               | Move between rows                                          |
| Page Up / Page Down | Move by one page                                           |
| Enter               | Expand or collapse a row                                   |
| → / ←               | Expand or enter a group / collapse or return to its parent |
| Esc / q             | Close the panel                                            |
