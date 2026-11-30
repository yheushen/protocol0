// Check 1. Links: every link inside a site and every anchor resolves. Every link to another site
// is on the list in config.json. The check prints the placeholders and passes with them.
import { test, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';
import { sitePages, fileFor, config, FOLDERS } from './lib/pages.ts';

const pages = sitePages();

function ids(html: string): Set<string> {
  return new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
}

function anchors(html: string): { href: string; tag: string }[] {
  return [...html.matchAll(/<a\b[^>]*>/g)].map((m) => {
    const href = m[0].match(/\shref="([^"]*)"/)?.[1];
    return { href: href === undefined ? '' : href.replace(/&amp;/g, '&'), tag: m[0] };
  });
}

/** The folder in dist for a full address of 1 of the 2 sites, or null. */
function ownSite(href: string): { folder: string; path: string } | null {
  for (const [id, folder] of Object.entries(FOLDERS)) {
    const base = String(config.sites[id] ?? '').replace(/\/$/, '');
    if (base && (href === base || href.startsWith(base + '/') || href.startsWith(base + '#'))) {
      return { folder, path: href.slice(base.length) || '/' };
    }
  }
  return null;
}

for (const p of pages) {
  test(`links resolve on ${p.name}`, () => {
    const html = readFileSync(p.file, 'utf8');
    const problems: string[] = [];
    for (const { href, tag } of anchors(html)) {
      if (/\sdata-placeholder="/.test(tag)) {
        const key = tag.match(/data-placeholder="([^"]+)"/)![1];
        if (href !== '#') problems.push(`placeholder ${key} points to ${href} and not to #`);
        continue;
      }
      if (!href) { problems.push(`a link without an address: ${tag}`); continue; }
      if (href === '#') { problems.push(`a link to # that is not a placeholder: ${tag}`); continue; }
      if (href.startsWith('mailto:')) {
        // The address must be the contact value of config.json. The pilot link may add the subject "Pubstad pilot" and nothing else.
        const ok = config.contact && (href === 'mailto:' + config.contact || href === 'mailto:' + config.contact + '?subject=Pubstad%20pilot');
        if (!ok) problems.push(`a mail link that is not the contact value of config.json: ${href}`);
        continue;
      }
      let folder = p.folder;
      let path = href;
      if (/^[a-z]+:/i.test(href)) {
        const own = ownSite(href);
        if (!own) {
          const allowed = [...(config.outsideLinks as string[]), config.github, config.npm, config.pilotForm, config.releases?.mac, config.releases?.windows].filter(Boolean);
          const ok = allowed.some((a: string) => href === a || href.startsWith(a.replace(/\/$/, '') + '/'));
          if (!ok) problems.push(`a link to another site that is not on the list in config.json: ${href}`);
          continue;
        }
        folder = own.folder;
        path = own.path;
      } else if (href.startsWith('#')) {
        path = p.path + href;
      } else if (!href.startsWith('/')) {
        problems.push(`a relative link (the sites use links that start with /): ${href}`);
        continue;
      }
      const target = fileFor(folder, path);
      if (!target) { problems.push(`a link to a page that does not exist: ${href}`); continue; }
      const hash = path.split('#')[1];
      if (hash && !ids(readFileSync(target, 'utf8')).has(decodeURIComponent(hash))) problems.push(`an anchor that does not exist: ${href}`);
    }
    expect(problems, problems.join('\n')).toEqual([]);
  });
}

test('the placeholders are listed', () => {
  // Every link that waits for a value of config.json, on every page. The check passes with them.
  const found = new Map<string, Set<string>>();
  for (const p of pages) {
    for (const { tag } of anchors(readFileSync(p.file, 'utf8'))) {
      const key = tag.match(/data-placeholder="([^"]+)"/)?.[1];
      if (!key) continue;
      if (!found.has(key)) found.set(key, new Set());
      found.get(key)!.add(p.folder + p.path);
    }
  }
  const lines = [...found.entries()].sort().map(([k, where]) => `  ${k}: on ${where.size} page(s)`);
  console.log(found.size ? `Placeholders that wait for a value in config.json:\n${lines.join('\n')}` : 'No placeholders.');
});
