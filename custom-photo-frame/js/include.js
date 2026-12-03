/* ============ LOAD SHARED COMPONENTS (header, footer) ============
   Uses fetch(), so the site must run on a server (VS Code Live Server),
   not by double-clicking the HTML file. */

async function loadComponent(targetId, file) {
    const target = document.getElementById(targetId);
    if (!target) return false;
    try {
        const response = await fetch(file);
        if (!response.ok) throw new Error('HTTP ' + response.status);
        target.innerHTML = await response.text();
        return true;
    } catch (error) {
        console.error('Could not load ' + file + '. Are you using Live Server?', error);
        return false;
    }
}

(async function () {
    const headerLoaded = await loadComponent('site-header', 'components/header.html');
    if (headerLoaded && typeof initHeader === 'function') initHeader();

    // Footer will be added later:
    // await loadComponent('site-footer', 'components/footer.html');
})();
