// 1. Light/dark: the button flips the "light" class on <html>; style.css does the rest.
document.getElementById("theme").addEventListener("click", () => {
  const light = document.documentElement.classList.toggle("light");
  localStorage.setItem("theme", light ? "light" : "dark");
});

// 2. Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// 3. Fade sections in as they scroll into view
const reveal = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting) {
      e.target.classList.add("in");
      reveal.unobserve(e.target);
    }
  }
}, { threshold: 0.12 });
document.querySelectorAll(".section").forEach((s) => {
  s.classList.add("reveal");
  reveal.observe(s);
});

// 4. Hero starfield: stars twinkle slowly, drift a little with your cursor,
//    and the ones near the cursor glow brighter.
const canvas = document.getElementById("sky");
const ctx = canvas.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
let w, h, stars = [];
let mouse = { x: -999, y: -999 }, drift = { x: 0, y: 0 }, target = { x: 0, y: 0 };

function makeStars() {
  const count = Math.round((w * h) / 2600);       // density scales with screen size
  stars = Array.from({ length: count }, () => ({
    x: Math.random() * w,
    y: Math.random() * h,
    r: Math.random() < 0.08 ? 1.6 + Math.random() : 0.4 + Math.random() * 0.9,
    depth: 0.2 + Math.random() * 0.8,              // closer stars move more
    phase: Math.random() * Math.PI * 2,
    speed: 0.5 + Math.random() * 1.5,
  }));
}

function resize() {
  const dpr = window.devicePixelRatio || 1;
  w = canvas.clientWidth;
  h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  makeStars();
  draw(0);
}

function draw(t) {
  const rgb = getComputedStyle(document.documentElement).getPropertyValue("--star").trim();
  drift.x += (target.x - drift.x) * 0.05;
  drift.y += (target.y - drift.y) * 0.05;
  ctx.clearRect(0, 0, w, h);
  for (const s of stars) {
    const x = s.x + drift.x * s.depth;
    const y = s.y + drift.y * s.depth;
    const twinkle = still ? 0.8 : 0.55 + 0.45 * Math.sin(t / 1000 * s.speed + s.phase);
    const near = Math.max(0, 1 - Math.hypot(x - mouse.x, y - mouse.y) / 140);
    ctx.fillStyle = `rgba(${rgb}, ${Math.min(1, twinkle * 0.8 + near * 0.6)})`;
    ctx.beginPath();
    ctx.arc(x, y, s.r + near * 1.4, 0, Math.PI * 2);
    ctx.fill();
  }
}

// Only animate while the hero is on screen, to save battery.
let visible = true;
new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(canvas);
function loop(t) {
  if (visible) draw(t);
  requestAnimationFrame(loop);
}

const hero = canvas.parentElement;
hero.addEventListener("pointermove", (e) => {
  const r = canvas.getBoundingClientRect();
  mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
  target = { x: (mouse.x / w - 0.5) * -24, y: (mouse.y / h - 0.5) * -24 };
  if (still) draw(0);
});
hero.addEventListener("pointerleave", () => {
  mouse = { x: -999, y: -999 };
  target = { x: 0, y: 0 };
  if (still) draw(0);
});
window.addEventListener("resize", resize);
// Redraw when the theme changes so the stars match the new colors.
new MutationObserver(() => draw(performance.now()))
  .observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

resize();
if (!still) requestAnimationFrame(loop);
