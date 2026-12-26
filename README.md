[cmd-btw](https://github.com/k03mad/pi-cmd-btw/blob/master/README.md) · **`cmd-context`**\
[prompt-code-audit](https://github.com/k03mad/pi-prompt-code-audit/blob/master/README.md) · [prompt-codex-image](https://github.com/k03mad/pi-prompt-codex-image/blob/master/README.md) · [prompt-deps-rollout](https://github.com/k03mad/pi-prompt-deps-rollout/blob/master/README.md)\
[tool-background](https://github.com/k03mad/pi-tool-background/blob/master/README.md) · [tool-reload](https://github.com/k03mad/pi-tool-reload/blob/master/README.md) · [tool-subagent](https://github.com/k03mad/pi-tool-subagent/blob/master/README.md) · [tool-todo](https://github.com/k03mad/pi-tool-todo/blob/master/README.md) · [tool-web](https://github.com/k03mad/pi-tool-web/blob/master/README.md)\
[ui-bell](https://github.com/k03mad/pi-ui-bell/blob/master/README.md) · [ui-clean-copy](https://github.com/k03mad/pi-ui-clean-copy/blob/master/README.md) · [ui-edit](https://github.com/k03mad/pi-ui-edit/blob/master/README.md) · [ui-editor](https://github.com/k03mad/pi-ui-editor/blob/master/README.md) · [ui-footer](https://github.com/k03mad/pi-ui-footer/blob/master/README.md) · [ui-rounded](https://github.com/k03mad/pi-ui-rounded/blob/master/README.md) · [ui-shell](https://github.com/k03mad/pi-ui-shell/blob/master/README.md) · [ui-sidebar](https://github.com/k03mad/pi-ui-sidebar/blob/master/README.md)\
[session-memory](https://github.com/k03mad/pi-session-memory/blob/master/README.md) · [session-name](https://github.com/k03mad/pi-session-name/blob/master/README.md) · [session-temp](https://github.com/k03mad/pi-session-temp/blob/master/README.md)\
[agents-md](https://github.com/k03mad/pi-agents-md/blob/master/README.md) · [config-backup](https://github.com/k03mad/pi-config-backup/blob/master/README.md) · [openai-fast](https://github.com/k03mad/pi-openai-fast/blob/master/README.md)

# [Pi Cmd Context](https://pi.dev/packages/@k03mad/pi-cmd-context)

See what’s filling your [Pi](https://pi.dev) context window.

![Pi’s context panel at 53.1% usage with read results expanded to show token estimates for two files](https://raw.githubusercontent.com/k03mad/pi-cmd-context/master/screenshot.svg)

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
