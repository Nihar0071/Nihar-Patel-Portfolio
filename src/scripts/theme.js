const root = document.documentElement;
const buttons = [...document.querySelectorAll('#themes button')];
const still = matchMedia('(prefers-reduced-motion: reduce)');

function apply(name) {
  root.dataset.theme = name;
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.set === name)));
  dispatchEvent(new Event('themechange'));
}

// The new theme flows out from the button that was pressed.
function choose(button) {
  const name = button.dataset.set;
  if (name === root.dataset.theme) return;
  try { localStorage.setItem('theme', name); } catch {}
  if (!document.startViewTransition || still.matches) return apply(name);
  const r = button.getBoundingClientRect();
  const cx = r.left + r.width / 2;
  const cy = r.top + r.height / 2;
  const R = Math.hypot(Math.max(cx, innerWidth - cx), Math.max(cy, innerHeight - cy));
  document.startViewTransition(() => apply(name)).ready.then(() =>
    root.animate(
      { clipPath: [`circle(0px at ${cx}px ${cy}px)`, `circle(${R}px at ${cx}px ${cy}px)`] },
      { duration: 900, easing: 'cubic-bezier(.65,0,.35,1)', pseudoElement: '::view-transition-new(root)' },
    ),
  ).catch(() => {});
}

buttons.forEach((b) => b.addEventListener('click', () => choose(b)));
apply(root.dataset.theme);
