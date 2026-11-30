// Wider versions of the 2 reference checks (checks/lone-words.js and spills.js).
// The reference checks look only at div and span. These run the same tests on the other tags
// that hold text (p, li, headings, cells, links, buttons and more), so a page cannot pass by
// putting its text in tags the reference checks do not read. The tests run both versions.

export const findLoneWordsWide = () => {
  const TEXT = 'p,li,h1,h2,h3,h4,h5,h6,td,th,dt,dd,figcaption,summary,label,blockquote,a,button,strong,em,small,caption,legend';
  const BLOCK = 'div,p,li,ul,ol,table,h1,h2,h3,h4,h5,h6,pre,figure,section,article,header,footer,nav,dl';
  const out = [];
  const blocks = [...document.querySelectorAll(TEXT)].filter((e) => !e.closest('pre') && !e.querySelector(BLOCK) && e.textContent.trim().split(/\s+/).length >= 2);
  for (const el of blocks) {
    if (el.closest('[data-skip]')) continue;
    // Text that is not shown (display none, or inside a closed menu) cannot show a lone word.
    if (!el.checkVisibility()) continue;
    const words = [];
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const re = /\S+/g;
      let m;
      while ((m = re.exec(n.textContent))) {
        const r = document.createRange();
        r.setStart(n, m.index);
        r.setEnd(n, m.index + m[0].length);
        const b = r.getBoundingClientRect();
        if (b.width === 0) continue;
        words.push({ t: m[0], top: Math.round(b.top), left: b.left });
      }
    }
    if (words.length < 2) continue;
    const lines = [];
    for (const x of words) {
      const L = lines.find((l) => Math.abs(l.top - x.top) < 4);
      if (L) L.n.push(x.t);
      else lines.push({ top: x.top, n: [x.t] });
    }
    if (lines.length >= 2 && lines[lines.length - 1].n.length === 1) out.push(el.tagName.toLowerCase() + ': ' + el.textContent.trim().replace(/\s+/g, ' '));
  }
  return [...new Set(out)];
};

export const findSpillsWide = () => {
  const TEXT = 'p,li,h1,h2,h3,h4,h5,h6,td,th,dt,dd,figcaption,summary,label,blockquote,a,button';
  const BLOCK = 'div,p,li,ul,ol,table,h1,h2,h3,h4,h5,h6,section,article,header,footer,nav,dl';
  const out = [];
  for (const e of document.querySelectorAll(TEXT)) {
    if (e.closest('[data-skip]') || e.closest('pre')) continue;
    if (!e.checkVisibility()) continue;
    if (!e.textContent.trim() || e.querySelector(BLOCK)) continue;
    const p = e.parentElement;
    if (!p) continue;
    const r = e.getBoundingClientRect();
    const q = p.getBoundingClientRect();
    const cs = getComputedStyle(e);
    if (e.scrollWidth > e.clientWidth + 1 && cs.overflow === 'visible' && e.clientWidth > 0 && cs.display !== 'inline') out.push('self: ' + e.tagName.toLowerCase() + ': ' + e.textContent.trim().slice(0, 70));
    else if (r.right > q.right + 1 && getComputedStyle(p).overflow === 'visible' && r.width < 2000) out.push('parent: ' + e.tagName.toLowerCase() + ': ' + e.textContent.trim().slice(0, 70));
  }
  return [...new Set(out)];
};

/** true when the page scrolls sideways. */
export const scrollsSideways = () => document.documentElement.scrollWidth > window.innerWidth + 1;

/**
 * Split words in titles: a word of a title (h1 to h6 and the big titles of the pages) that breaks across 2 lines.
 * A browser does this when the box is too narrow for the word and the page allows a break inside a word
 * (overflow-wrap: break-word, word-break, or a hyphen the browser inserts). A word that wraps at a hyphen of its own
 * text counts as 2 words, so "Yheu-Shen" may wrap after the hyphen.
 */
export const findSplitTitleWords = () => {
  const TITLES = 'h1,h2,h3,h4,h5,h6,.title,.sec-h,.d-title,.film-cap-title,[class$="-title"]';
  const out = [];
  for (const el of document.querySelectorAll(TITLES)) {
    if (el.closest('[data-skip]') || !el.checkVisibility()) continue;
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const re = /[^\s-]+-?/g;
      let m;
      while ((m = re.exec(n.textContent))) {
        const r = document.createRange();
        r.setStart(n, m.index);
        r.setEnd(n, m.index + m[0].length);
        const rects = [...r.getClientRects()].filter((q) => q.width > 0);
        if (rects.length < 2) continue;
        const tops = rects.map((q) => Math.round(q.top));
        if (Math.max(...tops) - Math.min(...tops) >= 4) out.push(`${el.tagName.toLowerCase()}: "${m[0]}" in "${el.textContent.trim().replace(/\s+/g, ' ').slice(0, 60)}"`);
      }
    }
  }
  return [...new Set(out)];
};
