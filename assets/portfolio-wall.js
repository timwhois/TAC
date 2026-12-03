(() => {
  const root = document.querySelector('.portfolio-wall');
  if (!root) return;
  const q = selector => root.querySelector(selector);
  const win = q('.pw-window'), track = q('.pw-track'), grid = q('.pw-expanded');
  const toggle = q('.pw-toggle'), pause = q('.pw-pause'), category = q('.pw-category');
  const dialog = q('.pw-viewer'), viewerImage = q('.pw-viewer-image');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const kinds = { photography: 'Photography', ai: 'AI production' };
  const preferred = root.dataset.brand === 'shootless' ? 'ai' : 'photography';
  let items = [], shown = [], filter = 'all', expanded = false, paused = motion.matches;
  let hover = false, touch = false, visible = false, last = 0, pos = 0, loopWidth = 0;
  let viewing = -1, opener = null, frame = 0, resumeAfter = 0;

  function normalise(manifest) {
    if (manifest?.version !== 1 || !Array.isArray(manifest.items)) return [];
    return manifest.items.flatMap(item => {
      if (!item || typeof item.id !== 'string' || !Object.hasOwn(kinds, item.kind) ||
          !Array.isArray(item.variants)) return [];
      const variants = item.variants.filter(v => {
        if (!v || !Number.isInteger(v.width) || !Number.isInteger(v.height) ||
            v.width <= 0 || v.height <= 0 || typeof v.url !== 'string') return false;
        try { return new URL(v.url).protocol === 'https:'; } catch { return false; }
      }).sort((a, b) => a.width - b.width);
      if (!variants.length) return [];
      const largest = variants.at(-1);
      return [{
        id: item.id, kind: item.kind,
        title: typeof item.title === 'string' ? item.title : '',
        alt: typeof item.alt === 'string' ? item.alt : '',
        category: typeof item.category === 'string' ? item.category.trim() : '',
        featured: item.featured === true,
        shape: largest.width / largest.height >= 1.35 ? 'wide' :
          largest.width / largest.height <= .87 ? 'tall' : 'square',
        variants
      }];
    }).sort((a, b) => Number(b.kind === preferred) - Number(a.kind === preferred));
  }

  function setImage(img, item, viewer = false) {
    const largest = item.variants.at(-1);
    img.width = largest.width;
    img.height = largest.height;
    img.sizes = viewer ? '(max-width: 700px) 92vw, 85vw' :
      item.shape === 'wide' ? '(max-width: 640px) 302px, (max-width: 1450px) 44vw, 640px' :
        '(max-width: 640px) 150px, (max-width: 1450px) 22vw, 320px';
    img.srcset = item.variants.map(v => `${v.url} ${v.width}w`).join(', ');
    img.src = viewer ? largest.url : item.variants[0].url;
    img.alt = item.alt || item.title || kinds[item.kind];
  }

  function tile(item, index, duplicate = false) {
    const f = document.createElement('figure');
    f.className = 'pw-tile';
    f.dataset.shape = item.shape;
    const btn = document.createElement('button');
    btn.className = 'pw-open';
    btn.type = 'button';
    btn.setAttribute('aria-label', `View ${item.alt || item.title || kinds[item.kind]}`);
    if (duplicate) btn.tabIndex = -1;
    const img = document.createElement('img');
    img.loading = 'lazy';
    img.decoding = 'async';
    setImage(img, item);
    if (duplicate) img.alt = '';
    const caption = document.createElement('figcaption');
    caption.textContent = [kinds[item.kind], item.category].filter(Boolean).join(' / ');
    if (item.featured) f.classList.add('pw-featured');
    btn.append(img);
    btn.addEventListener('click', () => openViewer(index, btn, duplicate));
    f.append(btn, caption);
    return f;
  }

  function openViewer(index, btn, duplicate) {
    opener = duplicate ? track.firstElementChild?.children[index]?.querySelector('button') || btn : btn;
    showViewer(index);
    dialog.showModal();
  }
  function showViewer(index) {
    viewing = (index + shown.length) % shown.length;
    const item = shown[viewing];
    setImage(viewerImage, item, true);
    q('.pw-viewer-caption').textContent = [item.title || item.alt, kinds[item.kind], item.category].filter(Boolean).join(' / ');
    q('.pw-prev').disabled = q('.pw-next').disabled = shown.length < 2;
  }
  q('.pw-close').addEventListener('click', () => dialog.close());
  q('.pw-prev').addEventListener('click', () => showViewer(viewing - 1));
  q('.pw-next').addEventListener('click', () => showViewer(viewing + 1));
  dialog.addEventListener('click', e => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    showViewer(viewing + (e.key === 'ArrowLeft' ? -1 : 1));
  });
  dialog.addEventListener('close', () => {
    viewerImage.removeAttribute('src');
    viewerImage.removeAttribute('srcset');
    opener?.focus({ preventScroll: true });
  });

  function updateCategories() {
    const previous = category.value;
    const names = [...new Set(items.filter(i => filter === 'all' || i.kind === filter)
      .map(i => i.category).filter(Boolean))].sort((a, b) => a.localeCompare(b));
    category.replaceChildren(new Option('All categories', ''), ...names.map(name => new Option(name, name)));
    category.value = names.includes(previous) ? previous : '';
    category.parentElement.hidden = !names.length;
  }

  function measure() {
    if (!track.firstElementChild) return;
    const groupWidth = track.firstElementChild.getBoundingClientRect().width;
    loopWidth = groupWidth > win.clientWidth + 2
      ? groupWidth + Number.parseFloat(getComputedStyle(track).columnGap || '0') : 0;
    track.lastElementChild.hidden = !loopWidth;
    pause.hidden = !loopWidth;
  }

  function render() {
    shown = items.filter(i => (filter === 'all' || i.kind === filter) &&
      (!category.value || i.category === category.value));
    track.replaceChildren();
    grid.replaceChildren();
    const group = document.createElement('div');
    group.className = 'pw-group';
    const duplicate = document.createElement('div');
    duplicate.className = 'pw-group';
    duplicate.setAttribute('aria-hidden', 'true');
    shown.forEach((item, index) => {
      group.append(tile(item, index));
      duplicate.append(tile(item, index, true));
    });
    if (expanded) fillExpanded();
    track.append(group, duplicate);
    pos = 0;
    win.scrollLeft = 0;
    measure();
  }

  function fillExpanded() {
    grid.replaceChildren(...shown.map((item, index) => tile(item, index)));
  }
  function setPause() {
    pause.textContent = paused ? 'Play scrolling' : 'Pause scrolling';
    pause.setAttribute('aria-pressed', String(paused));
  }
  q('.pw-controls').addEventListener('click', e => {
    const button = e.target.closest('[data-filter]');
    if (!button) return;
    filter = button.dataset.filter;
    root.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    updateCategories();
    render();
  });
  category.addEventListener('change', render);
  toggle.addEventListener('click', () => {
    expanded = !expanded;
    if (expanded) fillExpanded();
    else grid.replaceChildren();
    grid.hidden = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.querySelector('b').textContent = expanded ? '−' : '+';
    toggle.querySelector('span').textContent = expanded ? 'Collapse portfolio' : 'Explore the portfolio';
  });
  pause.addEventListener('click', () => { paused = !paused; setPause(); });
  motion.addEventListener('change', e => { paused = e.matches; setPause(); });
  win.addEventListener('mouseenter', () => { hover = true; });
  win.addEventListener('mouseleave', () => { hover = false; });
  win.addEventListener('pointerdown', () => { touch = true; });
  for (const event of ['pointerup', 'pointercancel']) {
    window.addEventListener(event, () => {
      if (touch) resumeAfter = performance.now() + 1200;
      touch = false;
    });
  }
  win.addEventListener('scroll', () => {
    if (Math.abs(win.scrollLeft - pos) > 1) pos = win.scrollLeft;
  }, { passive: true });
  const tick = t => {
    const dt = Math.min(50, t - (last || t));
    last = t;
    if (!paused && !expanded && !dialog.open && !hover && !touch &&
        !win.contains(document.activeElement) && !document.hidden && t > resumeAfter && loopWidth) {
      pos = (pos + dt * .025) % loopWidth;
      win.scrollLeft = pos;
    }
    frame = requestAnimationFrame(tick);
  };

  setPause();
  fetch(root.dataset.manifest, { credentials: 'omit', signal: AbortSignal.timeout(8000) })
    .then(r => { if (!r.ok) throw new Error('Portfolio unavailable'); return r.json(); })
    .then(data => {
      items = normalise(data);
      if (!items.length) return;
      root.querySelectorAll('[data-filter]').forEach(b => {
        b.hidden = b.dataset.filter !== 'all' && !items.some(i => i.kind === b.dataset.filter);
      });
      root.hidden = false;
      updateCategories();
      render();
      new ResizeObserver(measure).observe(win);
      new IntersectionObserver(entries => {
        visible = entries[0].isIntersecting;
        if (visible && !frame) frame = requestAnimationFrame(tick);
        else if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; last = 0; }
      }).observe(win);
    }).catch(() => {});
})();
