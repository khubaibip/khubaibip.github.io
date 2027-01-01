(() => {
// Summit tracker: scrolling climbs the mountain
const path = document.querySelector(".summit path"), dot = document.querySelector(".summit circle"), label = document.querySelector(".summit span");
const climb = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  const t = max > 0 ? Math.min(scrollY / max, 1) : 0;
  if (!path.getTotalLength) return;
  // the summit sits about 61% along the path
  const total = path.getTotalLength(), pos = path.getPointAtLength(total * .613 * t);
  dot.setAttribute("cx", pos.x); dot.setAttribute("cy", pos.y);
  label.textContent = t > .97 ? "Summit reached" : `${Math.round(t * 100)}% climbed`;
};
addEventListener("scroll", climb, { passive: true }); climb();

// Password estimate: length and variety only
document.querySelector(".pw").addEventListener("input", e => {
  const v = e.target.value;
  const kinds = [/[a-z]/, /[A-Z]/, /\d/, /[^A-Za-z0-9]/].filter(r => r.test(v)).length;
  let score = Math.min(100, v.length * 5 + kinds * 10);
  if (/password|123|qwerty/i.test(v) || /^(.)\1+$/.test(v)) score = Math.min(score, 20);
  document.querySelector("meter").value = score;
  document.querySelector(".pw-out").textContent = !v ? "Waiting for input." : score < 40 ? "Weak. Make it longer and less predictable." : score < 70 ? "Fair. A longer passphrase would help." : "Strong estimate. Use it on one account only.";
});

// Phishing game with made-up examples
const rounds = [
  ["From: security@bank-verify.example.net\nYour account closes in 1 hour. Click here and enter your PIN.", 1, "Urgency plus a request for your PIN."],
  ["From: your lecturer\nThe slides from today’s class are in the usual course folder.", 0, "No link, no pressure, nothing requested."],
  ["From: prize@free-phone.example.com\nYou won! Send your one-time code to claim it.", 1, "Never share a one-time code."]
];
let i = 0, score = 0;
const mail = document.querySelector(".mail"), result = document.querySelector(".game-out");
mail.textContent = rounds[0][0];
document.querySelectorAll("[data-a]").forEach(b => b.addEventListener("click", () => {
  const [, answer, why] = rounds[i];
  const right = Number(b.dataset.a) === answer;
  if (right) score++;
  result.textContent = `${right ? "Correct." : "Not quite."} ${why}`;
  i++;
  if (i === rounds.length) { result.textContent += ` Score: ${score} of ${i}.`; i = 0; score = 0; }
  mail.textContent = rounds[i][0];
}));

// Terminal command "matrix"
addEventListener("matrix", () => {
  if (document.querySelector(".rain") || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const c = document.createElement("canvas"), x = c.getContext("2d");
  c.className = "rain"; c.width = innerWidth; c.height = innerHeight;
  document.body.append(c);
  const drops = Array.from({ length: Math.ceil(c.width / 16) }, () => Math.random() * -40);
  const timer = setInterval(() => {
    x.fillStyle = "#0002"; x.fillRect(0, 0, c.width, c.height);
    x.fillStyle = "#34d399"; x.font = "15px monospace";
    drops.forEach((y, n) => { x.fillText(Math.random() > .5 ? "1" : "0", n * 16, y * 16); drops[n]++; });
  }, 55);
  setTimeout(() => { clearInterval(timer); c.remove(); }, 4000);
});
})();
