// 1. Dark mode: the button flips the "dark" class on <html>; style.css does the rest.
document.getElementById("theme").addEventListener("click", () => {
  const dark = document.documentElement.classList.toggle("dark");
  localStorage.setItem("theme", dark ? "dark" : "light");
});

// 2. Footer year
document.getElementById("year").textContent = new Date().getFullYear();

// 3. Fade sections in as they scroll into view
const reveal = new IntersectionObserver((entries) => {
  for (const e of entries) {
    if (e.isIntersecting) {
      e.target.classList.add("in");
      e.target.querySelectorAll(".card").forEach((c) => c.classList.add("seen"));
      reveal.unobserve(e.target);
    }
  }
}, { threshold: 0.12 });
document.querySelectorAll(".section").forEach((s) => {
  s.classList.add("reveal");
  reveal.observe(s);
});

// 4. Hero background: a grid of dots that swell and turn orange near your cursor.
const canvas = document.getElementById("dots");
const ctx = canvas.getContext("2d");
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
const GAP = 28;
let w, h, mouse = { x: -999, y: -999 };

function resize() {
  const dpr = window.devicePixelRatio || 1;
  w = canvas.clientWidth;
  h = canvas.clientHeight;
  canvas.width = w * dpr;
  canvas.height = h * dpr;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  draw();
}

function draw() {
  const css = getComputedStyle(document.documentElement);
  const line = css.getPropertyValue("--line").trim();
  const accent = css.getPropertyValue("--accent").trim();
  ctx.clearRect(0, 0, w, h);
  for (let x = GAP / 2; x < w; x += GAP) {
    for (let y = GAP / 2; y < h; y += GAP) {
      const d = Math.hypot(x - mouse.x, y - mouse.y);
      const near = Math.max(0, 1 - d / 160);       // 1 right under the cursor, 0 far away
      ctx.fillStyle = near > 0.15 ? accent : line;
      ctx.globalAlpha = near > 0.15 ? 0.25 + near * 0.6 : 1;
      ctx.beginPath();
      ctx.arc(x, y, 1.4 + near * 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}

if (!still) {
  const hero = canvas.parentElement;
  hero.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse = { x: e.clientX - r.left, y: e.clientY - r.top };
    requestAnimationFrame(draw);
  });
  hero.addEventListener("pointerleave", () => {
    mouse = { x: -999, y: -999 };
    requestAnimationFrame(draw);
  });
}
window.addEventListener("resize", resize);
// Redraw when the theme changes so the dots match the new colors.
new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
resize();
