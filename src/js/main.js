const menuBtn = document.getElementById("menu-btn");
const mobileMenu = document.getElementById("mobile-menu");
const iconOpen = document.getElementById("icon-open");
const iconClose = document.getElementById("icon-close");

function setMenu(open) {
    if (!menuBtn || !mobileMenu) return;

    mobileMenu.classList.toggle("opacity-0", !open);
    mobileMenu.classList.toggle("pointer-events-none", !open);
    mobileMenu.classList.toggle("-translate-y-2", !open);
    menuBtn.setAttribute("aria-expanded", String(open));
    menuBtn.setAttribute("aria-label", open ? "Cerrar menú" : "Abrir menú");
    iconOpen?.classList.toggle("hidden", open);
    iconClose?.classList.toggle("hidden", !open);
}

menuBtn?.addEventListener("click", () => {
    setMenu(menuBtn.getAttribute("aria-expanded") !== "true");
});

mobileMenu?.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => setMenu(false));
});

document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") setMenu(false);
});

/* ---------- Header, navegación activa y botón "volver arriba" ---------- */
const header = document.getElementById("site-header");
const backToTop = document.getElementById("back-to-top");
const navItems = [...document.querySelectorAll(".nav-item")];
const sections = navItems
    .map((link) => document.querySelector(link.getAttribute("href")))
    .filter(Boolean);

function updateOnScroll() {
    const y = window.scrollY;

    if (header) {
        header.style.backgroundColor = y > 10 ? "rgba(11,37,69,0.97)" : "";
        header.classList.toggle("shadow-lg", y > 10);
        header.classList.toggle("shadow-black/20", y > 10);
    }

    if (backToTop) {
        backToTop.classList.toggle("opacity-0", y < 400);
        backToTop.classList.toggle("translate-y-4", y < 400);
    }

    let current = "";
    sections.forEach((section) => {
        if (section.getBoundingClientRect().top <= 140) current = section.id;
    });
    navItems.forEach((link) => {
        link.classList.toggle("text-brand", link.getAttribute("href") === `#${current}`);
    });
}

window.addEventListener("scroll", updateOnScroll, { passive: true });
updateOnScroll();

backToTop?.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
});

/* ---------- Revelado de secciones al hacer scroll ---------- */
const revealSelectors = [
    "section:not(#inicio) h2",
    "#inicio + section > div > div",
    "#nosotros img",
    "#nosotros .divide-y > div",
    "#equipo article",
    "#servicios article",
    "#contacto form",
    "#contacto > div > div:first-child",
    "#horarios .grid > div",
    "footer .grid > div",
];

const revealElements = [...new Set(revealSelectors.flatMap((selector) => [...document.querySelectorAll(selector)]))];

revealElements.forEach((element, index) => {
    element.classList.add("reveal");
    element.style.setProperty("--d", `${(index % 4) * 0.08}s`);
});

const revealObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                entry.target.classList.add("is-visible");
                revealObserver.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.08, rootMargin: "0px 0px -30px 0px" }
);

revealElements.forEach((element) => revealObserver.observe(element));

// Fallback: asegura que todo sea visible aunque no se haya scrolleado
setTimeout(() => {
    revealElements.forEach((element) => element.classList.add("is-visible"));
}, 1200);

/* ---------- Contadores animados ---------- */
function animateCount(element) {
    const target = parseFloat(element.dataset.count);
    const decimals = parseInt(element.dataset.decimals || "0", 10);
    const suffix = element.dataset.suffix || "";
    const duration = 1500;
    const start = performance.now();

    function frame(now) {
        const progress = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const value = target * eased;
        element.textContent = value.toFixed(decimals) + suffix;
        if (progress < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
}

const counters = [...document.querySelectorAll("[data-count]")];
const counterObserver = new IntersectionObserver(
    (entries) => {
        entries.forEach((entry) => {
            if (entry.isIntersecting) {
                animateCount(entry.target);
                counterObserver.unobserve(entry.target);
            }
        });
    },
    { threshold: 0.5 }
);

counters.forEach((counter) => counterObserver.observe(counter));

setTimeout(() => {
    counters.forEach((counter) => {
        const decimals = parseInt(counter.dataset.decimals || "0", 10);
        counter.textContent = parseFloat(counter.dataset.count).toFixed(decimals) + (counter.dataset.suffix || "");
    });
}, 2000);

/* ---------- Limpiar clases de entrada para liberar los hover ----------
   Las animaciones con fill-mode "forwards" fijan opacity/translate y evitan
   que las utilidades hover puedan aplicar sus transformaciones. */
function clearEntranceClasses(element) {
    // Fijamos el estado final antes de quitar la animación para evitar
    // que quede opacidad/translate residuales si la pestaña está oculta.
    element.style.opacity = "1";
    element.style.translate = "none";
    element.classList.remove("hero-in", "reveal", "is-visible");
    element.style.removeProperty("--d");
}

document.addEventListener("animationend", (event) => {
    const element = event.target;
    if (!(element instanceof Element)) return;
    if (element.classList.contains("hero-in") || element.classList.contains("reveal")) {
        clearEntranceClasses(element);
    }
});

// Respaldo: si la animación no se dispara (pestaña en segundo plano, etc.)
setTimeout(() => {
    document.querySelectorAll(".hero-in, .reveal.is-visible").forEach(clearEntranceClasses);
}, 2500);

/* ---------- Año dinámico ---------- */
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();
