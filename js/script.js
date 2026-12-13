
/* ========================================
   MARTINI JOSEPH — VISION & EXPERTISE
   JAVASCRIPT INTERACTIONS
======================================== */

/* 01 — TYPING EFFECT */

const typingText = document.getElementById("typing-text");

let currentLanguage = 'fr';
let words = translations.fr.words;
let wordIndex = 0, charIndex = 0, isDeleting = false, typingTimer;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
function typeEffect() {
    if (!typingText) return;
    const word = words[wordIndex];
    charIndex += isDeleting ? -1 : 1;
    typingText.textContent = word.slice(0, charIndex);
    let speed = isDeleting ? 60 : 100;
    if (!isDeleting && charIndex === word.length) { isDeleting = true; speed = 1500; }
    else if (isDeleting && charIndex === 0) { isDeleting = false; wordIndex = (wordIndex + 1) % words.length; speed = 350; }
    typingTimer = setTimeout(typeEffect, speed);
}
function restartTyping() {
    clearTimeout(typingTimer);
    wordIndex = 0; charIndex = 0; isDeleting = false;
    if (!typingText) return;
    if (reducedMotion.matches) typingText.textContent = words.join(' ');
    else typeEffect();
}
/* 02 — SCROLL REVEAL */

const revealElements = document.querySelectorAll(
    "main > section:not(#accueil)"
);

if (
    "IntersectionObserver" in window &&
    !reducedMotion.matches
) {

    const revealObserver = new IntersectionObserver(
        (entries) => {

            entries.forEach((entry) => {

                if (entry.isIntersecting) {

                    entry.target.classList.add("visible");

                    revealObserver.unobserve(entry.target);
                }

            });

        },
        {
            threshold: 0.05
        }
    );

    revealElements.forEach((element) => {

        element.classList.add("reveal");

        revealObserver.observe(element);

    });

}
/* 03 — MOBILE MENU */

const menuToggle = document.getElementById("menu-toggle");
const navMenu = document.getElementById("nav-menu");

function closeMenu() {

    if (!menuToggle || !navMenu) return;

    menuToggle.classList.remove("active");
    navMenu.classList.remove("active");

    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", translations[currentLanguage].open);
}

if (menuToggle && navMenu) {

    menuToggle.addEventListener("click", () => {

        const isOpen = navMenu.classList.toggle("active");

        menuToggle.classList.toggle("active", isOpen);

        menuToggle.setAttribute("aria-expanded", isOpen);

        menuToggle.setAttribute(
            "aria-label",
            isOpen ? translations[currentLanguage].close : translations[currentLanguage].open
        );

    });

    navMenu.querySelectorAll("a").forEach((link) => {

        link.addEventListener("click", closeMenu);

    });

    document.addEventListener("keydown", (event) => {

        if (
            event.key === "Escape" &&
            navMenu.classList.contains("active")
        ) {
            closeMenu();
            menuToggle.focus();
        }

    });

    window.addEventListener("resize", () => {

        if (window.innerWidth > 1300) {
            closeMenu();
        }

    });

}
/* 04 — BACK TO TOP */

const backToTop = document.getElementById("back-to-top");

if (backToTop) {

    function updateBackToTop() {

        backToTop.hidden = window.scrollY <= 400;

    }

    window.addEventListener(
        "scroll",
        updateBackToTop,
        { passive: true }
    );

    updateBackToTop();

    backToTop.addEventListener("click", () => {

        window.scrollTo({
            top: 0,
            behavior: reducedMotion.matches
                ? "instant"
                : "smooth"
        });

    });

}
/* 05 — ACTIVE NAVIGATION */

const sections = document.querySelectorAll(
    "main > section[id]"
);

const navLinks = document.querySelectorAll(
    '#nav-menu a[href^="#"]'
);

function updateActiveNavigation() {

    let currentSection = "";

    const header = document.querySelector("header");

    const offset = (header?.offsetHeight || 0) + 40;

    sections.forEach((section) => {

        if (
            section.getBoundingClientRect().top <= offset
        ) {

            currentSection = section.id;

        }

    });

    const atBottom =
        window.scrollY + window.innerHeight >=
        document.documentElement.scrollHeight - 5;

    if (atBottom && sections.length) {

        currentSection = sections[sections.length - 1].id;

    }

    navLinks.forEach((link) => {

        const isActive =
            link.getAttribute("href") === "#" + currentSection;

        link.classList.toggle("active", isActive);

        if (isActive) {
            link.setAttribute("aria-current", "location");
        } else {
            link.removeAttribute("aria-current");
        }

    });

}

window.addEventListener(
    "scroll",
    updateActiveNavigation,
    { passive: true }
);

window.addEventListener(
    "resize",
    updateActiveNavigation
);

updateActiveNavigation();
/* 06 — SCROLL PROGRESS */
const scrollProgress = document.getElementById("scroll-progress");
const scrollPercentage = document.getElementById("scroll-percentage");
function updateScrollProgress() {
    const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
    const progress = totalHeight > 0 ? Math.min(100, Math.max(0, window.scrollY / totalHeight * 100)) : 0;
    if (scrollProgress) scrollProgress.style.width = progress + "%";
    if (scrollPercentage) scrollPercentage.textContent = Math.round(progress) + "%";
}
window.addEventListener("scroll", updateScrollProgress, { passive: true });
window.addEventListener("resize", updateScrollProgress);
window.addEventListener("load", updateScrollProgress);
updateScrollProgress();

/* 07 — LANGUAGE SWITCHER */
const languageSelect = document.getElementById('site-language');
function setLanguage(lang) {
    if (!Object.hasOwn(translations, lang)) lang = 'fr';
    currentLanguage = lang;
    const dict = translations[lang];
    document.documentElement.lang = lang;
    document.querySelectorAll('[data-i18n]').forEach(el => {
        const value = dict[el.dataset.i18n];
        if (typeof value === 'string') el.textContent = value;
    });
    document.title = 'Martini Joseph | ' + dict.t9;
    document.querySelector('meta[name="description"]').content = dict.description;
    document.querySelector('.hero-portrait').alt = dict.portrait;
    if (backToTop) backToTop.setAttribute('aria-label', dict.top);
    if (menuToggle) menuToggle.setAttribute('aria-label', menuToggle.classList.contains('active') ? dict.close : dict.open);
    if (languageSelect) languageSelect.value = lang;
    words = dict.words;
    restartTyping();
    updateScrollProgress();
    updateActiveNavigation();
    try { localStorage.setItem('mj-language', lang); } catch (_) {}
}
let initialLanguage = 'fr';
try { initialLanguage = localStorage.getItem('mj-language') || 'fr'; } catch (_) {}
if (languageSelect) languageSelect.addEventListener('change', () => setLanguage(languageSelect.value));
reducedMotion.addEventListener('change', restartTyping);
setLanguage(initialLanguage);
