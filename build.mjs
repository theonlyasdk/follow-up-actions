import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import esbuild from 'esbuild';

const root = dirname(fileURLToPath(import.meta.url));
const outDir = join(root, 'dist');
mkdirSync(outDir, { recursive: true });

const result = await esbuild.build({
  entryPoints: [join(root, 'src', 'ui.ts')],
  bundle: true,
  minify: true,
  write: false,
  format: 'iife',
  target: 'es2022',
});

const js = result.outputFiles[0].text;

const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>
  *, *::before, *::after { box-sizing: border-box; }
  html, body {
    margin: 0;
    padding: 0;
    background: transparent;
    color: var(--color-text-primary, #1f1f1f);
    font-family: var(--font-sans, system-ui, -apple-system, sans-serif);
    font-size: 13px;
    line-height: 1.4;
  }
  #app {
    padding: 2px 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
  }
  #app.has-popup {
    min-height: 290px;
  }
  .header-row {
    display: flex;
    align-items: center;
    gap: 8px;
    width: 100%;
    margin: 0 0 8px 0;
  }
  .header {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    font-weight: 500;
    color: var(--color-text-secondary, #8e8e93);
  }
  .cfg-status {
    font-size: 11px;
    color: var(--color-text-secondary, #8e8e93);
  }
  .cfg-icon {
    width: 12px;
    height: 12px;
    opacity: 0.7;
  }
  .menu-backdrop {
    position: fixed;
    inset: 0;
    z-index: 40;
    background: transparent;
  }
  .menu-card {
    position: fixed;
    top: 32px;
    left: 4px;
    z-index: 50;
    width: 236px;
    padding: 6px;
    border-radius: 12px;
    border: 1px solid var(--color-border-primary, rgba(128, 128, 128, 0.22));
    background: var(--color-background-primary, #1c1c1e);
    box-shadow: 0 10px 28px rgba(0, 0, 0, 0.42);
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .menu-pref-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 5px 8px;
  }
  .menu-pref-label {
    font-size: 12px;
    font-weight: 500;
    color: var(--color-text-secondary, #8e8e93);
  }
  .seg-group {
    display: inline-flex;
    padding: 2px;
    border-radius: 9999px;
    border: 1px solid var(--color-border-primary, rgba(128, 128, 128, 0.22));
    background: var(--color-background-secondary, rgba(128, 128, 128, 0.08));
  }
  .seg-btn {
    border: none;
    border-radius: 9999px;
    padding: 2px 9px;
    background: transparent;
    color: var(--color-text-secondary, #8e8e93);
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.12s ease, color 0.12s ease;
  }
  .seg-btn.is-active {
    background: var(--color-background-tertiary, rgba(128, 128, 128, 0.24));
    color: var(--color-text-primary, inherit);
  }
  .menu-header {
    padding: 4px 8px 2px;
    font-size: 11.5px;
    font-weight: 500;
    color: var(--color-text-secondary, #8e8e93);
  }
  .menu-stepper-row {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 4px 8px 6px;
  }
  .menu-step-btn {
    width: 26px;
    height: 24px;
    border-radius: 6px;
    border: 1px solid var(--color-border-primary, rgba(128, 128, 128, 0.22));
    background: var(--color-background-secondary, rgba(128, 128, 128, 0.08));
    color: var(--color-text-primary, inherit);
    font-family: inherit;
    font-size: 13px;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    justify-content: center;
  }
  .menu-step-btn:hover:not(:disabled) {
    background: var(--color-background-tertiary, rgba(128, 128, 128, 0.16));
  }
  .menu-step-btn:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .menu-step-val {
    font-size: 13px;
    font-weight: 600;
  }
  .menu-divider {
    height: 1px;
    background: var(--color-border-primary, rgba(128, 128, 128, 0.18));
    margin: 4px 0;
  }
  .menu-item {
    display: flex;
    align-items: center;
    justify-content: space-between;
    width: 100%;
    padding: 7px 8px;
    border: none;
    border-radius: 8px;
    background: transparent;
    color: var(--color-text-primary, inherit);
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 500;
    text-align: left;
    cursor: pointer;
    transition: background-color 0.12s ease;
  }
  .menu-item:hover:not(:disabled) {
    background: var(--color-background-tertiary, rgba(128, 128, 128, 0.14));
  }
  .menu-item:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .menu-chevron {
    font-size: 13px;
    color: var(--color-text-secondary, #8e8e93);
  }
  .header-icon {
    width: 13px;
    height: 13px;
    flex-shrink: 0;
    color: var(--color-text-secondary, #8e8e93);
  }
  .list {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: flex-start;
    gap: 6px;
    width: 100%;
  }
  @keyframes pill-enter {
    from {
      opacity: 0;
      transform: translateY(4px) scale(0.98);
    }
    to {
      opacity: 1;
      transform: translateY(0) scale(1);
    }
  }
  .pill-wrap,
  .list > .action-btn {
    display: inline-flex;
    align-items: center;
    max-width: 100%;
    border-radius: 9999px;
    border: 1px solid var(--color-border-primary, rgba(128, 128, 128, 0.22));
    background: var(--color-background-secondary, rgba(128, 128, 128, 0.08));
    color: var(--color-text-primary, inherit);
    opacity: 0;
    animation: pill-enter 220ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    animation-delay: calc(var(--i, 0) * 35ms);
    transition: background-color 0.14s ease, border-color 0.14s ease, transform 0.12s ease, opacity 0.12s ease;
  }
  .pill-wrap.no-anim,
  .list > .action-btn.no-anim {
    opacity: 1;
    animation: none;
  }
  .pill-wrap:hover,
  .list > .action-btn:hover:not(:disabled) {
    background: var(--color-background-tertiary, rgba(128, 128, 128, 0.16));
    border-color: var(--color-border-secondary, rgba(128, 128, 128, 0.38));
    transform: translateY(-1px);
  }
  .pill-wrap.is-selected,
  .list > .action-btn.is-selected {
    background: var(--color-background-tertiary, rgba(59, 130, 246, 0.14));
    border-color: var(--color-ring-info, rgba(59, 130, 246, 0.6));
  }
  .pill-wrap.is-selected .pill-icon {
    opacity: 1;
    color: var(--color-text-info, #60a5fa);
  }
  .pill-wrap.is-dismissed {
    opacity: 0.55;
    border-style: dashed;
  }
  .pill-wrap.is-dismissed .label {
    text-decoration: line-through;
  }
  .pill-wrap.is-sent {
    border-color: var(--color-border-success, rgba(34, 197, 94, 0.45));
  }
  .pill-wrap .action-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    padding: 5px 4px 5px 11px;
    border: none;
    background: transparent;
    color: inherit;
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 500;
    line-height: 1.35;
    cursor: pointer;
    min-width: 0;
  }
  .list > .action-btn {
    gap: 6px;
    padding: 5px 11px;
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 500;
    line-height: 1.35;
    cursor: pointer;
  }
  .dismiss-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 20px;
    height: 20px;
    margin-right: 4px;
    border: none;
    border-radius: 9999px;
    background: transparent;
    color: var(--color-text-secondary, #8e8e93);
    font-family: inherit;
    font-size: 13px;
    line-height: 1;
    cursor: pointer;
    opacity: 0.55;
    transition: opacity 0.12s ease, background-color 0.12s ease, color 0.12s ease;
  }
  .pill-wrap:hover .dismiss-btn,
  .pill-wrap.is-dismissed .dismiss-btn {
    opacity: 1;
  }
  .dismiss-btn:hover:not(:disabled) {
    background: var(--color-background-primary, rgba(128, 128, 128, 0.22));
    color: var(--color-text-primary, inherit);
  }
  .pill-icon {
    width: 12px;
    height: 12px;
    flex-shrink: 0;
    opacity: 0.65;
    transition: opacity 0.14s ease, transform 0.14s ease;
  }
  .pill-wrap:hover .pill-icon {
    opacity: 1;
    transform: translateX(1px);
  }
  .action-btn:disabled,
  .dismiss-btn:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .send-bar {
    display: flex;
    align-items: center;
    justify-content: flex-start;
    width: 100%;
    gap: 8px;
    margin-top: 8px;
  }
  .send-bar.is-right {
    justify-content: flex-end;
  }
  .send-btn {
    display: inline-flex;
    align-items: center;
    padding: 5px 14px;
    border-radius: 9999px;
    border: 1px solid var(--color-ring-info, rgba(59, 130, 246, 0.55));
    background: var(--color-background-info, rgba(59, 130, 246, 0.16));
    color: var(--color-text-primary, inherit);
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.14s ease, transform 0.12s ease, opacity 0.12s ease;
  }
  .send-btn:hover:not(:disabled) {
    background: var(--color-background-tertiary, rgba(59, 130, 246, 0.25));
  }
  .send-btn:active:not(:disabled) {
    transform: scale(0.97);
  }
  .send-btn:disabled {
    opacity: 0.55;
    cursor: default;
  }
  .clear-btn {
    background: transparent;
    border: none;
    padding: 4px 6px;
    color: var(--color-text-secondary, #8e8e93);
    font-family: inherit;
    font-size: 12px;
    cursor: pointer;
  }
  .clear-btn:hover:not(:disabled) {
    color: var(--color-text-primary, inherit);
  }
  .label {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
  }
  .status {
    flex-shrink: 0;
    font-size: 11px;
    color: var(--color-text-secondary, #8e8e93);
  }
  @media (prefers-reduced-motion: reduce) {
    .action-btn {
      opacity: 1;
      animation: none;
      transition: background-color 0.12s ease, border-color 0.12s ease;
    }
    .action-btn:hover:not(:disabled),
    .action-btn:active:not(:disabled),
    .action-btn:hover:not(:disabled) .pill-icon {
      transform: none;
    }
  }
  .empty {
    color: var(--color-text-secondary, #6b7280);
    font-size: 12px;
    padding: 4px 0;
  }
  .error {
    margin-top: 6px;
    font-size: 12px;
    color: var(--color-text-danger, #ef4444);
  }
</style>
</head>
<body>
  <div id="app"></div>
  <script>${js}</script>
</body>
</html>`;

writeFileSync(join(outDir, 'app.html'), html, 'utf8');
console.log('Built dist/app.html (' + html.length + ' bytes)');

await esbuild.build({
  entryPoints: [join(root, 'server.mjs')],
  bundle: true,
  minify: true,
  platform: 'node',
  format: 'esm',
  target: 'node20',
  outfile: join(outDir, 'server.mjs'),
  banner: {
    js: "import { createRequire } from 'node:module'; const require = createRequire(import.meta.url);",
  },
});
console.log('Built dist/server.mjs');
