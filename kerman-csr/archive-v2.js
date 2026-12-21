(() => {
  const norm = s => s.normalize('NFKC').toLowerCase().replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\s\u200c\u200dـ]+/g,'');
  const input = document.querySelector('[data-local-search]');
  if (input) {
    const cards = [...document.querySelectorAll('.kr-main [data-filter-item]')];
    const empty = document.querySelector('[data-no-results]');
    input.addEventListener('input', () => {
      const q = norm(input.value);
      let count = 0;
      for (const card of cards) {
        card.hidden = !norm(card.textContent).includes(q);
        if (!card.hidden) count++;
      }
      if (empty) empty.hidden = Boolean(count);
    });
  }
  for (const d of document.querySelectorAll('details[data-video]')) {
    d.addEventListener('toggle', () => {
      const slot = d.querySelector('[data-video-slot]');
      if (!slot) return;
      if (!d.open) { slot.replaceChildren(); return; }
      if (!/^https:\/\/www\.aparat\.com\/video\/video\/embed\/videohash\/[a-z\d]+\/vt\/frame$/i.test(d.dataset.video)) return;
      const frame = document.createElement('iframe');
      frame.title = d.dataset.title || 'سخنرانی آرشیوی';
      frame.src = d.dataset.video;
      frame.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      const box = document.createElement('div');
      box.className = 'kr-player';
      box.append(frame);
      slot.replaceChildren(box);
    });
  }
})();
