const el = (tag, cls, text) => {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (text) node.textContent = text;
  return node;
};
const link = (url, text, cls) => {
  const a = el("a", cls, text);
  a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer";
  return a;
};

const list = document.getElementById("project-list");
PROJECTS.forEach(p => {
  const card = el("article", "project");
  if (p.status === "Demo only") card.classList.add("demo");
  if (p.live) card.style.setProperty("--url", JSON.stringify(new URL(p.live).hostname));
  const thumb = el("div", "thumb");
  if (p.image) {
    const img = el("img");
    img.src = p.image; img.alt = `Screenshot of ${p.name}`; img.loading = "lazy";
    thumb.append(img);
  } else {
    thumb.append(el("span", "", p.name));
    thumb.setAttribute("aria-hidden", "true");
  }
  const body = el("div", "info");
  body.append(el("h3", "", p.name), el("p", "meta", [p.category, p.status].filter(Boolean).join(", ")), el("p", "", p.description));
  if (p.tech.length) body.append(el("p", "meta", "Built with " + p.tech.join(", ")));
  const actions = el("div", "actions");
  if (p.live) actions.append(link(p.live, p.liveLabel || "View live demo", "btn solid"));
  if (p.source) actions.append(link(p.source, "View source code", "btn"));
  body.append(actions);
  card.append(thumb, body);
  const main = p.live || p.source;
  if (main) {
    card.classList.add("clickable");
    card.addEventListener("click", e => {
      if (!e.target.closest("a,button")) window.open(main, "_blank", "noopener,noreferrer");
    });
  }
  list.append(card);
});

// Mobile menu
const menu = document.querySelector(".menu");
const links = document.getElementById("links");
const setMenu = open => {
  links.classList.toggle("open", open);
  menu.setAttribute("aria-expanded", open);
};
menu.addEventListener("click", () => setMenu(!links.classList.contains("open")));
links.addEventListener("click", e => { if (e.target.closest("a")) setMenu(false); });
document.addEventListener("keydown", e => {
  if (e.key === "Escape" && links.classList.contains("open")) { setMenu(false); menu.focus(); }
});

// Scroll progress and active nav link
const sections = [...document.querySelectorAll("main section")];
const onScroll = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  document.querySelector(".progress").style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
  let current = sections.filter(s => s.getBoundingClientRect().top < innerHeight * .4).pop();
  if (max > 0 && scrollY >= max - 2) current = sections[sections.length - 1];
  links.querySelectorAll("a").forEach(a => {
    if (current && a.hash === "#" + current.id) a.setAttribute("aria-current", "true");
    else a.removeAttribute("aria-current");
  });
};
addEventListener("scroll", onScroll, { passive: true });
onScroll();

// Gentle one-time reveal
if ("IntersectionObserver" in window && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  sections.forEach(s => { s.classList.add("reveal"); io.observe(s); });
}
