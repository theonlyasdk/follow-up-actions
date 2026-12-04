# Follow-Up Actions Plugin

An Antigravity plugin that renders **5 clickable follow-up action pills** inline at the end of every completed task. Select one or multiple pills and run them directly in the conversation.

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
   Exposes the `suggest_follow_ups` tool and serves the `ui://follow-up-actions/app.html` MCP App resource (`text/html;profile=mcp-app`).

3. **Interactive UI (`src/ui.ts` → `dist/app.html`)**  
   Uses `@modelcontextprotocol/ext-apps` to inherit Antigravity's theme variables (`applyDocumentTheme`, `applyHostStyleVariables`), supports multi-selecting pills, and calls `app.sendMessage()` when you click **Run**.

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
