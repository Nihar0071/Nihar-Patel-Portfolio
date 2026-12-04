const pages = [...document.querySelectorAll('section[data-name]')];
const nav = document.getElementById('dots');

const dots = pages.map((page) => {
  const a = document.createElement('a');
  a.href = '#' + page.id;
  a.title = page.dataset.name;
  a.setAttribute('aria-label', page.dataset.name);
  nav.append(a);
  return a;
});

function mark() {
  let current = 0;
  pages.forEach((p, i) => { if (p.getBoundingClientRect().top < innerHeight * 0.5) current = i; });
  dots.forEach((d, i) => d.classList.toggle('on', i === current));
}
addEventListener('scroll', mark, { passive: true });
addEventListener('resize', mark);
mark();
