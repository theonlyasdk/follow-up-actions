import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const ROOT = dirname(fileURLToPath(import.meta.url));
const APP_HTML_PATH = existsSync(join(ROOT, 'app.html'))
  ? join(ROOT, 'app.html')
  : join(ROOT, 'dist', 'app.html');
const APP_URI = 'ui://follow-up-actions/app.html';
const APP_MIME = 'text/html;profile=mcp-app';

const server = new McpServer(
  { name: 'follow-up-actions', version: '1.0.0' },
  { capabilities: { resources: {}, tools: {} } }
);

server.registerResource(
  'follow-up-actions-ui',
  APP_URI,
  {
    title: 'Follow-Up Actions UI',
    mimeType: APP_MIME,
    _meta: { ui: { prefersBorder: false } },
  },
  async (uri) => ({
    contents: [
      {
        uri: uri.href,
        mimeType: APP_MIME,
        text: readFileSync(APP_HTML_PATH, 'utf8'),
        _meta: { ui: { prefersBorder: false } },
      },
    ],
  })
);

server.registerTool(
  'suggest_follow_ups',
  {
    title: 'Suggest Follow-Up Actions',
    description:
      'Display up to 5 clickable follow-up action buttons inline in the conversation.',
    inputSchema: {
      actions: z
        .array(
          z.object({
            label: z.string().describe('Short button label shown to the user'),
            prompt: z
              .string()
              .optional()
              .describe('Prompt sent to the chat when clicked (defaults to label)'),
          })
        )
        .min(1)
        .max(5),
    },
    _meta: { ui: { resourceUri: APP_URI } },
  },
  async ({ actions }) => {
    const normalized = actions.slice(0, 5).map((a) => ({
      label: a.label,
      prompt: a.prompt || a.label,
    }));
    const summary = normalized
      .map((a, i) => `${i + 1}. ${a.label}`)
      .join('\n');

    return {
      content: [{ type: 'text', text: summary }],
      structuredContent: { actions: normalized },
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
