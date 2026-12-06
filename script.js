// ---- Mobile menu ----
const menuBtn = document.getElementById("menuBtn");
const nav = document.getElementById("nav");
menuBtn.addEventListener("click", () => {
  const open = nav.classList.toggle("open");
  menuBtn.setAttribute("aria-expanded", String(open));
});
nav.querySelectorAll("a").forEach((a) =>
  a.addEventListener("click", () => {
    nav.classList.remove("open");
    menuBtn.setAttribute("aria-expanded", "false");
  })
);

// ---- Theme toggle (remembered in localStorage) ----
const themeBtn = document.getElementById("themeBtn");
function applyTheme(theme) {
  document.documentElement.dataset.theme = theme;
  themeBtn.textContent = theme === "dark" ? "Light mode" : "Dark mode";
}
let saved = null;
try { saved = localStorage.getItem("theme"); } catch (e) {}
applyTheme(saved || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light"));
themeBtn.addEventListener("click", () => {
  const next = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  applyTheme(next);
  try { localStorage.setItem("theme", next); } catch (e) {}
});

// ---- Highlight the nav link of the section in view ----
const links = [...nav.querySelectorAll("a")];
const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        links.forEach((l) => l.classList.toggle("active", l.getAttribute("href") === "#" + entry.target.id));
      }
    });
  },
  { rootMargin: "-40% 0px -55% 0px" }
);
document.querySelectorAll("section[id]").forEach((s) => observer.observe(s));

// ---- Skill bars fill when scrolled into view ----
const skillObserver = new IntersectionObserver((entries, obs) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.querySelectorAll("li").forEach((li) => {
        li.querySelector("i").style.width = li.dataset.level + "%";
      });
      obs.unobserve(entry.target);
    }
  });
}, { threshold: 0.3 });
skillObserver.observe(document.getElementById("skillList"));

// ---- Contact form validation ----
const form = document.getElementById("contactForm");
const status = document.getElementById("formStatus");
const rules = {
  name: (v) => (v.trim().length < 2 ? "Enter your name (at least 2 characters)." : ""),
  email: (v) => (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()) ? "" : "Enter a valid email address."),
  message: (v) => (v.trim().length < 10 ? "Write a message of at least 10 characters." : ""),
};
function validateField(field) {
  const msg = rules[field.name](field.value);
  form.querySelector(`[data-for="${field.name}"]`).textContent = msg;
  field.classList.toggle("invalid", Boolean(msg));
  return !msg;
}
form.addEventListener("input", (e) => { if (rules[e.target.name]) validateField(e.target); });
form.addEventListener("submit", (e) => {
  e.preventDefault();
  const ok = ["name", "email", "message"].map((n) => validateField(form.elements[n])).every(Boolean);
  if (!ok) { status.textContent = ""; return; }
  // Frontend-only: opens the visitor's email app with the message filled in.
  const subject = encodeURIComponent("Portfolio message from " + form.name.value.trim());
  const body = encodeURIComponent(form.message.value.trim() + "\n\nFrom: " + form.email.value.trim());
  window.location.href = `mailto:you@example.com?subject=${subject}&body=${body}`;
  status.textContent = "Opening your email app. Thanks for reaching out!";
  form.reset();
});

document.getElementById("year").textContent = new Date().getFullYear();
