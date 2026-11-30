// Check 10. Access: @axe-core/playwright finds no fault rated serious or critical.
// Every link and button shows a visible outline when it has the keyboard focus.
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import { sitePages } from './lib/pages.ts';

for (const p of sitePages()) {
  test(`axe finds no serious or critical fault on ${p.name}`, async ({ page }) => {
    const problems: string[] = [];
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(p.url);
      await page.evaluate(() => document.fonts.ready);
      const result = await new AxeBuilder({ page }).analyze();
      for (const v of result.violations.filter((v) => v.impact === 'serious' || v.impact === 'critical')) {
        problems.push(`${width}: ${v.impact}: ${v.id}: ${v.help} (${v.nodes.length}x, first: ${v.nodes[0]?.target.join(' ')})`);
      }
    }
    expect(problems, problems.join('\n')).toEqual([]);
  });

  test(`every link and button shows a focus outline on ${p.name}`, async ({ page }) => {
    const problems: string[] = [];
    for (const width of [1440, 390]) {
      await page.setViewportSize({ width, height: 900 });
      await page.goto(p.url);
      // 1 press of Tab puts the page in keyboard mode, as for a person who uses the keyboard.
      await page.keyboard.press('Tab');
      const found = await page.evaluate(() => {
        const out: string[] = [];
        const items = [...document.querySelectorAll<HTMLElement>('a[href], button, summary, [tabindex]:not([tabindex="-1"])')];
        for (const el of items) {
          if (!el.checkVisibility()) continue;
          el.focus();
          if (document.activeElement !== el) { out.push(`cannot take the focus: ${el.outerHTML.slice(0, 80)}`); continue; }
          const cs = getComputedStyle(el);
          const outline = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 1;
          const ring = cs.boxShadow !== 'none';
          if (!outline && !ring) out.push(`no visible outline: ${(el.textContent || el.getAttribute('aria-label') || '').trim().slice(0, 50) || el.outerHTML.slice(0, 80)}`);
        }
        return out;
      });
      for (const f of found) problems.push(`${width}: ${f}`);
    }
    expect([...new Set(problems)], problems.join('\n')).toEqual([]);
  });
}
