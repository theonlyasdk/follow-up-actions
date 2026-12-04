# Follow-Up Actions Plugin

An Antigravity plugin that renders **5 clickable follow-up action pills** inline at the end of every completed task. Clicking any pill sends its prompt directly into the conversation.

## How It Works

1. **Always-On Rule (`rules/AGENTS.md`)**  
   Instructs the agent to call `suggest_follow_ups` on the `follow-up-actions_ui` MCP server at the end of every completed task or substantive response (falling back to a numbered Markdown list if the tool is unavailable).

2. **MCP Server (`server.mjs` + `mcp_config.json`)**  
   Exposes the `suggest_follow_ups` tool and serves the `ui://follow-up-actions/app.html` MCP App resource (`text/html;profile=mcp-app`).

3. **Interactive UI (`src/ui.ts` → `dist/app.html`)**  
   Uses `@modelcontextprotocol/ext-apps` to inherit Antigravity's theme variables (`applyDocumentTheme`, `applyHostStyleVariables`) and calls `app.sendMessage()` when a pill is clicked.

## Directory Structure

```text
follow-up-actions/
├── plugin.json        # Plugin manifest & metadata
├── mcp_config.json    # Registers the follow-up-actions_ui MCP server
├── server.mjs         # Node.js MCP server + ui:// resource
├── build.mjs          # Bundles src/ui.ts + styles into dist/app.html
├── src/ui.ts          # MCP App client logic
├── dist/app.html      # Self-contained HTML bundle served to the iframe
├── rules/AGENTS.md    # Always-on rule triggering suggest_follow_ups
├── assets/logo.svg    # Plugin icon
└── README.md
```

## Customizing & Rebuilding

If you edit `src/ui.ts` or the CSS in `build.mjs`, rebuild the self-contained HTML bundle:

```bash
node build.mjs
```

`server.mjs` reads `dist/app.html` on each view open, so UI changes take effect on the next `suggest_follow_ups` call without restarting the server.
