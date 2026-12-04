import {
  App,
  applyDocumentTheme,
  applyHostStyleVariables,
} from '@modelcontextprotocol/ext-apps';

interface FollowUpAction {
  label: string;
  prompt?: string;
}

const root = document.getElementById('app')!;
const app = new App({ name: 'Follow-Up Actions', version: '1.0.0' }, {});

let currentActions: FollowUpAction[] = [];
let sendingIndex: number | null = null;
let sentIndex: number | null = null;
let errorMessage: string | null = null;

function applyTheme(ctx: ReturnType<App['getHostContext']>) {
  if (!ctx) return;
  if (ctx.theme) applyDocumentTheme(ctx.theme);
  if (ctx.styles?.variables) applyHostStyleVariables(ctx.styles.variables);
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

const SPARK_ICON = `<svg class="header-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 1.5L9.4 5.6L13.5 7L9.4 8.4L8 12.5L6.6 8.4L2.5 7L6.6 5.6L8 1.5Z" stroke="currentColor" stroke-width="1.35" stroke-linejoin="round"/></svg>`;
const ACTION_ICON = `<svg class="pill-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 4.5V8.5C3.5 9.60457 4.39543 10.5 5.5 10.5H12.5M12.5 10.5L9.75 7.75M12.5 10.5L9.75 13.25" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function render() {
  if (currentActions.length === 0) {
    root.innerHTML = `<div class="empty">Preparing follow-up actions…</div>`;
    return;
  }

  const canSend = Boolean(app.getHostCapabilities()?.message);

  const itemsHtml = currentActions
    .slice(0, 5)
    .map((action, idx) => {
      const isSending = sendingIndex === idx;
      const isSent = sentIndex === idx;
      const suffix = isSending
        ? '<span class="status">…</span>'
        : isSent
          ? '<span class="status">✓</span>'
          : '';
      return `
        <button
          type="button"
          class="action-btn ${isSent ? 'is-sent' : ''}"
          style="--i:${idx}"
          data-idx="${idx}"
          ${!canSend || sendingIndex !== null ? 'disabled' : ''}
          title="${escapeHtml(action.prompt || action.label)}"
        >
          ${ACTION_ICON}
          <span class="label">${escapeHtml(action.label)}</span>
          ${suffix}
        </button>
      `;
    })
    .join('');

  root.innerHTML = `
    <div class="header">${SPARK_ICON}<span>Follow-up actions</span></div>
    <div class="list">${itemsHtml}</div>
    ${errorMessage ? `<div class="error">${escapeHtml(errorMessage)}</div>` : ''}
  `;

  root.querySelectorAll<HTMLButtonElement>('.action-btn').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.dataset.idx);
      const action = currentActions[idx];
      if (!action || sendingIndex !== null) return;

      errorMessage = null;
      sendingIndex = idx;
      render();

      try {
        await app.sendMessage({
          role: 'user',
          content: [{ type: 'text', text: action.prompt || action.label }],
        });
        sentIndex = idx;
      } catch (err) {
        errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      } finally {
        sendingIndex = null;
        render();
      }
    });
  });
}

function normalizeActions(raw: unknown): FollowUpAction[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (typeof item === 'string') return { label: item, prompt: item };
      if (item && typeof item === 'object' && 'label' in item) {
        const obj = item as { label: unknown; prompt?: unknown };
        const label = String(obj.label ?? '').trim();
        const prompt = obj.prompt ? String(obj.prompt).trim() : label;
        return label ? { label, prompt } : null;
      }
      return null;
    })
    .filter((x): x is FollowUpAction => x !== null)
    .slice(0, 5);
}

app.ontoolinput = ({ arguments: args }) => {
  const actions = normalizeActions((args as { actions?: unknown })?.actions);
  if (actions.length > 0) {
    currentActions = actions;
    render();
  }
};

app.ontoolresult = (result) => {
  const structured = result.structuredContent as { actions?: unknown } | undefined;
  const actions = normalizeActions(structured?.actions);
  if (actions.length > 0) {
    currentActions = actions;
    sentIndex = null;
    errorMessage = null;
    render();
  }
};

app.onhostcontextchanged = (ctx) => {
  applyTheme(ctx);
};

(async () => {
  await app.connect();
  applyTheme(app.getHostContext());
  render();
})();
