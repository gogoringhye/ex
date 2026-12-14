/* Experience-only progressive enhancement.
 * Keep portfolio.js (routing) and experience-bento.js (archive actions) unchanged.
 * No persistent hidden state, scroll interception, external library or row animation.
 */
(() => {
  'use strict';
  const root = document.querySelector('#experience.exp-v8');
  if (!root || !('IntersectionObserver' in window) ||
      typeof Element.prototype.animate !== 'function' ||
      typeof window.matchMedia !== 'function') return;

  const preference = window.matchMedia('(prefers-reduced-motion: reduce)');
  const compact = window.matchMedia('(max-width: 640px)');
  const targets = new Map();
  const seen = new WeakSet();
  const running = new Set();
  const presets = {
    headline: { distance: 28, duration: 680, opacity: .15 },
    image: { distance: 0, duration: 640, opacity: .45, crop: true },
    title: { distance: 16, duration: 520, opacity: .3 },
    intro: { distance: 14, duration: 490, opacity: .45, delay: 75 },
    proof: { distance: 10, duration: 430, opacity: .5 },
    body:  { distance: 12, duration: 480, opacity: .45 },
    fade:  { distance: 0, duration: 300, opacity: .5 }
  };

  root.querySelectorAll('[data-ex-reveal]').forEach(element => {
    targets.set(element, presets[element.dataset.exReveal] || presets.fade);
  });
  root.querySelectorAll('.ex-section > .ex-section-head').forEach(element => {
    targets.set(element, presets.fade);
  });
  root.querySelectorAll('.ex-feature-gallery .ex-case-copy').forEach(element => {
    targets.set(element, presets.body);
  });

  function reveal(element) {
    if (seen.has(element) || preference.matches || element.closest('[hidden]')) return;
    seen.add(element);
    observer.unobserve(element);
    // Never animate the text while a reader is interacting with its controls.
    if (element.contains(document.activeElement)) return;
    const preset = targets.get(element);
    const distance = preset.distance * (compact.matches ? .65 : 1);
    try {
      const crop = preset.crop && !compact.matches;
      const frames = crop ? [
        { opacity: preset.opacity, clipPath: 'inset(0 0 12% 0)' },
        { opacity: 1, clipPath: 'inset(0 0 0 0)' }
      ] : [
        { opacity: preset.opacity, transform: `translateY(${distance}px)` },
        { opacity: 1, transform: 'translateY(0)' }
      ];
      const headlineDelay = element.dataset.exReveal === 'headline' && element.tagName === 'EM' ? 90 : 0;
      const animation = element.animate(frames, {
        duration: preset.duration * (compact.matches ? .85 : 1),
        delay: (preset.delay || 0) + headlineDelay,
        easing: 'cubic-bezier(.2,.65,.3,1)',
        fill: 'none'
      });
      running.add(animation);
      const clean = () => running.delete(animation);
      animation.finished.then(clean, clean);
    } catch {
      // Static content remains readable even if animation creation fails.
    }
  }

  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) reveal(entry.target);
    }
  }, { threshold: .08, rootMargin: '0px 0px -5% 0px' });

  function cancelAnimations() {
    running.forEach(animation => animation.cancel());
    running.clear();
  }
  function syncPreference() {
    observer.disconnect();
    cancelAnimations();
    if (!preference.matches) {
      targets.forEach((_, element) => {
        if (!seen.has(element)) observer.observe(element);
      });
    }
  }
  // Honor a preference change while the page is already open.
  if (typeof preference.addEventListener === 'function') {
    preference.addEventListener('change', syncPreference);
  } else if (typeof preference.addListener === 'function') {
    preference.addListener(syncPreference);
  }
  root.addEventListener('focusin', event => {
    // Keyboard focus should never land on a fading control.
    running.forEach(animation => {
      if (animation.effect?.target?.contains(event.target)) animation.cancel();
    });
  });
  syncPreference();
})();
