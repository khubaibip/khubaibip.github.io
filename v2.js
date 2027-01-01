(() => {
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
const make = (tag, cls) => Object.assign(document.createElement(tag), { className: cls });

// Ctrl/Cmd + K: jump to any section
const jump = make("dialog", "jump");
jump.setAttribute("aria-label", "Jump to section");
document.querySelectorAll("#links a").forEach(a => jump.append(a.cloneNode(true)));
document.body.append(jump);
jump.addEventListener("click", e => { if (e.target === jump || e.target.closest("a")) jump.close(); });
addEventListener("keydown", e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); jump.open ? jump.close() : jump.showModal(); }
});
if (calm) return;

const boot = make("div", "boot");
boot.textContent = "Connecting to Khubaib";
boot.setAttribute("aria-hidden", "true");
document.body.append(boot);
setTimeout(() => boot.remove(), 1800);

// Network of nodes behind the hero, reacting to the pointer
const hero = document.querySelector(".hero"), canvas = make("canvas", "net"), ctx = canvas.getContext("2d");
canvas.setAttribute("aria-hidden", "true");
hero.prepend(canvas);
let w, h, dots, mouse = { x: -999, y: -999 }, visible = true;
const size = () => {
  w = canvas.width = hero.clientWidth; h = canvas.height = hero.clientHeight;
  dots = Array.from({ length: Math.min(80, w / 14) | 0 }, () => ({ x: Math.random() * w, y: Math.random() * h, dx: Math.random() - .5, dy: Math.random() - .5 }));
};
size(); addEventListener("resize", size);
hero.addEventListener("pointermove", e => { const r = canvas.getBoundingClientRect(); mouse = { x: e.clientX - r.left, y: e.clientY - r.top }; });
const line = (a, b, max) => {
  const d = Math.hypot(a.x - b.x, a.y - b.y);
  if (d > max) return;
  ctx.globalAlpha = 1 - d / max;
  ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
};
const draw = () => {
  if (visible) {
    ctx.clearRect(0, 0, w, h);
    ctx.strokeStyle = ctx.fillStyle = "#34d399";
    dots.forEach((p, i) => {
      p.x += p.dx * .6; p.y += p.dy * .6;
      if (p.x < 0 || p.x > w) p.dx *= -1;
      if (p.y < 0 || p.y > h) p.dy *= -1;
      ctx.globalAlpha = .8; ctx.fillRect(p.x, p.y, 2, 2);
      for (let j = i + 1; j < dots.length; j++) line(p, dots[j], 110);
      line(p, mouse, 180);
    });
  }
  requestAnimationFrame(draw);
};
draw();
new IntersectionObserver(([e]) => visible = e.isIntersecting).observe(hero);

if (!matchMedia("(pointer: fine)").matches) return;
const ring = make("div", "ring");
document.body.append(ring);
addEventListener("pointermove", e => {
  ring.style.transform = `translate(${e.clientX}px,${e.clientY}px)`;
  ring.classList.toggle("big", !!e.target.closest("a,button,label"));
});
document.querySelectorAll(".btn").forEach(b => {
  b.addEventListener("pointermove", e => {
    const r = b.getBoundingClientRect();
    b.style.translate = `${(e.clientX - r.left - r.width / 2) * .2}px ${(e.clientY - r.top - r.height / 2) * .3}px`;
  });
  b.addEventListener("pointerleave", () => b.style.translate = "");
});
document.querySelectorAll(".device").forEach(d => {
  d.addEventListener("pointermove", e => {
    const r = d.getBoundingClientRect();
    d.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - .5) * 12}deg`);
    d.style.setProperty("--rx", `${(.5 - (e.clientY - r.top) / r.height) * 12}deg`);
  });
  d.addEventListener("pointerleave", () => { d.style.removeProperty("--rx"); d.style.removeProperty("--ry"); });
});
})();
