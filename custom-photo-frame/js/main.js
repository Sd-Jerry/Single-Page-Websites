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
