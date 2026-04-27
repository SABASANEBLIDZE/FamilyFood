const navbar = document.getElementById("navbar");
const menuToggle = document.getElementById("menuToggle");
const menuClose = document.getElementById("menuClose");
const mobileMenu = document.getElementById("mobileMenu");
const navLinks = Array.from(document.querySelectorAll(".nav-link"));
const menuLinks = Array.from(document.querySelectorAll(".mobile-menu__nav a"));
const sections = Array.from(document.querySelectorAll("[data-section]"));
const revealItems = Array.from(document.querySelectorAll("[data-reveal]"));
const counters = Array.from(document.querySelectorAll("[data-counter]"));
const productRail = document.getElementById("productsRail");
const productButtons = Array.from(document.querySelectorAll("[data-scroll-products]"));
const heroParallax = document.getElementById("heroParallax");
const parallaxPanels = Array.from(document.querySelectorAll(".parallax-panel"));
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

const setNavbarState = () => {
  navbar.classList.toggle("is-scrolled", window.scrollY > 24);
};

const openMenu = () => {
  mobileMenu.classList.add("is-open");
  document.body.classList.add("menu-open");
  menuToggle.setAttribute("aria-expanded", "true");
};

const closeMenu = () => {
  mobileMenu.classList.remove("is-open");
  document.body.classList.remove("menu-open");
  menuToggle.setAttribute("aria-expanded", "false");
};

menuToggle?.addEventListener("click", () => {
  const expanded = menuToggle.getAttribute("aria-expanded") === "true";
  if (expanded) {
    closeMenu();
  } else {
    openMenu();
  }
});

menuClose?.addEventListener("click", closeMenu);

mobileMenu?.addEventListener("click", (event) => {
  if (event.target === mobileMenu) {
    closeMenu();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    closeMenu();
  }
});

[...navLinks, ...menuLinks].forEach((link) => {
  link.addEventListener("click", (event) => {
    const targetId = link.getAttribute("href");
    if (!targetId || !targetId.startsWith("#")) {
      return;
    }

    const target = document.querySelector(targetId);
    if (!target) {
      return;
    }

    event.preventDefault();
    target.scrollIntoView({ behavior: prefersReducedMotion.matches ? "auto" : "smooth", block: "start" });
    closeMenu();
  });
});

const sectionObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      const activeId = `#${entry.target.id}`;
      navLinks.forEach((link) => {
        link.classList.toggle("active", link.getAttribute("href") === activeId);
      });
    });
  },
  {
    rootMargin: "-45% 0px -40% 0px",
    threshold: 0.1,
  }
);

sections.forEach((section) => sectionObserver.observe(section));

revealItems.forEach((item) => {
  const delay = item.dataset.delay ? `${item.dataset.delay}ms` : "0ms";
  item.style.setProperty("--reveal-delay", delay);
});

const revealObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.classList.add("is-visible");
      observer.unobserve(entry.target);
    });
  },
  {
    threshold: 0.18,
    rootMargin: "0px 0px -8% 0px",
  }
);

revealItems.forEach((item) => revealObserver.observe(item));

const animateCounter = (element) => {
  const target = Number(element.dataset.counter || 0);
  const duration = 1400;
  const startTime = performance.now();

  const step = (currentTime) => {
    const progress = Math.min((currentTime - startTime) / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3);
    element.textContent = Math.round(target * eased).toLocaleString("en-US");

    if (progress < 1) {
      requestAnimationFrame(step);
    }
  };

  requestAnimationFrame(step);
};

const counterObserver = new IntersectionObserver(
  (entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      animateCounter(entry.target);
      observer.unobserve(entry.target);
    });
  },
  { threshold: 0.5 }
);

counters.forEach((counter) => counterObserver.observe(counter));

productButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (!productRail) {
      return;
    }

    const direction = Number(button.dataset.scrollProducts || 1);
    const amount = Math.min(productRail.clientWidth * 0.85, 420) * direction;
    productRail.scrollBy({ left: amount, behavior: prefersReducedMotion.matches ? "auto" : "smooth" });
  });
});

let ticking = false;

const updateParallax = () => {
  const scrollY = window.scrollY;

  if (heroParallax) {
    heroParallax.style.transform = `scale(1.05) translate3d(0, ${scrollY * 0.08}px, 0)`;
  }

  parallaxPanels.forEach((panel, index) => {
    const offset = (scrollY * (index === 0 ? 0.03 : 0.018)).toFixed(2);
    panel.style.transform = `translate3d(0, ${offset}px, 0)`;
  });

  ticking = false;
};

const onScroll = () => {
  setNavbarState();

  if (prefersReducedMotion.matches || ticking) {
    return;
  }

  ticking = true;
  requestAnimationFrame(updateParallax);
};

window.addEventListener("scroll", onScroll, { passive: true });
window.addEventListener("resize", setNavbarState);

document.getElementById("year").textContent = new Date().getFullYear();
setNavbarState();

if (!prefersReducedMotion.matches) {
  updateParallax();
}

