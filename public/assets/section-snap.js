/* Directional section snap (laptop/desktop only).
   After a scroll comes to rest: if it moved past THRESHOLD of a screen away from the
   section it started on, glide to the next/previous section; otherwise settle back.
   Sections taller than a screen (e.g. an expanded gallery) scroll freely inside and
   only snap at their ends. Shared by shootless.co.uk and thirdaxis.co.uk.
   Config: data-sections (selector list) and data-nav (sticky nav selector). */
(() => {
  'use strict';
  const script = document.currentScript;
  const sectionSel = script?.dataset.sections || 'main > section';
  const navSel = script?.dataset.nav || 'nav';
  const THRESHOLD = 0.15;
  const media = matchMedia('(min-width:1025px) and (min-height:600px)');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  const root = document.documentElement;
  let rest = scrollY, gliding = false, glideTimer = 0, idleTimer = 0, pointerDown = false;

  const navHeight = () => document.querySelector(navSel)?.getBoundingClientRect().height || 0;
  const maxScroll = () => root.scrollHeight - innerHeight;

  function snapPoints() {
    const nav = navHeight(), fit = innerHeight - nav, points = new Set([0, Math.round(maxScroll())]);
    const freeZones = [];
    for (const el of document.querySelectorAll(sectionSel)) {
      if (el.hidden) continue;
      const r = el.getBoundingClientRect();
      if (!r.height) continue;
      const top = Math.round(r.top + scrollY - nav);
      points.add(top);
      if (r.height > fit + 4) {
        const end = Math.round(top + r.height - fit);
        points.add(end);
        freeZones.push([top, end]);
      }
    }
    return { points: [...points].filter(p => p >= 0 && p <= maxScroll() + 1).sort((a, b) => a - b), freeZones, fit };
  }

  function glide(top) {
    if (Math.abs(top - scrollY) < 2) { rest = top; return; }
    gliding = true;
    scrollTo({ top, behavior: reduce.matches ? 'auto' : 'smooth' });
    clearTimeout(glideTimer);
    glideTimer = setTimeout(() => { gliding = false; rest = scrollY; }, 900);
  }

  function settle() {
    if (!media.matches || pointerDown) return;
    if (gliding) { gliding = false; clearTimeout(glideTimer); rest = scrollY; return; }
    // Leave open dialogs and in-page selections alone.
    if (document.querySelector('dialog[open]') || document.body.style.overflow === 'hidden') { rest = scrollY; return; }
    const pos = scrollY;
    const { points, freeZones, fit } = snapPoints();
    if (freeZones.some(([a, b]) => pos > a + 1 && pos < b - 1)) { rest = pos; return; }
    if (points.includes(Math.round(pos))) { rest = pos; return; }
    let lower = 0, upper = points[points.length - 1];
    for (const p of points) { if (p <= pos) lower = p; else { upper = p; break; } }
    const down = pos >= rest;
    const moved = down ? pos - lower : upper - pos;
    const far = moved > fit * THRESHOLD;
    glide(down ? (far ? upper : lower) : (far ? lower : upper));
  }

  function onScroll() {
    clearTimeout(idleTimer);
    // Fallback for browsers without 'scrollend' (and a safety net for those with it).
    idleTimer = setTimeout(settle, 'onscrollend' in window ? 400 : 140);
  }

  function enable() { root.classList.toggle('js-section-snap', media.matches); rest = scrollY; }
  enable();
  media.addEventListener('change', enable);
  addEventListener('scroll', onScroll, { passive: true });
  // Fresh input during a glide hands control back to the visitor.
  for (const type of ['wheel', 'touchstart', 'keydown']) addEventListener(type, () => { if (gliding) { gliding = false; clearTimeout(glideTimer); } }, { passive: true });
  if ('onscrollend' in window) addEventListener('scrollend', () => { clearTimeout(idleTimer); settle(); });
  addEventListener('pointerdown', e => { if (e.target === root || e.clientX > root.clientWidth) pointerDown = true; });
  addEventListener('pointerup', () => { if (pointerDown) { pointerDown = false; settle(); } });
  // Anchor links and keyboard jumps count as a deliberate destination.
  addEventListener('hashchange', () => { setTimeout(() => { rest = scrollY; }, 900); });
})();
