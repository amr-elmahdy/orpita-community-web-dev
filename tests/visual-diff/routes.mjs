// Route list for the pixel diff.
//
// Three sources are merged, because none of them is complete on its own:
//   - the app/ tree, which knows every page that is not generated from data;
//   - the sitemap of the first build, which is the only place the game and article slugs appear;
//   - an index.html walk, when the build is a local directory.
// A route that is not served is dropped later, so over-listing is harmless.

import fs from 'node:fs';
import path from 'node:path';

const SKIP = new Set(['/404/', '/_not-found/']);
const PAGE = /(^|\/)page\.(tsx|ts|jsx|js)$/;

function walk(dir, out = []) {
  let entries = [];
  try {
    entries = fs.readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const entry of entries) {
    if (entry.name === 'node_modules' || entry.name.startsWith('.')) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(full, out);
    else out.push(full);
  }
  return out;
}

export function localesOf(root) {
  try {
    const source = fs.readFileSync(path.join(root, 'i18n', 'config.ts'), 'utf8');
    const list = source.match(/locales\s*=\s*\[([^\]]*)\]/);
    const found = list ? [...list[1].matchAll(/'([^']+)'|"([^"]+)"/g)].map((m) => m[1] || m[2]) : [];
    return found.length ? found : ['en'];
  } catch {
    return ['en'];
  }
}

/** Every static page under app/, with route groups dropped and [locale] expanded. */
export function routesFromApp(root) {
  const locales = localesOf(root);
  const appDir = path.join(root, 'app');
  const routes = new Set();
  for (const file of walk(appDir)) {
    if (!PAGE.test(file)) continue;
    const segments = path
      .relative(appDir, file)
      .split(path.sep)
      .slice(0, -1)
      .filter((segment) => !/^\(.*\)$/.test(segment));
    const expand = (index, acc) => {
      if (index === segments.length) {
        routes.add(acc.length ? `/${acc.join('/')}/` : '/');
        return;
      }
      const segment = segments[index];
      if (segment === '[locale]') locales.forEach((locale) => expand(index + 1, [...acc, locale]));
      // Other dynamic segments are skipped here and picked up from the sitemap.
      else if (!segment.startsWith('[')) expand(index + 1, [...acc, segment]);
    };
    expand(0, []);
  }
  return [...routes];
}

/** Every prerendered page in a built directory. */
export function routesFromDir(dir) {
  return walk(dir)
    .filter((file) => file.endsWith(`${path.sep}index.html`))
    .map((file) => {
      const rel = path.relative(dir, file).split(path.sep).slice(0, -1).join('/');
      return rel ? `/${rel}/` : '/';
    });
}

/** Paths listed in a build's sitemap.xml. */
export async function routesFromSitemap(baseUrl) {
  try {
    const response = await fetch(`${baseUrl}/sitemap.xml`);
    if (!response.ok) return [];
    const xml = await response.text();
    return [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => {
      try {
        const pathname = new URL(m[1].trim()).pathname;
        return pathname.endsWith('/') ? pathname : `${pathname}/`;
      } catch {
        return null;
      }
    }).filter(Boolean);
  } catch {
    return [];
  }
}

/**
 * @param {{ root: string, baseUrl: string, dir?: string, extra?: string[] }} options
 * @returns {Promise<string[]>} sorted routes, each with a leading and trailing slash
 */
export async function discoverRoutes({ root, baseUrl, dir, extra = [] }) {
  const all = new Set([
    ...routesFromApp(root),
    ...(dir ? routesFromDir(dir) : []),
    ...(await routesFromSitemap(baseUrl)),
    ...extra,
  ]);
  return [...all]
    .filter((route) => !SKIP.has(route))
    // "/" is a redirect to /en/, so it is the same shot as the home page under a different name.
    .filter((route) => route !== '/')
    .map((route) => (route.endsWith('/') ? route : `${route}/`))
    .sort();
}
