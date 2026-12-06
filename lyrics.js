(() => {
  const lyricBlocks = [
    'ytmusic-player-page ytmusic-description-shelf-renderer .description',
    'ytmusic-player-page ytmusic-lyrics-renderer .lyric-line',
    'ytmusic-player-page ytmusic-lyrics-line-renderer'
  ].join(', ');
  const state = new WeakMap();
  const activeNodes = new Set();
  const toggle = document.createElement('button');
  toggle.className = 'singalong-lyrics-toggle';
  toggle.type = 'button';
  let latin = true;
  let pending = false;

  toggle.addEventListener('click', () => {
    latin = !latin;
    update();
  });

  function update() {
    pending = false;
    activeNodes.clear();
    let firstBlock;
    for (const block of document.querySelectorAll(lyricBlocks)) {
      if (block.closest('[hidden], [aria-hidden="true"]') || !block.getClientRects().length ||
          getComputedStyle(block).visibility !== 'visible') continue;
      const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
      while (walker.nextNode()) {
        const node = walker.currentNode;
        if (activeNodes.has(node) || toggle.contains(node)) continue;
        let entry = state.get(node);
        if (!entry || (node.data !== entry.original && node.data !== entry.converted)) {
          entry = { original: node.data, converted: romanize(node.data) };
          state.set(node, entry);
        }
        if (entry.original === entry.converted) continue;
        activeNodes.add(node);
        firstBlock ??= block;
        const value = latin ? entry.converted : entry.original;
        if (node.data !== value) node.data = value;
      }
    }
    if (!firstBlock) {
      toggle.remove();
      return;
    }
    const headingAnchor = firstBlock.closest('ytmusic-lyrics-renderer, ytmusic-description-shelf-renderer') ?? firstBlock;
    if (toggle.nextElementSibling !== headingAnchor) headingAnchor.before(toggle);
    const label = latin ? 'Show original lyrics' : 'Show lyrics in Latin letters';
    if (toggle.textContent !== label) toggle.textContent = label;
  }

  const observer = new MutationObserver(() => {
    if (!pending) {
      pending = true;
      requestAnimationFrame(update);
    }
  });
  observer.observe(document.body, {
    childList: true,
    characterData: true,
    attributes: true,
    attributeFilter: ['hidden', 'aria-hidden', 'selected'],
    subtree: true
  });
  update();
})();
