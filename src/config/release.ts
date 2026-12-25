/**
 * The console release this site describes: its captures, its extras and its
 * news. `npm run check:release` fails when GitHub has a newer one, so the site
 * cannot fall behind unnoticed. The download page is built with its files, then
 * asks GitHub for the newest release in the visitor's browser.
 */
export const release = {
  version: '0.10.0',
} as const;
