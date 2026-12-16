<p align="center">
  <a href="https://github.com/k03mad/pi-cmd-btw">btw</a>
  <strong><code>context</code></strong>&thinsp;│&thinsp;<a href="https://github.com/k03mad/pi-tool-background">background</a>
  <a href="https://github.com/k03mad/pi-tool-recall">recall</a>
  <a href="https://github.com/k03mad/pi-tool-todo">todo</a>
  <a href="https://github.com/k03mad/pi-tool-web">web</a>&thinsp;│&thinsp;<a href="https://github.com/k03mad/pi-ui-bell">bell</a>
  <a href="https://github.com/k03mad/pi-ui-clean-copy">copy</a>
  <a href="https://github.com/k03mad/pi-ui-edit">edit</a>
  <a href="https://github.com/k03mad/pi-ui-footer">footer</a>
  <a href="https://github.com/k03mad/pi-ui-timer">timer</a>&thinsp;│&thinsp;<a href="https://github.com/k03mad/pi-session-name">name</a>
  <a href="https://github.com/k03mad/pi-session-temp">temp</a>&thinsp;│&thinsp;<a href="https://github.com/k03mad/pi-openai-fast">fast</a>&thinsp;│&thinsp;<a href="https://github.com/k03mad/pi-config-backup">backup</a>&thinsp;│&thinsp;<a href="https://github.com/k03mad/pi-prompt-code-audit">audit</a>
  <a href="https://github.com/k03mad/pi-prompt-codex-image">image</a>
</p>

# Pi Cmd Context

See what’s filling your [Pi](https://pi.dev) context window.

![Pi’s context panel at 53.1% usage with read results expanded to show token estimates for six files](./screenshot.png)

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
