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
  .header {
    display: inline-flex;
    align-items: center;
    gap: 5px;
    font-size: 12px;
    font-weight: 500;
    color: var(--color-text-secondary, #8e8e93);
    margin: 0 0 8px 0;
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
  .action-btn {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    width: auto;
    max-width: 100%;
    text-align: left;
    padding: 5px 11px;
    border-radius: 9999px;
    border: 1px solid var(--color-border-primary, rgba(128, 128, 128, 0.22));
    background: var(--color-background-secondary, rgba(128, 128, 128, 0.08));
    color: var(--color-text-primary, inherit);
    font-family: inherit;
    font-size: 12.5px;
    font-weight: 500;
    line-height: 1.35;
    cursor: pointer;
    opacity: 0;
    animation: pill-enter 220ms cubic-bezier(0.22, 1, 0.36, 1) forwards;
    animation-delay: calc(var(--i, 0) * 35ms);
    transition: background-color 0.14s ease, border-color 0.14s ease, transform 0.12s ease, opacity 0.12s ease;
  }
  .pill-icon {
    width: 12px;
    height: 12px;
    flex-shrink: 0;
    opacity: 0.65;
    transition: opacity 0.14s ease, transform 0.14s ease;
  }
  .action-btn:hover:not(:disabled) {
    background: var(--color-background-tertiary, rgba(128, 128, 128, 0.16));
    border-color: var(--color-border-secondary, rgba(128, 128, 128, 0.38));
    transform: translateY(-1px);
  }
  .action-btn:hover:not(:disabled) .pill-icon {
    opacity: 1;
    transform: translateX(1px);
  }
  .action-btn:active:not(:disabled) {
    transform: scale(0.97);
  }
  .action-btn:disabled {
    opacity: 0.55;
    cursor: default;
  }
  .action-btn.is-sent {
    border-color: var(--color-border-success, rgba(34, 197, 94, 0.45));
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
