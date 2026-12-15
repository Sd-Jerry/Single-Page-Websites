/* ============ SHARED BEHAVIOR ============ */

/* Called by include.js AFTER header.html has been loaded into the page */
function initHeader() {
    const header = document.getElementById('siteHeader');
    const toggle = document.getElementById('navToggle');
    const nav = document.getElementById('mainNav');
    if (!header || !toggle || !nav) return;

    const setMenu = (open) => {
        header.classList.toggle('menu-open', open);
        toggle.setAttribute('aria-expanded', String(open));
        toggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    };

    // open / close with the hamburger
    toggle.addEventListener('click', () => setMenu(!header.classList.contains('menu-open')));

    // close when a link is tapped, Escape is pressed, or the page is clicked outside
    nav.querySelectorAll('a').forEach((a) => a.addEventListener('click', () => setMenu(false)));
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') setMenu(false); });
    document.addEventListener('click', (e) => { if (!header.contains(e.target)) setMenu(false); });
    window.addEventListener('resize', () => { if (window.innerWidth > 1100) setMenu(false); });

    // shrink header after scrolling
    const onScroll = () => header.classList.toggle('scrolled', window.scrollY > 20);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });

    highlightActiveLink(nav);
}

/* Highlights the menu link of the section currently on screen (home page) */
function highlightActiveLink(nav) {
    const links = [...nav.querySelectorAll('.nav-link')];
    const setActive = (id) => {
        links.forEach((l) => l.classList.toggle('active', l.getAttribute('href').endsWith('#' + id)));
    };

    const sections = links
        .map((l) => document.getElementById(l.getAttribute('href').split('#')[1]))
        .filter(Boolean);
    if (!sections.length) return;

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => { if (entry.isIntersecting) setActive(entry.target.id); });
    }, { rootMargin: '-40% 0px -55% 0px' });

    sections.forEach((s) => observer.observe(s));
}

/* ============ HOME HERO SLIDER (Swiper.js) ============ */
(function () {
    const slider = document.querySelector('.hero-swiper');
    if (typeof Swiper === 'undefined') {
        console.error('Hero slider: Swiper was not loaded. Check the vendor/swiper path in index.html.');
        return;
    }

    const hero = slider.closest('.hero');
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const AUTOPLAY_DELAY = 5500; // milliseconds per slide

    const currentEl = hero.querySelector('.hero-current');
    const totalEl = hero.querySelector('.hero-total');
    const total = slider.querySelectorAll('.swiper-slide').length; // count BEFORE Swiper adds loop clones
    const pad = (n) => String(n).padStart(2, '0');

    if (totalEl) totalEl.textContent = '/ ' + pad(total);
    hero.style.setProperty('--hero-delay', AUTOPLAY_DELAY + 'ms'); // progress bar length = slide time

    // Hide the text first, then let Swiper start so the first slide animates in
    hero.classList.add('is-ready');
    void hero.offsetWidth; // force the browser to apply the hidden state first

    new Swiper(slider, {
        loop: true,
        speed: 1100,
        effect: 'fade',
        fadeEffect: { crossFade: true },
        grabCursor: true,
        keyboard: { enabled: true },
        autoplay: reduceMotion ? false : {
            delay: AUTOPLAY_DELAY,
            disableOnInteraction: false,
            pauseOnMouseEnter: true,
        },
        navigation: { prevEl: '.hero-prev', nextEl: '.hero-next' },
        pagination: {
            el: '.hero-pagination',
            clickable: true,
            bulletClass: 'hero-bullet',
            bulletActiveClass: 'hero-bullet-active',
            renderBullet: (index, className) =>
                '<button type="button" class="' + className + '" aria-label="Go to slide ' + (index + 1) + '"><span></span></button>',
        },
        on: {
            init: (swiper) => { if (currentEl) currentEl.textContent = pad(swiper.realIndex + 1); },
            slideChange: (swiper) => { if (currentEl) currentEl.textContent = pad(swiper.realIndex + 1); },
        },
    });
})();

/* ============ ABOUT US JS ============ */
/* ===== SCROLL REVEAL + NUMBER COUNTERS (home sections) ===== */
(function () {
    const revealItems = document.querySelectorAll('.reveal');
    const counters = document.querySelectorAll('[data-count]');
    if (!revealItems.length && !counters.length) return;

    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!('IntersectionObserver' in window) || reduceMotion) return; // everything stays visible

    // count a number up from 0 (the final number is already written in the HTML)
    const runCount = (el) => {
        const target = Number(el.dataset.count);
        const suffix = el.dataset.suffix || '';
        const duration = 1800;
        const start = performance.now();
        const tick = (now) => {
            const progress = Math.min((now - start) / duration, 1);
            const eased = 1 - Math.pow(1 - progress, 3);           // slows down at the end
            el.textContent = Math.round(target * eased) + suffix;
            if (progress < 1) requestAnimationFrame(tick);
        };
        requestAnimationFrame(tick);
    };

    document.documentElement.classList.add('reveal-ready');

    const observer = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            entry.target.classList.add('in-view');
            observer.unobserve(entry.target);
        });
    }, { threshold: 0.15, rootMargin: '0px 0px -6% 0px' });
    revealItems.forEach((el) => observer.observe(el));

    const counterObserver = new IntersectionObserver((entries) => {
        entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            runCount(entry.target);
            counterObserver.unobserve(entry.target);
        });
    }, { threshold: 0.6 });
    counters.forEach((el) => counterObserver.observe(el));
})();

/* ===== PRODUCTS: FILTER BUTTONS ===== */
(function () {
    const bar = document.querySelector('.product-filters');
    if (!bar) return;                                   // not the Home page

    const buttons = [...bar.querySelectorAll('.filter-btn')];
    const items = [...document.querySelectorAll('.product-item')];
    const countEl = document.querySelector('.product-count strong');

    buttons.forEach((btn) => {
        btn.addEventListener('click', () => {
            const filter = btn.dataset.filter;

            // highlight the chosen chip
            buttons.forEach((b) => {
                const on = b === btn;
                b.classList.toggle('active', on);
                b.setAttribute('aria-pressed', String(on));
            });

            // show only the frames that belong to the chosen group
            let shown = 0;
            items.forEach((item) => {
                const match = filter === 'all' || item.dataset.cats.split(' ').includes(filter);
                item.hidden = !match;
                if (match) {
                    shown++;
                    const card = item.querySelector('.product-card');
                    card.style.animation = 'none';              // restart the little entrance animation
                    void card.offsetWidth;
                    card.style.animation = '';
                    item.classList.add('in-view');              // make sure it is visible right away
                }
            });
            if (countEl) countEl.textContent = shown;
        });
    });
})();