(() => {
    const atlas = document.querySelector('.atlas');
    const checks = [...document.querySelectorAll('[data-read]')];
    if (!checks.length) return;
    const routes = [...document.querySelectorAll('.route')];
    // Native fragment targets work without JS. With JS, keep the map in view on deep links.
    const names = routes.map(route => route.id);
    routes.forEach(route => route.removeAttribute('id'));
    const ports = [...document.querySelectorAll('.port')];
    const key = box => 'vishctl:read:' + box.dataset.read;
    const lastPort = 'vishctl:island';
    let storage;
    try {
        storage = window.localStorage;
    } catch { /* Navigation works without browser storage. */ }

    const select = id => {
        const index = Math.max(0, names.indexOf(id));
        routes.forEach((route, i) => {
            route.hidden = i !== index;
            if (i === index) ports[i].setAttribute('aria-current', 'step');
            else ports[i].removeAttribute('aria-current');
        });
        try { storage?.setItem(lastPort, names[index]); } catch {}
    };

    if (atlas) {
        let previous;
        try { previous = storage?.getItem(lastPort); } catch {}
        select(location.hash.slice(1) || previous);
        window.addEventListener('hashchange', () => select(location.hash.slice(1) || previous));
        atlas.querySelectorAll('[data-island]').forEach(link => {
            link.addEventListener('click', event => {
                if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
                event.preventDefault();
                if (location.hash !== link.hash) history.pushState(null, '', link.hash);
                select(link.dataset.island);
                if (link.classList.contains('sail')) {
                    ports.find(port => port.hasAttribute('aria-current')).focus({ preventScroll: true });
                    atlas.querySelector('.chart').scrollIntoView({ block: 'nearest' });
                }
            });
        });
    }
    if (!storage) return;
    const update = () => {
        if (!atlas) return;
        const total = checks.filter(box => box.checked).length;
        atlas.querySelector('[data-total]').textContent = total + ' / ' + checks.length + ' read';
        atlas.querySelector('.atlas-help button').hidden = total === 0;
        const stamps = atlas.querySelectorAll('.stamps i');
        routes.forEach((route,i) => {
            const fraction = route.querySelectorAll(':checked').length / route.querySelectorAll('input').length;
            stamps[i].style.setProperty('--progress', fraction * 100 + '%');
            ports[i].classList.toggle('done', fraction === 1);
        });
    };
    const sync = () => {
        checks.forEach(box => { box.checked = storage.getItem(key(box)) === '1'; });
        update();
    };
    checks.forEach(box => {
        box.hidden = false;
        if (box.closest('label')) box.closest('label').hidden = false;
        box.addEventListener('change', () => {
            try {
                if (box.checked) storage.setItem(key(box), '1');
                else storage.removeItem(key(box));
                update();
            } catch {
                box.checked = !box.checked;
                alert('This browser could not save reading progress.');
            }
        });
    });
    if (atlas) {
        atlas.querySelector('.passport').hidden = false;
        atlas.querySelector('.atlas-help').hidden = false;
        atlas.querySelector('.atlas-help button').onclick = () => {
            if (!confirm('Clear the reading checks for all six islands in this browser?')) return;
            checks.forEach(box => storage.removeItem(key(box)));
            sync();
        };
    }
    window.addEventListener('pageshow', sync);
    window.addEventListener('storage', sync);
    sync();
})();
