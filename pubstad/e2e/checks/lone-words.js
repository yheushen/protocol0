// Run this function in the page (for example with page.evaluate in Playwright).
// It returns the text of every block whose last line holds 1 word. An empty list is a pass.
// Mark a block with data-skip to leave it out, for example the labels of a drawing.
export const findLoneWords = () => {
  const out = [];
  const blocks = [...document.querySelectorAll('div,span')].filter(e => !e.querySelector('div') && e.textContent.trim().split(/\s+/).length >= 2);
  for (const el of blocks) {
    if (el.closest('[data-skip]')) continue;
    const words = [];
    const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    let n;
    while ((n = w.nextNode())) {
      const re = /\S+/g; let m;
      while ((m = re.exec(n.textContent))) {
        const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length);
        const b = r.getBoundingClientRect(); if (b.width === 0) continue;
        words.push({t: m[0], top: Math.round(b.top), left: b.left});
      }
    }
    if (words.length < 2) continue;
    const lines = [];
    for (const x of words) { const L = lines.find(l => Math.abs(l.top - x.top) < 4); if (L) L.n.push(x.t); else lines.push({top: x.top, n: [x.t]}); }
    if (lines.length >= 2 && lines[lines.length - 1].n.length === 1) out.push(el.textContent.trim().replace(/\s+/g, ' '));
  }
  return [...new Set(out)];
};
