import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';

const ROOT = dirname(fileURLToPath(import.meta.url));
const PLUGIN_ROOT = existsSync(join(ROOT, 'app.html')) ? dirname(ROOT) : ROOT;
const APP_HTML_PATH = existsSync(join(ROOT, 'app.html'))
  ? join(ROOT, 'app.html')
  : join(ROOT, 'dist', 'app.html');
const RULES_PATH = join(PLUGIN_ROOT, 'rules', 'AGENTS.md');
const PREFS_PATH = join(PLUGIN_ROOT, 'prefs.json');
const APP_URI = 'ui://follow-up-actions/app.html';
const APP_MIME = 'text/html;profile=mcp-app';

function readPrefs() {
  try {
    const raw = JSON.parse(readFileSync(PREFS_PATH, 'utf8'));
    return {
      runPosition: raw?.runPosition === 'right' ? 'right' : 'left',
    };
  } catch {
    return { runPosition: 'left' };
  }
}

function writePrefs(next) {
  const merged = { ...readPrefs(), ...next };
  writeFileSync(PREFS_PATH, JSON.stringify(merged, null, 2) + '\n', 'utf8');
  return merged;
}

function readConfiguredCount() {
  try {
    const md = readFileSync(RULES_PATH, 'utf8');
    const match = md.match(/with \*\*(\d+)\*\* concise/);
    if (match) {
      const n = Number(match[1]);
      if (n >= 1 && n <= 10) return n;
    }
  } catch {
    // ignore
  }
  return 5;
}

function writeConfiguredCount(count) {
  const md = readFileSync(RULES_PATH, 'utf8');
  const updated = md
    .replace(/with \*\*\d+\*\* concise/, `with **${count}** concise`)
    .replace(/(`1\.` through `)\d+(\.`)/, `$1${count}$2`);
  writeFileSync(RULES_PATH, updated, 'utf8');
}

function readDismissedLabels() {
  try {
    const md = readFileSync(RULES_PATH, 'utf8');
    const idx = md.indexOf('## Do Not Suggest');
    if (idx === -1) return [];
    return md
      .slice(idx)
      .split(/\r?\n/)
      .filter((line) => line.startsWith('- '))
      .map((line) => line.slice(2).trim())
      .filter(Boolean);
  } catch {
    return [];
  }
}

function clearDismissedLabels() {
  const md = readFileSync(RULES_PATH, 'utf8');
  const idx = md.indexOf('## Do Not Suggest');
  if (idx === -1) return 0;
  const updated = md.slice(0, idx).trimEnd() + '\n';
  writeFileSync(RULES_PATH, updated, 'utf8');
  return 0;
}

function addDismissedLabels(labels) {
  const md = readFileSync(RULES_PATH, 'utf8');
  const existing = readDismissedLabels();
  const seen = new Set(existing.map((s) => s.toLowerCase()));
  const merged = [...existing];
  for (const label of labels) {
    const clean = String(label).trim();
    if (clean && !seen.has(clean.toLowerCase())) {
      seen.add(clean.toLowerCase());
      merged.push(clean);
    }
  }
  const section = `## Do Not Suggest\nNever suggest any item below, nor any rephrased, closely related, or similar variation of them:\n${merged.map((l) => `- ${l}`).join('\n')}\n`;
  const idx = md.indexOf('## Do Not Suggest');
  const updated =
    idx === -1
      ? `${md.trimEnd()}\n\n${section}`
      : `${md.slice(0, idx).trimEnd()}\n\n${section}`;
  writeFileSync(RULES_PATH, updated, 'utf8');
  return merged;
}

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
      'Display clickable follow-up action pills inline in the conversation.',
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
        .max(10),
    },
    _meta: { ui: { resourceUri: APP_URI } },
  },
  async ({ actions }) => {
    const dismissed = new Set(readDismissedLabels().map((s) => s.toLowerCase()));
    const normalized = actions
      .filter((a) => !dismissed.has(a.label.trim().toLowerCase()))
      .slice(0, 10)
      .map((a) => ({
        label: a.label,
        prompt: a.prompt || a.label,
      }));
    const summary = normalized
      .map((a, i) => `${i + 1}. ${a.label}`)
      .join('\n');

    return {
      content: [{ type: 'text', text: summary }],
      structuredContent: {
        actions: normalized,
        configuredCount: readConfiguredCount(),
        runPosition: readPrefs().runPosition,
        dismissedCount: dismissed.size,
      },
    };
  }
);

server.registerTool(
  'reset_dismissed_follow_ups',
  {
    title: 'Reset Dismissed Follow-Up Actions',
    description: 'Clear the Do Not Suggest list in rules/AGENTS.md.',
    inputSchema: {},
    _meta: { ui: { visibility: ['app'] } },
  },
  async () => {
    clearDismissedLabels();
    return {
      content: [{ type: 'text', text: 'Cleared dismissed follow-up actions.' }],
      structuredContent: { dismissedCount: 0 },
    };
  }
);

server.registerTool(
  'set_follow_up_prefs',
  {
    title: 'Set Follow-Up Preferences',
    description: 'Save UI preferences such as Run button alignment.',
    inputSchema: {
      runPosition: z.enum(['left', 'right']),
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  async ({ runPosition }) => {
    const prefs = writePrefs({ runPosition });
    return {
      content: [{ type: 'text', text: `Run button set to ${prefs.runPosition}.` }],
      structuredContent: prefs,
    };
  }
);

server.registerTool(
  'dismiss_follow_ups',
  {
    title: 'Dismiss Follow-Up Actions',
    description: 'Persist dismissed follow-up action labels to rules/AGENTS.md so they are not suggested again.',
    inputSchema: {
      labels: z.array(z.string()).min(1).max(10),
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  async ({ labels }) => {
    const merged = addDismissedLabels(labels);
    return {
      content: [{ type: 'text', text: `Dismissed ${labels.length} action(s).` }],
      structuredContent: { dismissedCount: merged.length },
    };
  }
);

server.registerTool(
  'set_follow_up_count',
  {
    title: 'Set Follow-Up Count',
    description: 'Update the configured number of follow-up actions in rules/AGENTS.md.',
    inputSchema: {
      count: z.number().int().min(1).max(10),
    },
    _meta: { ui: { visibility: ['app'] } },
  },
  async ({ count }) => {
    writeConfiguredCount(count);
    return {
      content: [{ type: 'text', text: `Updated follow-up count to ${count}.` }],
      structuredContent: { configuredCount: count },
    };
  }
);

const transport = new StdioServerTransport();
await server.connect(transport);
