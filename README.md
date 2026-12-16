[pi-cmd-btw](https://github.com/k03mad/pi-cmd-btw) · **`pi-cmd-context`** · [pi-session-name](https://github.com/k03mad/pi-session-name) · [pi-tool-background](https://github.com/k03mad/pi-tool-background) · [pi-tool-recall](https://github.com/k03mad/pi-tool-recall) · [pi-tool-todo](https://github.com/k03mad/pi-tool-todo) · [pi-ui-bell](https://github.com/k03mad/pi-ui-bell) · [pi-ui-edit](https://github.com/k03mad/pi-ui-edit) · [pi-ui-timer](https://github.com/k03mad/pi-ui-timer)

# Pi Cmd Context

See what’s filling your [Pi](https://pi.dev) context window, from system instructions and skills down to individual tool calls and results.

![Pi’s context panel at 53.1% usage with read results expanded to show token estimates for six files](./screenshot.png)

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
