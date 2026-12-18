'use strict';

// Start only visible demonstration videos; respect reduced-motion preferences.
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const autoVideos = [...document.querySelectorAll('video[data-autoplay]')];
const manuallyPaused = new WeakSet();
const visibleVideos = new Set();
autoVideos.forEach(video => {
  video.addEventListener('pointerdown', () => manuallyPaused.add(video));
  video.addEventListener('keydown', () => manuallyPaused.add(video));
});
function updatePlayback(video) {
  if (document.hidden || reducedMotion.matches || !visibleVideos.has(video)) {
    video.pause();
  } else if (!manuallyPaused.has(video)) {
    video.play().catch(() => { /* Native controls remain available. */ });
  }
}
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    entries.forEach(({target, isIntersecting}) => {
      if (isIntersecting) visibleVideos.add(target);
      else visibleVideos.delete(target);
      updatePlayback(target);
    });
  }, {threshold: 0.35});
  autoVideos.forEach(video => observer.observe(video));
}
document.addEventListener('visibilitychange', () => autoVideos.forEach(updatePlayback));
reducedMotion.addEventListener('change', () => autoVideos.forEach(updatePlayback));

const tabs = [...document.querySelectorAll('[role="tab"]')];
function selectTab(tab, focus = false) {
  tabs.forEach(item => {
    const active = item === tab;
    item.setAttribute('aria-selected', String(active));
    item.tabIndex = active ? 0 : -1;
    const panel = document.getElementById(item.getAttribute('aria-controls'));
    panel.hidden = !active;
    if (!active) panel.querySelectorAll('video').forEach(video => video.pause());
  });
  if (focus) tab.focus();
}
tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', event => {
    let next;
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
    if (event.key === 'Home') next = 0;
    if (event.key === 'End') next = tabs.length - 1;
    if (next !== undefined) { event.preventDefault(); selectTab(tabs[next], true); }
  });
});
document.querySelectorAll('details').forEach(details => {
  details.addEventListener('toggle', () => {
    if (!details.open) details.querySelectorAll('video').forEach(video => video.pause());
  });
});
