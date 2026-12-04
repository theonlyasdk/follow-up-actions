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
let selectedIndices = new Set<number>();
let dismissedIndices = new Set<number>();
let sentIndices = new Set<number>();
let configuredCount = 5;
let pendingCount = 5;
let totalDismissedCount = 0;
let runPosition: 'left' | 'right' = 'left';
let showConfig = false;
let menuPos: { top: number; left: number } | null = null;
let configStatus: string | null = null;
let isApplyingConfig = false;
let hasAnimated = false;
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
const CHECK_ICON = `<svg class="pill-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3.5 8.5L6.5 11.5L12.5 4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const SLIDERS_ICON = `<svg class="cfg-icon" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M2.5 4.5H13.5M2.5 8H13.5M2.5 11.5H13.5" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"/><circle cx="5.5" cy="4.5" r="1.4" fill="currentColor"/><circle cx="10.5" cy="8" r="1.4" fill="currentColor"/><circle cx="6.5" cy="11.5" r="1.4" fill="currentColor"/></svg>`;

function render() {
  if (currentActions.length === 0) {
    root.innerHTML = `<div class="empty">Preparing follow-up actions…</div>`;
    return;
  }

  const canSend = Boolean(app.getHostCapabilities()?.message);
  const canCallTool = Boolean(app.getHostCapabilities()?.serverTools);
  const animClass = hasAnimated ? 'no-anim' : '';
  hasAnimated = true;

  const itemsHtml = currentActions
    .slice(0, 10)
    .map((action, idx) => {
      const isSelected = selectedIndices.has(idx);
      const isDismissed = dismissedIndices.has(idx);
      const isSent = sentIndices.has(idx);
      const icon = isSelected || isSent ? CHECK_ICON : ACTION_ICON;
      return `
        <div class="pill-wrap ${animClass} ${isSelected ? 'is-selected' : ''} ${isDismissed ? 'is-dismissed' : ''} ${isSent ? 'is-sent' : ''}" style="--i:${idx}">
          <button
            type="button"
            class="action-btn"
            data-idx="${idx}"
            ${!canSend ? 'disabled' : ''}
            aria-pressed="${isSelected}"
            title="${escapeHtml(action.prompt || action.label)}"
          >
            ${icon}
            <span class="label">${escapeHtml(action.label)}</span>
          </button>
          <button
            type="button"
            class="dismiss-btn"
            data-dismiss-idx="${idx}"
            ${!canCallTool ? 'disabled' : ''}
            aria-label="${isDismissed ? 'Undo dismiss' : 'Dismiss suggestion'}"
            title="${isDismissed ? 'Undo dismiss' : 'Do not suggest again'}"
          >${isDismissed ? '↺' : '×'}</button>
        </div>
      `;
    })
    .join('');

  const configMenuHtml = showConfig
    ? `<div class="menu-backdrop" id="menu-backdrop"></div>
       <div class="menu-card" role="menu" style="${menuPos ? `top:${menuPos.top}px;left:${menuPos.left}px;` : ''}">
        <div class="menu-header">Follow-up count</div>
        <div class="menu-stepper-row">
          <button type="button" id="dec-btn" class="menu-step-btn" ${pendingCount <= 1 || isApplyingConfig ? 'disabled' : ''} aria-label="Decrease count">−</button>
          <span class="menu-step-val">${pendingCount}</span>
          <button type="button" id="inc-btn" class="menu-step-btn" ${pendingCount >= 10 || isApplyingConfig ? 'disabled' : ''} aria-label="Increase count">+</button>
        </div>
        <div class="menu-divider"></div>
        <div class="menu-pref-row">
          <span class="menu-pref-label">Run button</span>
          <div class="seg-group" role="group" aria-label="Run button side">
            <button type="button" id="pos-left-btn" class="seg-btn ${runPosition === 'left' ? 'is-active' : ''}">Left</button>
            <button type="button" id="pos-right-btn" class="seg-btn ${runPosition === 'right' ? 'is-active' : ''}">Right</button>
          </div>
        </div>
        <div class="menu-divider"></div>
        <button type="button" id="apply-now-btn" class="menu-item" ${!canSend || isApplyingConfig ? 'disabled' : ''}>
          <span>Apply to current run</span>
          <span class="menu-chevron">›</span>
        </button>
        <button type="button" id="apply-next-btn" class="menu-item" ${!canCallTool || isApplyingConfig ? 'disabled' : ''}>
          <span>Save for next run</span>
          <span class="menu-chevron">✓</span>
        </button>
        <div class="menu-divider"></div>
        <button type="button" id="reset-dismissed-btn" class="menu-item" ${!canCallTool || totalDismissedCount === 0 || isApplyingConfig ? 'disabled' : ''}>
          <span>Reset dismissed</span>
          <span class="menu-chevron">${totalDismissedCount}</span>
        </button>
      </div>`
    : '';

  const selectedCount = selectedIndices.size;
  const dismissedCount = dismissedIndices.size;
  const runLabel =
    selectedCount > 0 && dismissedCount > 0
      ? `Run ${selectedCount} · Dismiss ${dismissedCount}`
      : selectedCount > 0
        ? selectedCount === 1
          ? 'Run action'
          : `Run ${selectedCount} actions`
        : dismissedCount === 1
          ? 'Dismiss 1'
          : `Dismiss ${dismissedCount}`;
  const runBtnHtml = `<button type="button" id="send-btn" class="send-btn" ${selectedCount > 0 && !canSend ? 'disabled' : ''}>${runLabel}</button>`;
  const clearBtnHtml = `<button type="button" id="clear-btn" class="clear-btn">Clear</button>`;
  const sendBarHtml =
    selectedCount > 0 || dismissedCount > 0
      ? `<div class="send-bar ${runPosition === 'right' ? 'is-right' : ''}">
          ${runPosition === 'right' ? `${clearBtnHtml}${runBtnHtml}` : `${runBtnHtml}${clearBtnHtml}`}
        </div>`
      : '';

  root.classList.toggle('has-popup', showConfig);
  root.innerHTML = `
    <div class="header-row">
      <div class="header">${SPARK_ICON}<span>Follow-up actions</span></div>
      ${configStatus ? `<span class="cfg-status">${escapeHtml(configStatus)}</span>` : ''}
    </div>
    <div class="list">
      ${itemsHtml}
      <button type="button" id="cfg-toggle" class="action-btn ${animClass} ${showConfig ? 'is-selected' : ''}" style="--i:${Math.min(currentActions.length, 10)}" title="Configure follow-up options">
        ${SLIDERS_ICON}<span class="label">${configuredCount}</span>
      </button>
    </div>
    ${configMenuHtml}
    ${sendBarHtml}
    ${errorMessage ? `<div class="error">${escapeHtml(errorMessage)}</div>` : ''}
  `;

  root.querySelectorAll<HTMLButtonElement>('.action-btn[data-idx]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.idx);
      if (Number.isNaN(idx)) return;
      errorMessage = null;
      configStatus = null;
      dismissedIndices.delete(idx);
      if (selectedIndices.has(idx)) {
        selectedIndices.delete(idx);
      } else {
        selectedIndices.add(idx);
      }
      render();
    });
  });

  root.querySelectorAll<HTMLButtonElement>('.dismiss-btn[data-dismiss-idx]').forEach((btn) => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const idx = Number(btn.dataset.dismissIdx);
      if (Number.isNaN(idx)) return;
      errorMessage = null;
      configStatus = null;
      selectedIndices.delete(idx);
      if (dismissedIndices.has(idx)) {
        dismissedIndices.delete(idx);
      } else {
        dismissedIndices.add(idx);
      }
      render();
    });
  });

  const sendBtn = document.getElementById('send-btn');
  if (sendBtn) {
    sendBtn.addEventListener('click', () => {
      if (selectedIndices.size === 0 && dismissedIndices.size === 0) return;
      const orderedSelected = [...selectedIndices].sort((a, b) => a - b);
      const orderedDismissed = [...dismissedIndices].sort((a, b) => a - b);
      const prompts = orderedSelected
        .map((i) => currentActions[i])
        .filter(Boolean)
        .map((a) => a.prompt || a.label);
      const dismissedLabels = orderedDismissed
        .map((i) => currentActions[i]?.label)
        .filter((l): l is string => Boolean(l));

      errorMessage = null;
      orderedSelected.forEach((i) => sentIndices.add(i));
      if (orderedDismissed.length > 0) {
        const dismissedSet = new Set(orderedDismissed);
        const nextSent = new Set<number>();
        const nextActions: FollowUpAction[] = [];
        currentActions.forEach((a, idx) => {
          if (!dismissedSet.has(idx)) {
            if (sentIndices.has(idx)) nextSent.add(nextActions.length);
            nextActions.push(a);
          }
        });
        currentActions = nextActions;
        sentIndices = nextSent;
      }
      selectedIndices.clear();
      dismissedIndices.clear();
      configStatus =
        prompts.length > 0 && dismissedLabels.length > 0
          ? 'Sent & Dismissed ✓'
          : prompts.length > 0
            ? 'Sent / Queued ✓'
            : 'Dismissed ✓';
      render();

      if (dismissedLabels.length > 0 && canCallTool) {
        app
          .callServerTool({
            name: 'dismiss_follow_ups',
            arguments: { labels: dismissedLabels },
          })
          .then((res) => {
            const sc = res.structuredContent as { dismissedCount?: number } | undefined;
            if (typeof sc?.dismissedCount === 'number') {
              totalDismissedCount = sc.dismissedCount;
              render();
            }
          })
          .catch((err) => {
            errorMessage = err instanceof Error ? err.message : 'Failed to dismiss actions';
            configStatus = null;
            render();
          });
      }

      if (prompts.length > 0) {
        const text =
          prompts.length === 1
            ? prompts[0]
            : `Please do the following:\n${prompts.map((p, i) => `${i + 1}. ${p}`).join('\n')}`;
        app
          .sendMessage({
            role: 'user',
            content: [{ type: 'text', text }],
          })
          .catch((err) => {
            errorMessage = err instanceof Error ? err.message : 'Failed to send message';
            configStatus = null;
            render();
          });
      }
    });
  }

  const clearBtn = document.getElementById('clear-btn');
  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      selectedIndices.clear();
      dismissedIndices.clear();
      errorMessage = null;
      render();
    });
  }

  document.getElementById('cfg-toggle')?.addEventListener('click', (e) => {
    const btn = e.currentTarget as HTMLElement;
    showConfig = !showConfig;
    if (showConfig) {
      pendingCount = configuredCount;
      const rect = btn.getBoundingClientRect();
      const menuWidth = 236;
      const left = Math.max(4, Math.min(rect.left, window.innerWidth - menuWidth - 8));
      const top = Math.max(4, rect.bottom + 6);
      menuPos = { top, left };
    }
    configStatus = null;
    render();
  });

  document.getElementById('menu-backdrop')?.addEventListener('click', () => {
    showConfig = false;
    render();
  });

  const setRunPos = (pos: 'left' | 'right') => {
    if (runPosition === pos) return;
    runPosition = pos;
    render();
    if (canCallTool) {
      app
        .callServerTool({
          name: 'set_follow_up_prefs',
          arguments: { runPosition: pos },
        })
        .catch(() => {});
    }
  };

  document.getElementById('pos-left-btn')?.addEventListener('click', () => setRunPos('left'));
  document.getElementById('pos-right-btn')?.addEventListener('click', () => setRunPos('right'));

  document.getElementById('reset-dismissed-btn')?.addEventListener('click', async () => {
    if (isApplyingConfig || totalDismissedCount === 0) return;
    isApplyingConfig = true;
    errorMessage = null;
    render();
    try {
      await app.callServerTool({
        name: 'reset_dismissed_follow_ups',
        arguments: {},
      });
      totalDismissedCount = 0;
      showConfig = false;
      configStatus = 'Cleared dismissed ✓';
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : 'Failed to reset dismissed';
    } finally {
      isApplyingConfig = false;
      render();
    }
  });

  document.getElementById('dec-btn')?.addEventListener('click', () => {
    if (pendingCount > 1) {
      pendingCount--;
      render();
    }
  });

  document.getElementById('inc-btn')?.addEventListener('click', () => {
    if (pendingCount < 10) {
      pendingCount++;
      render();
    }
  });

  document.getElementById('apply-next-btn')?.addEventListener('click', async () => {
    if (isApplyingConfig) return;
    isApplyingConfig = true;
    errorMessage = null;
    render();
    try {
      await app.callServerTool({
        name: 'set_follow_up_count',
        arguments: { count: pendingCount },
      });
      configuredCount = pendingCount;
      showConfig = false;
      configStatus = `Saved (${pendingCount}) for next run`;
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : 'Failed to save count';
    } finally {
      isApplyingConfig = false;
      render();
    }
  });

  document.getElementById('apply-now-btn')?.addEventListener('click', async () => {
    if (isApplyingConfig) return;
    isApplyingConfig = true;
    errorMessage = null;
    render();
    try {
      if (canCallTool) {
        await app.callServerTool({
          name: 'set_follow_up_count',
          arguments: { count: pendingCount },
        });
      }
      configuredCount = pendingCount;
      showConfig = false;
      await app.sendMessage({
        role: 'user',
        content: [
          {
            type: 'text',
            text: `Regenerate ${pendingCount} follow-up actions for this response.`,
          },
        ],
      });
    } catch (err) {
      errorMessage = err instanceof Error ? err.message : 'Failed to apply count';
    } finally {
      isApplyingConfig = false;
      render();
    }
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
    .slice(0, 10);
}

app.ontoolinput = ({ arguments: args }) => {
  const actions = normalizeActions((args as { actions?: unknown })?.actions);
  if (actions.length > 0) {
    currentActions = actions;
    render();
  }
};

app.ontoolresult = (result) => {
  const structured = result.structuredContent as
    | {
        actions?: unknown;
        configuredCount?: number;
        runPosition?: 'left' | 'right';
        dismissedCount?: number;
      }
    | undefined;
  const actions = normalizeActions(structured?.actions);
  if (typeof structured?.configuredCount === 'number') {
    configuredCount = structured.configuredCount;
    pendingCount = configuredCount;
  }
  if (structured?.runPosition === 'left' || structured?.runPosition === 'right') {
    runPosition = structured.runPosition;
  }
  if (typeof structured?.dismissedCount === 'number') {
    totalDismissedCount = structured.dismissedCount;
  }
  if (actions.length > 0) {
    currentActions = actions;
    selectedIndices.clear();
    dismissedIndices.clear();
    sentIndices.clear();
    hasAnimated = false;
    configStatus = null;
    errorMessage = null;
    render();
  }
};

app.onhostcontextchanged = (ctx) => {
  applyTheme(ctx);
};

document.addEventListener('click', (e) => {
  if (!showConfig) return;
  const target = e.target as Element | null;
  if (target?.closest('.menu-card') || target?.closest('#cfg-toggle')) return;
  showConfig = false;
  render();
});

(async () => {
  await app.connect();
  applyTheme(app.getHostContext());
  render();
})();
