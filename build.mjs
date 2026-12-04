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
  .inline-cfg {
    display: flex;
    flex-direction: column;
    gap: 8px;
    width: 100%;
    margin-top: 8px;
    padding: 8px 10px;
    border-radius: 10px;
    border: 1px solid var(--color-border-primary, rgba(128, 128, 128, 0.22));
    background: var(--color-background-secondary, rgba(128, 128, 128, 0.08));
    animation: pill-enter 160ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
  }
  .cfg-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: 8px 14px;
    width: 100%;
  }
  .pref-row {
    display: flex;
    align-items: center;
    gap: 6px;
    width: 100%;
  }
  .pref-input {
    flex: 1;
    min-width: 0;
    padding: 4px 10px;
    border-radius: 9999px;
    border: 1px solid var(--color-border-primary, rgba(128, 128, 128, 0.25));
    background: var(--color-background-primary, rgba(0, 0, 0, 0.15));
    color: var(--color-text-primary, inherit);
    font-family: inherit;
    font-size: 12px;
    outline: none;
  }
  .pref-input:focus {
    border-color: var(--color-ring-info, rgba(59, 130, 246, 0.6));
  }
  .pref-chips {
    display: flex;
    flex-wrap: wrap;
    gap: 5px;
  }
  .pref-chip {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    padding: 2px 6px 2px 9px;
    border-radius: 9999px;
    border: 1px solid var(--color-border-primary, rgba(128, 128, 128, 0.22));
    background: var(--color-background-primary, rgba(128, 128, 128, 0.1));
    font-size: 11.5px;
    color: var(--color-text-secondary, #8e8e93);
  }
  .pref-rm {
    border: none;
    background: transparent;
    color: inherit;
    font-family: inherit;
    font-size: 13px;
    line-height: 1;
    padding: 0 2px;
    cursor: pointer;
    opacity: 0.7;
  }
  .pref-rm:hover:not(:disabled) {
    opacity: 1;
    color: var(--color-text-primary, inherit);
  }
  .cfg-group {
    display: inline-flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 6px;
  }
  .cfg-label {
    font-size: 11.5px;
    font-weight: 500;
    color: var(--color-text-secondary, #8e8e93);
  }
  .stepper {
    display: inline-flex;
    align-items: center;
    border-radius: 9999px;
    border: 1px solid var(--color-border-primary, rgba(128, 128, 128, 0.25));
    overflow: hidden;
  }
  .step-btn {
    background: transparent;
    border: none;
    color: var(--color-text-primary, inherit);
    font-family: inherit;
    font-size: 12px;
    padding: 2px 7px;
    cursor: pointer;
  }
  .step-btn:hover:not(:disabled) {
    background: var(--color-background-tertiary, rgba(128, 128, 128, 0.16));
  }
  .step-btn:disabled {
    opacity: 0.4;
    cursor: default;
  }
  .step-val {
    font-size: 12px;
    font-weight: 600;
    min-width: 18px;
    text-align: center;
  }
  .cfg-btn {
    padding: 3px 10px;
    border-radius: 9999px;
    border: 1px solid var(--color-border-primary, rgba(128, 128, 128, 0.25));
    background: transparent;
    color: var(--color-text-primary, inherit);
    font-family: inherit;
    font-size: 11.5px;
    font-weight: 500;
    cursor: pointer;
    transition: background-color 0.12s ease, opacity 0.12s ease;
  }
  .cfg-btn.primary {
    border-color: var(--color-ring-info, rgba(59, 130, 246, 0.55));
    background: var(--color-background-info, rgba(59, 130, 246, 0.16));
  }
  .cfg-btn:hover:not(:disabled) {
    background: var(--color-background-tertiary, rgba(128, 128, 128, 0.16));
  }
  .cfg-btn:disabled {
    opacity: 0.45;
    cursor: default;
  }
  .seg-group {
    display: inline-flex;
    padding: 2px;
    border-radius: 9999px;
    border: 1px solid var(--color-border-primary, rgba(128, 128, 128, 0.22));
    background: var(--color-background-primary, rgba(128, 128, 128, 0.08));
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
