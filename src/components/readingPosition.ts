/** Keep the visible passage in place while a font change reflows the reader. */
export function captureReadingPosition() {
  const article = document.querySelector('.reader-copy');
  if (!article || window.scrollY === 0) return;

  const top = Math.max(0, document.querySelector('.reader-toolbar')?.getBoundingClientRect().bottom ?? 0);
  const middle = Math.max(top, window.innerHeight / 2);
  const blocks = article.querySelectorAll('h1, h2, h3, h4, p, li, dt, dd, tr, summary, figure');
  let closest: Element | undefined;
  let distance = Infinity;
  for (const block of blocks) {
    const rect = block.getBoundingClientRect();
    if (!rect.height || rect.bottom <= top || rect.top >= window.innerHeight) continue;
    const gap = Math.max(rect.top - middle, middle - rect.bottom, 0);
    if (gap < distance) {
      closest = block;
      distance = gap;
      if (gap === 0) break;
    }
  }
  if (!closest) return;
  const block = closest;
  const before = block.getBoundingClientRect();
  const fraction = Math.min(1, Math.max(0, (middle - before.top) / before.height));
  const originalY = before.top + before.height * fraction;
  return () => {
    const after = block.getBoundingClientRect();
    window.scrollBy({ top: after.top + after.height * fraction - originalY, behavior: 'instant' });
  };
}
