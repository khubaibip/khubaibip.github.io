(() => {
const root = document.documentElement;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;

// Day / night: the new theme spreads in a circle from the button
const mode = document.querySelector(".mode");
const apply = () => {
  const day = root.classList.toggle("day");
  mode.textContent = day ? "Night mode" : "Day mode";
  mode.setAttribute("aria-pressed", day);
};
mode.addEventListener("click", () => {
  if (calm || !document.startViewTransition) return apply();
  const r = mode.getBoundingClientRect();
  const x = r.left + r.width / 2, y = r.top + r.height / 2;
  const end = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y));
  document.startViewTransition(apply).ready.then(() => root.animate(
    { clipPath: [`circle(0 at ${x}px ${y}px)`, `circle(${end}px at ${x}px ${y}px)`] },
    { duration: 800, easing: "ease-in-out", pseudoElement: "::view-transition-new(root)" }
  ));
});

// Hide cover images that don't exist yet
document.querySelectorAll(".cover img").forEach(img => {
  const fallback = () => {
    if (img.src.endsWith(".jpg")) img.src = img.src.replace(/jpg$/, "png");
    else img.remove();
  };
  img.addEventListener("error", fallback);
  if (img.complete && !img.naturalWidth) fallback();
});

document.querySelectorAll(".timeline li").forEach((li, i) => li.style.setProperty("--i", i));

const card = document.querySelector(".card");
card.addEventListener("click", () => {
  card.setAttribute("aria-pressed", card.classList.toggle("flipped"));
});

if (calm) return;

// Name drops in letter by letter
const h1 = document.querySelector(".hero h1");
const name = h1.textContent;
h1.setAttribute("aria-label", name);
h1.textContent = "";
h1.style.animation = "none";
let n = 0;
name.split(" ").forEach(w => {
  const word = document.createElement("span");
  word.className = "word"; word.setAttribute("aria-hidden", "true");
  [...w].forEach(c => {
    const s = document.createElement("span");
    s.className = "ch"; s.textContent = c;
    s.style.animationDelay = `${n++ * 45}ms`;
    word.append(s);
  });
  h1.append(word, " ");
});

// Parallax and card tilt
addEventListener("scroll", () => {
  if (scrollY < innerHeight) root.style.setProperty("--drift", `${scrollY * .25}px`);
}, { passive: true });
card.addEventListener("pointermove", e => {
  if (e.pointerType !== "mouse" || card.classList.contains("flipped")) return;
  const r = card.getBoundingClientRect();
  card.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - .5) * 14}deg`);
  card.style.setProperty("--rx", `${(.5 - (e.clientY - r.top) / r.height) * 14}deg`);
});
card.addEventListener("pointerleave", () => { card.style.removeProperty("--rx"); card.style.removeProperty("--ry"); });
})();

// Layout interactions
(() => {
  document.querySelectorAll("#skills .rows > div").forEach((d, i) => {
    d.style.setProperty("--i", i);
    ["png", "jpg"].forEach(ext => {
      const src = `skill-${i + 1}.${ext}`, img = new Image();
      img.onload = () => d.style.setProperty("--art", `url("${src}")`);
      img.src = src;
    });
  });
  document.querySelectorAll(".project > .thumb").forEach((t, i) => {
    const device = document.createElement("div"), phone = t.cloneNode(true);
    device.className = "device"; phone.classList.add("phone");
    phone.setAttribute("aria-hidden", "true");
    const p = PROJECTS[i];
    if (p.imagePhone) {
      const img = document.createElement("img");
      img.src = p.imagePhone; img.alt = "";
      phone.replaceChildren(img);
    } else {
      const label = document.createElement("span");
      label.textContent = p.name;
      phone.replaceChildren(label);
    }
    t.replaceWith(device); device.append(t, phone);
  });
  const boxes = [...document.querySelectorAll(".wires input")];
  boxes.forEach(b => b.addEventListener("change", () => {
    const n = boxes.filter(x => x.checked).length;
    const text = ["This account is exposed.", "Better, but still risky.", "Much stronger.", "Well protected, though nothing is 100% safe."][n];
    document.querySelector(".verdict").textContent = `${n} of 3 on. ${text}`;
  }));
  document.querySelector(".letter").addEventListener("submit", e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const body = `Dear Khubaib, I’m ${f.get("who")} and I’d like to talk about ${f.get("topic")}.`;
    location.href = `mailto:khubaibiputra@gmail.com?subject=${encodeURIComponent("Hello from your portfolio")}&body=${encodeURIComponent(body)}`;
  });
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  document.querySelectorAll("main h2").forEach(h => {
    const words = h.textContent.split(" ");
    h.setAttribute("aria-label", h.textContent);
    h.textContent = "";
    words.forEach(w => {
      const s = document.createElement("span"), i = document.createElement("i");
      s.className = "word"; s.setAttribute("aria-hidden", "true");
      i.textContent = w; s.append(i); h.append(s, " ");
    });
  });
})();

// Terminal, copy email, project details, spotlight
(() => {
  const EMAIL = "khubaibiputra@gmail.com";
  const replies = {
    help: "Commands: about, skills, goals, contact, clear",
    matrix: "Entering the matrix...",
    about: "Khubaib Illiyyin Putra, third-semester Informatics Engineering student at Universitas Serang Raya.",
    skills: "Java, Python (basic), HTML, CSS, JavaScript (fundamentals), cybersecurity (basic, exploring).",
    goals: "Cybersecurity professional or software engineer, then founder of Hikna.Co.",
    contact: `${EMAIL} and Instagram @khubaibip`
  };
  const term = document.querySelector(".term"), out = term.querySelector("output"), input = term.querySelector("input");
  let timer;
  const run = raw => {
    const cmd = raw.trim().toLowerCase();
    if (!cmd) return;
    clearInterval(timer);
    if (cmd === "matrix") dispatchEvent(new Event("matrix"));
    if (cmd === "clear") { out.textContent = ""; return; }
    const text = `$ ${cmd}\n${replies[cmd] || "Unknown command. Try help."}`;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { out.textContent = text; return; }
    let n = 0;
    out.setAttribute("aria-busy", "true");
    timer = setInterval(() => {
      out.textContent = text.slice(0, n += 2);
      if (n >= text.length) { clearInterval(timer); out.setAttribute("aria-busy", "false"); }
    }, 20);
  };
  term.querySelector("form").addEventListener("submit", e => { e.preventDefault(); run(input.value); input.value = ""; });
  term.querySelectorAll(".cmds button").forEach(b => b.addEventListener("click", () => run(b.textContent)));

  const toast = document.querySelector(".toast");
  document.querySelector(".copy").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(EMAIL); toast.textContent = "Email copied"; }
    catch { toast.textContent = EMAIL; }
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2500);
  });

  const dialog = document.querySelector(".detail");
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  document.querySelectorAll(".project").forEach((card, i) => {
    const button = document.createElement("button");
    button.type = "button"; button.className = "btn"; button.textContent = "View details";
    button.addEventListener("click", () => {
      const info = card.querySelector(".info").cloneNode(true);
      info.querySelectorAll("button").forEach(b => b.remove());
      const close = document.createElement("button");
      close.className = "btn"; close.textContent = "Close";
      close.addEventListener("click", () => dialog.close());
      const shot = PROJECTS[i].image;
      const img = document.createElement("img");
      img.src = shot; img.alt = `Screenshot of ${PROJECTS[i].name}`;
      img.onerror = () => img.remove();
      dialog.replaceChildren(...(shot ? [img] : []), info, close);
      dialog.showModal();
    });
    card.querySelector(".info .actions").append(button);
  });

  const top = document.querySelector(".top");
  addEventListener("scroll", () => top.classList.toggle("show", scrollY > innerHeight), { passive: true });
  addEventListener("pointermove", e => {
    if (e.pointerType !== "mouse") return;
    document.body.style.setProperty("--x", `${e.clientX}px`);
    document.body.style.setProperty("--y", `${e.clientY}px`);
  }, { passive: true });
})();
