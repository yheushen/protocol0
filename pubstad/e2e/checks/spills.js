// Run this function in the page. It returns every text that spills out of its own box
// or out of its parent box. An empty list is a pass. data-skip leaves a block out.
export const findSpills = () => { const out=[]; for (const e of document.querySelectorAll('div,span')) { if (e.closest('[data-skip]')) continue;
  if (!e.textContent.trim() || e.querySelector('div')) continue;
  const p = e.parentElement; if (!p) continue;
  const r = e.getBoundingClientRect(), q = p.getBoundingClientRect();
  if (e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow === 'visible' && e.clientWidth > 0) out.push('self: ' + e.textContent.trim().slice(0, 70));
  else if (r.right > q.right + 1 && getComputedStyle(p).overflow === 'visible' && r.width < 2000) out.push('parent: ' + e.textContent.trim().slice(0, 70)); }
  return [...new Set(out)]; };
