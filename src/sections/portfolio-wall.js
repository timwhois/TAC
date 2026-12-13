// HQ serves the portfolio through its media function. The friendly /api/portfolio/* paths
// are Vercel rewrites on HQ; if a deploy drops them, fall back to the function directly.
const ASSET_PATH = /^\/api\/portfolio\/asset\/([^/]+)\/([^/]+)\/(\d+)\.webp$/;
function viaMediaRoute(url, route, params = {}) {
  const target = new URL('/api/media', url);
  target.search = new URLSearchParams({ __hq_portfolio: route, ...params }).toString();
  return target.href;
}
function remapAssets(manifest, base) {
  for (const item of manifest?.items || []) for (const v of item?.variants || []) {
    if (typeof v?.url !== 'string') continue;
    try {
      const url = new URL(v.url, base);
      const m = url.pathname.match(ASSET_PATH);
      if (m) v.url = viaMediaRoute(url, 'asset', { image: m[1], digest: m[2], px: m[3] });
    } catch { /* Leave malformed URLs for normalise() to drop. */ }
  }
  return manifest;
}
async function loadManifest(url, signal) {
  const target=new URL(url);target.searchParams.set('site','ta');
  const key='hq-portfolio-ta-v2';
  try {
    const response=await fetch(target,{credentials:'omit',cache:'no-store',signal:AbortSignal.any([AbortSignal.timeout(12000),signal])});
    if(!response.ok||!response.headers.get('content-type')?.includes('application/json'))throw Error('Portfolio unavailable');
    const manifest=await response.json();
    if(manifest?.version!==1||!Array.isArray(manifest.items))throw Error('Invalid portfolio manifest');
    try{localStorage.setItem(key,JSON.stringify(manifest));}catch{}
    return manifest;
  }catch(error){
    if(signal.aborted)throw error;
    try{const previous=JSON.parse(localStorage.getItem(key));if(previous?.version===1&&Array.isArray(previous.items))return previous;}catch{}
    throw error;
  }
}

export function mountPortfolioWall(root) {
  const lifecycle = new AbortController();
  let resizeObserver, intersectionObserver;
  const listen = (target, event, handler, options = {}) =>
    target.addEventListener(event, handler, { ...options, signal: lifecycle.signal });
  const q = selector => root.querySelector(selector);
  const win = q('.pw-window'), track = q('.pw-track'), grid = q('.pw-expanded');
  const toggle = q('.pw-toggle'), pause = q('.pw-pause'), category = q('.pw-category');
  const dialog = q('.pw-viewer'), viewerImage = q('.pw-viewer-image');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const kinds = { photography: 'Photography', ai: 'Creative production', creative: 'Creative production', manual: 'Creative production' };

  let items = [], shown = [], filter = 'all', expanded = false, paused = motion.matches;
  let hover = false, touch = false, last = 0, pos = 0, loopWidth = 0;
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
    });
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
    caption.textContent = item.category || 'Selected work';
    if (item.featured) f.classList.add('pw-featured');
    btn.append(img);
    listen(btn, 'click', () => openViewer(index, btn, duplicate));
    f.append(btn, caption);
    return f;
  }

  function openViewer(index, btn, duplicate) {
    opener = duplicate ? track.firstElementChild?.querySelectorAll('.pw-open')[index] || btn : btn;
    showViewer(index);
    dialog.showModal();
  }
  function showViewer(index) {
    viewing = (index + shown.length) % shown.length;
    const item = shown[viewing];
    setImage(viewerImage, item, true);
    q('.pw-viewer-caption').textContent = [item.title || item.alt, item.category].filter(Boolean).join(' / ');
    q('.pw-prev').disabled = q('.pw-next').disabled = shown.length < 2;
  }
  listen(q('.pw-close'), 'click', () => dialog.close());
  listen(q('.pw-prev'), 'click', () => showViewer(viewing - 1));
  listen(q('.pw-next'), 'click', () => showViewer(viewing + 1));
  listen(dialog, 'click', e => { if (e.target === dialog) dialog.close(); });
  listen(dialog, 'keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    e.preventDefault();
    showViewer(viewing + (e.key === 'ArrowLeft' ? -1 : 1));
  });
  listen(dialog, 'close', () => {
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

  function packGroup(group, duplicate) {
    const ratio = item => item.variants.at(-1).width / item.variants.at(-1).height;
    for (let start=0; start<shown.length;) {
      const first=ratio(shown[start]);
      let count=first<0.83?1:Math.min(2,shown.length-start);
      if (count===2&&first>2.25&&ratio(shown[start+1])>1.5&&shown[start+2]) count=3;
      const col=document.createElement('div');
      col.className='pw-column';
      let inv=0;
      for(let n=0;n<count;n++) inv+=1/ratio(shown[start+n]);
      const scale=1/inv;
      col.style.setProperty('--pw-scale',String(scale));
      col.style.setProperty('--pw-meta-px',((count-1)*2)+'px');
      for(let n=0;n<count;n++) {
        const fig=tile(shown[start+n],start+n,duplicate);
        fig.querySelector('img').sizes='(max-width: 640px) '+Math.ceil(415*scale)+'px, '+Math.ceil(535*scale)+'px';
        col.append(fig);
      }
      group.append(col);
      start+=count;
    }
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
    packGroup(group,false);
    packGroup(duplicate,true);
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
  listen(q('.pw-controls'), 'click', e => {
    const button = e.target.closest('[data-filter]');
    if (!button) return;
    filter = button.dataset.filter;
    root.querySelectorAll('[data-filter]').forEach(b => b.setAttribute('aria-pressed', String(b === button)));
    updateCategories();
    render();
  });
  listen(category, 'change', render);
  listen(toggle, 'click', () => {
    expanded = !expanded;
    if (expanded) fillExpanded();
    else grid.replaceChildren();
    grid.hidden = !expanded;
    toggle.setAttribute('aria-expanded', String(expanded));
    toggle.querySelector('b').textContent = expanded ? '−' : '+';
    toggle.querySelector('span').textContent = expanded ? 'Collapse portfolio' : 'Explore the portfolio';
  });
  listen(pause, 'click', () => { paused = !paused; setPause(); });
  listen(motion, 'change', e => { paused = e.matches; setPause(); });
  listen(win, 'mouseenter', () => { hover = true; });
  listen(win, 'mouseleave', () => { hover = false; });
  listen(win, 'pointerdown', () => { touch = true; });
  for (const event of ['pointerup', 'pointercancel']) {
    listen(window, event, () => {
      if (touch) resumeAfter = performance.now() + 1200;
      touch = false;
    });
  }
  listen(win, 'scroll', () => {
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
  loadManifest(root.dataset.manifest, lifecycle.signal)
    .then(data => {
      items = normalise(data);
      if (lifecycle.signal.aborted || !items.length) return;
      root.querySelectorAll('[data-filter]').forEach(b => {
        b.hidden = b.dataset.filter !== 'all' && !items.some(i => i.kind === b.dataset.filter);
      });
      root.hidden = false;
      updateCategories();
      render();
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(win);
      intersectionObserver = new IntersectionObserver(entries => {
        const visible = entries[0].isIntersecting;
        if (visible && !frame) frame = requestAnimationFrame(tick);
        else if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; last = 0; }
      });
      intersectionObserver.observe(win);
    }).catch(() => {});
  return () => {
    lifecycle.abort();
    if (dialog.open) dialog.close();
    resizeObserver?.disconnect();
    intersectionObserver?.disconnect();
    if (frame) cancelAnimationFrame(frame);
  };
}
