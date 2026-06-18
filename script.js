const header = document.querySelector("[data-header]");
const menuToggle = document.querySelector("[data-menu-toggle]");
const nav = document.querySelector("[data-nav]");
const navLinks = [...document.querySelectorAll(".main-nav a[href^='#']:not(.search-link)")];
const hero = document.querySelector(".hero");
const heroTitle = document.querySelector("[data-hero-title]");
const heroForeground = document.querySelector("[data-hero-foreground]");
const animatedItems = document.querySelectorAll("[data-animate]");
const counters = document.querySelectorAll("[data-count]");

const setHeaderState = () => {
  header.classList.toggle("scrolled", window.scrollY > 20);
};

const setActiveNavLink = () => {
  const currentPosition = window.scrollY + window.innerHeight * 0.38;
  let activeId = "home";

  navLinks.forEach((link) => {
    const targetId = link.getAttribute("href").slice(1);
    const target = document.getElementById(targetId);

    if (target && target.offsetTop <= currentPosition) {
      activeId = targetId;
    }
  });

  navLinks.forEach((link) => {
    link.classList.toggle("active", link.getAttribute("href") === `#${activeId}`);
  });
};

const setHeroDepth = () => {
  if (!hero || !heroTitle || !heroForeground) return;

  const heroRect = hero.getBoundingClientRect();
  const progress = Math.min(Math.max(-heroRect.top / (hero.offsetHeight * 0.62), 0), 1);
  const titleShift = progress * 330;
  const foregroundShift = progress * 4;
  const foregroundScale = 1.015 + progress * 0.003;

  heroTitle.style.setProperty("--hero-title-shift", `${titleShift}px`);
  heroForeground.style.transform = `translate3d(0, ${foregroundShift}px, 0) scale(${foregroundScale})`;
};

setHeaderState();
setActiveNavLink();
setHeroDepth();
window.addEventListener("scroll", setHeaderState, { passive: true });
window.addEventListener("scroll", setActiveNavLink, { passive: true });
window.addEventListener("scroll", setHeroDepth, { passive: true });
window.addEventListener("resize", setHeroDepth);
window.addEventListener("resize", setActiveNavLink);

menuToggle.addEventListener("click", () => {
  const isOpen = nav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(isOpen));
});

nav.addEventListener("click", (event) => {
  if (event.target.closest("a")) {
    nav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }
});

const runCounter = (counter) => {
  if (counter.dataset.done) return;
  counter.dataset.done = "true";

  const target = Number(counter.dataset.count);
  const duration = 1200;
  const start = performance.now();

  const tick = (now) => {
    const progress = Math.min((now - start) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    counter.textContent = `+${Math.round(target * eased)}`;

    if (progress < 1) {
      requestAnimationFrame(tick);
    }
  };

  requestAnimationFrame(tick);
};

const observer = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;

      entry.target.classList.add("is-visible");
      entry.target.querySelectorAll("[data-count]").forEach(runCounter);
      if (entry.target.matches("[data-count]")) runCounter(entry.target);
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.18 }
);

animatedItems.forEach((item, index) => {
  item.style.transitionDelay = `${Math.min(index % 5, 4) * 80}ms`;
  observer.observe(item);
});

counters.forEach((counter) => observer.observe(counter));
