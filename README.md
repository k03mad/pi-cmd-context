# Pi Cmd Context

See what’s filling your [Pi](https://pi.dev) context window, from system instructions and skills down to individual tool calls and results.

![Pi’s context panel with Tool results expanded to show token estimates for read and bash](./screenshot.png)

## Install

```bash
pi install npm:@k03mad/pi-cmd-context
```

## Features

- See how many tokens are free and how close you are to automatic compaction.
- Explore categories sorted by estimated token count. Expand a tool to find its largest calls or results.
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

## More Pi extensions

[Pi Tool Todo](https://github.com/k03mad/pi-tool-todo) — Follow the agent’s progress on multi-step tasks in a live panel.

[All Pi extensions by @k03mad →](https://www.npmjs.com/search?q=maintainer%3Ak03mad%20keywords%3Api-package)
