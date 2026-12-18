const videos = [...document.querySelectorAll('video')];
const motion = document.getElementById('motion');
let paused = matchMedia('(prefers-reduced-motion: reduce)').matches;
const visible = new Set();
const manual = new Set();
function update() {
  const label = paused ? 'Play videos' : 'Pause videos';
  motion.title = label;
  motion.setAttribute('aria-label', label);
  motion.querySelector('path').setAttribute('d', paused ? 'M5 3l11 7-11 7z' : 'M5 3h3v14H5zm7 0h3v14h-3z');
  videos.forEach(video => {
    if (!visible.has(video) || paused || document.hidden) video.pause();
    else if (!manual.has(video)) video.play().catch(() => {});
  });
}
motion.hidden = false;
motion.addEventListener('click', () => {
  paused = !paused;
  manual.clear();
  update();
});
const observer = new IntersectionObserver(entries => {
  for (const entry of entries) {
    if (entry.intersectionRatio >= .25) visible.add(entry.target);
    else visible.delete(entry.target);
  }
  update();
}, { threshold: [0, .25] });
videos.forEach(video => {
  video.addEventListener('pause', () => {
    if (visible.has(video) && !paused && !document.hidden) manual.add(video);
  });
  video.addEventListener('play', () => manual.delete(video));
  observer.observe(video);
});
document.addEventListener('visibilitychange', update);
const links = [...document.querySelectorAll('nav a')];
function currentSection() {
  const active = links.filter(link => document.querySelector(link.hash).getBoundingClientRect().top < window.innerHeight * .4).pop();
  links.forEach(link => {
    if (link === active) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll', currentSection, { passive: true });
currentSection();
update();

const teaser = document.querySelector('#teaser');
const chapters = document.querySelector('.chapters');
const cues = [...chapters.querySelectorAll('button')];
chapters.hidden = false;
function jumpTo(seconds) {
  teaser.currentTime = seconds;
  teaser.play().catch(() => {});
}
cues.forEach(button => button.addEventListener('click', () => jumpTo(Number(button.dataset.time))));
document.querySelector('a[href="#teaser"]').addEventListener('click', () => jumpTo(0));
function markChapter() {
  const current = cues.filter(button => Number(button.dataset.time) <= teaser.currentTime).pop();
  for (const button of cues) {
    if (button === current) button.setAttribute('aria-current', 'time');
    else button.removeAttribute('aria-current');
  }
}
teaser.addEventListener('timeupdate', markChapter);
markChapter();
