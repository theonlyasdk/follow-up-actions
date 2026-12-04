# Follow-Up Actions Plugin

An Antigravity plugin that renders **clickable follow-up action pills** inline at the end of every completed task. Select one or multiple pills, dismiss suggestions you don't want to see again, and run them directly in the conversation.

## Features

- **Multi-select pills:** Click any pill to toggle it, then click **Run** to send a single action or combine multiple selected actions into a numbered prompt (non-blocking, so it queues cleanly when the agent is busy).
- **Per-pill dismiss (`×`):** Click `×` on any pill to queue it for dismissal alongside your Run action, persisting it under `## Do Not Suggest` in `rules/AGENTS.md` so it won't be suggested again.
- **Inline regenerate (`↻`):** Click `↻` next to the settings pill to immediately generate a fresh set of follow-up actions for the current response.
- **Inline settings bar:** Click the sliders pill at the end of the row to adjust:
  - **Count (`1`–`10`):** Use **Apply now** to regenerate immediately or **Next run** to save for future turns.
  - **Run button alignment:** Switch **Run** between **Left** and **Right** (saved in `prefs.json`).
  - **Reset dismissed:** Clear the `## Do Not Suggest` list with one click.

## Usage / Preview

At the end of each completed task, the plugin renders an inline row of clickable pills:

```text
✦ Follow-up actions
[ ↳ Add unit tests × ] [ ↳ Commit & push × ] [ ↳ Refactor helper × ] [ ↻ ] [ ⚙ 5 ]

  Count [ − 5 + ]  [ Apply now ] [ Next run ]   Run [ Left | Right ]  [ Reset dismissed (0) ]
```

- Click any pill to select it (click multiple to batch them), then click **Run**.
- Click `×` on a pill to dismiss it permanently from future suggestions.
- Click `↻` to regenerate a fresh set, or `⚙ 5` to open the inline settings bar (`Esc` or click outside to close).

## Installation

Clone this repository into your Antigravity plugins directory (`~/.gemini/config/plugins/`):

```bash
git clone https://github.com/theonlyasdk/follow-up-actions ~/.gemini/config/plugins/follow-up-actions
```

On Windows (PowerShell):

```powershell
git clone https://github.com/theonlyasdk/follow-up-actions "$env:USERPROFILE\.gemini\config\plugins\follow-up-actions"
```

> **No `npm install` required:** Both `dist/server.mjs` and `dist/app.html` are pre-bundled, so you only need Node.js installed on your machine. Antigravity discovers the plugin automatically.

## How It Works

1. **Always-On Rule (`rules/AGENTS.md`)**  
   Instructs the agent to call `suggest_follow_ups` on the `follow-up-actions_ui` MCP server at the end of every completed task or substantive response (falling back to a numbered Markdown list if the tool is unavailable).

2. **MCP Server (`dist/server.mjs` + `mcp_config.json`)**  
   Exposes `suggest_follow_ups` plus app-only tools (`set_follow_up_count`, `set_follow_up_prefs`, `dismiss_follow_ups`, `reset_dismissed_follow_ups`) and serves the `ui://follow-up-actions/app.html` MCP App resource (`text/html;profile=mcp-app`).

3. **Interactive UI (`src/ui.ts` → `dist/app.html`)**  
   Uses `@modelcontextprotocol/ext-apps` to inherit Antigravity's theme variables (`applyDocumentTheme`, `applyHostStyleVariables`) and calls `app.sendMessage()` when you click **Run**.

## Directory Structure

```text
follow-up-actions/
├── plugin.json        # Plugin manifest & metadata
├── mcp_config.json    # Registers the follow-up-actions_ui MCP server
├── server.mjs         # MCP server source
├── build.mjs          # Bundles UI (dist/app.html) and server (dist/server.mjs)
├── src/ui.ts          # MCP App client logic
├── dist/
│   ├── app.html       # Self-contained HTML bundle served to the iframe
│   └── server.mjs     # Self-contained Node.js MCP server bundle
├── rules/AGENTS.md    # Always-on rule triggering suggest_follow_ups
├── assets/logo.svg    # Plugin icon
└── README.md
```

## Customizing & Rebuilding

If you edit `src/ui.ts`, `server.mjs`, or the CSS in `build.mjs`, install dev dependencies and rebuild:

```bash
npm install
node build.mjs
```
