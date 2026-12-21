'use strict';

async function initPicker() {
    const API_URL = 'compatibility.json';
    const $ = id => document.getElementById(id);
    const statusesEl = $('statuses');
    const regionsEl = $('regions');
    const typesEl = $('types');
    const randomBtn = $('randomBtn');
    const resetBtn = $('resetBtn');
    const pickedEl = $('picked');
    const resultBox = $('result');
    const noticeEl = $('notice');
    const noRepeatEl = $('noRepeat');
    const ICON_ALIAS = {
    // star ocean 4
    "BLES00767": "MRTC00001",
    "BLUS30462": "MRTC00001",
    "BCKS10106": "MRTC00001",
    "BLJM60189": "MRTC00001",
    "BLJM60338": "MRTC00001",
    // lost planet 2
    "BLES00710": "MRTC00002",
    "BLUS30434": "MRTC00002",
    "BLAS50173": "MRTC00002",
    "BLJM60177": "MRTC00002",
    // ff13
    "BLES00783": "MRTC00003",
    "BLUS30416": "MRTC00003",
    // sengoku basara
    "BLES00832": "MRTC00005",
    "BLUS30492": "MRTC00005",
    "BLAS50250": "MRTC00005",
    // blood drive
    "BLUS30602": "MRTC00011",
    "BLES01046": "MRTC00011",
    // mindjack
    "BLES01009": "MRTC00014",
    "BLUS30547": "MRTC00014",
    "BLJM60272": "MRTC00014",
    // cabela
    "BLES01112": "MRTC00016",
    };

    const PLACEHOLDERS = [
        'https://media1.tenor.com/m/C5awosdlt2EAAAAd/rpcs3-emulation.gif',
        'https://media1.tenor.com/m/6YrZxxOsPcwAAAAd/rpcs3-clienthax.gif',
        'https://media1.tenor.com/m/of_mwJmMNbsAAAAd/azumanga-azumanga-daioh.gif',
        'https://media1.tenor.com/m/ck2dxqKEeckAAAAC/azumanga-daioh-osaka.gif',
        'https://media1.tenor.com/m/FWwIsM-hUwIAAAAd/little-big-planet-sackboy.gif',
        'https://media1.tenor.com/m/qKsZaergs0wAAAAd/ps3-yakuza-yakuza-3.gif',
        'https://media1.tenor.com/m/RegCRtgEfvoAAAAd/ferret-cute.gif',
        'https://media1.tenor.com/m/eY_GvogaeE0AAAAd/ps3-lbp.gif',
        'https://media1.tenor.com/m/BIMByBFjb6EAAAAd/skate-ps3.gif',
        'https://media1.tenor.com/m/QGCqtkozTSgAAAAd/saving-private-ryan-playstation.gif',
        'https://media1.tenor.com/m/niMeDNG9X_MAAAAd/ps3-firmware.gif',
        'https://media1.tenor.com/m/xA5J2XODxF0AAAAd/together-we-are-the.gif',
        'https://media1.tenor.com/m/Rm9lk5-7UTgAAAAd/kazuma-kiryu.gif',
        'https://media1.tenor.com/m/3kN9WkUrZBoAAAAd/yakuza-ishin-yakuza.gif',
    ];

    const FLAG_URL = r => `https://raw.githubusercontent.com/DAGINATSUKO/www-rpcs3/master/public_html/img/icons/compat/${r}.png`;
    const STATUS_ORDER = ["Playable","Ingame","Intro","Loadable","Nothing"];
    const STATUS_COLORS = {Playable:'#27ae60', Ingame:'#f1c40f', Intro:'#e67e22', Loadable:'#d8213a', Nothing:'#95a5a6'};
    const REGIONS = ["EU","US","AS","JP","HK","KR","IN"];
    const REGION_NAMES = {EU:'Europe',US:'USA',AS:'Asia',JP:'Japan',HK:'Hong Kong',KR:'Korea',IN:'International'};
    const FILTERS_KEY = 'filters.v1';

    const escapeHtml = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const notice = msg => { noticeEl.textContent = msg || ''; };
    const loadJSON = (key, fallback) => { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } };

    function getRegionFromId(id) {
        switch ((id[2] || '').toUpperCase()) {
            case 'E': return 'EU';
            case 'U': return 'US';
            case 'A': return 'AS';
            case 'J': return 'JP';
            case 'H': return 'HK';
            case 'K': return 'KR';
            case 'I': case 'T': return 'IN';
            default: return 'unknown';
        }
    }
    const getTypeFromId = id => id.startsWith("NP") ? "Digital" : "Disc";

    // fetch data
    let items = [];
    randomBtn.disabled = true;
    $('entryCount').textContent = 'Loading compatibility list...';
    try {
        const r = await fetch(API_URL);
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        const j = await r.json();
        items = Object.entries(j.results || {}).map(([id, info]) => ({
            id, ...info,
            region: getRegionFromId(id),
            type: getTypeFromId(id),
        }));
    } catch (err) {
        console.error('Error loading JSON:', err);
        notice('Could not load the compatibility list. Try refreshing the page.');
        $('entryCount').textContent = '';
        return;
    }
    const byId = new Map(items.map(i => [i.id, i]));
    const countBy = key => items.reduce((m, i) => (m[i[key]] = (m[i[key]] || 0) + 1, m), {});
    const statusCounts = countBy('status'), regionCounts = countBy('region'), typeCounts = countBy('type');

    // build filter chips
    function chip(parent, attrs, html, checked = true) {
        const label = document.createElement('label');
        label.className = 'status-item';
        label.innerHTML = `<input type="checkbox" ${attrs} ${checked ? 'checked' : ''}/> ${html}`;
        parent.appendChild(label);
    }
    STATUS_ORDER.filter(s => statusCounts[s]).forEach(s =>
        chip(statusesEl, `data-status="${s}"`, `<span style="color:${STATUS_COLORS[s]}">●</span> ${s} <span class="count">${statusCounts[s]}</span>`));
    REGIONS.forEach(r =>
        chip(regionsEl, `data-region="${r}"`, `<img src="${FLAG_URL(r)}" class="region-flag" alt=""/> ${REGION_NAMES[r]} <span class="count">${regionCounts[r] || 0}</span>`));
    chip(typesEl, 'id="typeDisc"', `Disc <span class="count">${typeCounts.Disc || 0}</span>`);
    chip(typesEl, 'id="typeDigital"', `Digital <span class="count">${typeCounts.Digital || 0}</span>`);
    chip(typesEl, 'id="onlineOnly"', 'Include online-only', false);

    const allChecks = () => [...document.querySelectorAll('#statuses input, #regions input, #types input')];

    // filters <-> state
    function readFilters() {
        return {
            statuses: [...statusesEl.querySelectorAll('input:checked')].map(c => c.dataset.status),
            regions: [...regionsEl.querySelectorAll('input:checked')].map(c => c.dataset.region),
            disc: $('typeDisc').checked,
            digital: $('typeDigital').checked,
            online: $('onlineOnly').checked,
            noRepeat: noRepeatEl.checked,
        };
    }
    function applyFilters(f) {
        statusesEl.querySelectorAll('input').forEach(c => c.checked = f.statuses.includes(c.dataset.status));
        regionsEl.querySelectorAll('input').forEach(c => c.checked = f.regions.includes(c.dataset.region));
        $('typeDisc').checked = f.disc;
        $('typeDigital').checked = f.digital;
        $('onlineOnly').checked = f.online;
        noRepeatEl.checked = f.noRepeat ?? true;
    }
    const defaultFilters = () => ({statuses: [...STATUS_ORDER], regions: [...REGIONS], disc: true, digital: true, online: false, noRepeat: true});
    const saved = loadJSON(FILTERS_KEY, null);
    if (saved) applyFilters({...defaultFilters(), ...saved});

    const seen = new Set(); // ids already picked this session

    function getPool(f = readFilters()) {
        return items.filter(it =>
            f.statuses.includes(it.status) &&
            f.regions.includes(it.region) &&
            (f.online || it.network !== 1) &&
            (it.type === 'Disc' ? f.disc : f.digital)
        );
    }

    function refresh() {
        const f = readFilters();
        localStorage.setItem(FILTERS_KEY, JSON.stringify(f));
        const pool = getPool(f);
        const fresh = f.noRepeat ? pool.filter(i => !seen.has(i.id)).length : pool.length;
        $('entryCount').textContent = `Available entries: ${pool.length}` + (f.noRepeat && seen.size ? ` (${fresh} not picked yet)` : '');
        notice('');
    }

    allChecks().forEach(c => c.addEventListener('change', refresh));
    noRepeatEl.addEventListener('change', refresh);
    refresh();
    randomBtn.disabled = false;

    // resolve the icon url only after the image itself is downloaded,
    // so the result never shows up with a half loaded picture
    function preloadImage(url, timeout = 6000) {
        return new Promise(resolve => {
            const img = new Image();
            const timer = setTimeout(() => resolve(false), timeout);
            img.onload = () => { clearTimeout(timer); resolve(true); };
            img.onerror = () => { clearTimeout(timer); resolve(false); };
            img.src = url;
        });
    }
    async function getIconFromXML(gameId) {
        try {
            const realId = ICON_ALIAS[gameId] || gameId;
            const res = await fetch(`https://raw.githubusercontent.com/FlexBy420/sce-tmdb-scraper/main/tmdb/xml/${realId}.xml`);
            if (!res.ok) return null;
            const xml = new DOMParser().parseFromString(await res.text(), 'application/xml');
            return xml.querySelector('icon')?.textContent || null;
        } catch (err) { console.warn('Failed to fetch game icon:', err); return null; }
    }
    const iconCache = new Map();
    function getIcon(gameId) {
        if (!iconCache.has(gameId)) {
            iconCache.set(gameId, (async () => {
                const url = await getIconFromXML(gameId);
                if (url && await preloadImage(url)) return url;
                const placeholder = PLACEHOLDERS[Math.floor(Math.random() * PLACEHOLDERS.length)];
                await preloadImage(placeholder, 3000);
                return placeholder;
            })());
        }
        return iconCache.get(gameId);
    }

    let isProcessing = false;
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // rng
    async function pick() {
        if (isProcessing) return;
        const f = readFilters();
        if (f.statuses.length === 0) return notice('Select at least one status!');
        if (f.regions.length === 0) return notice('Select at least one region!');
        if (!f.disc && !f.digital) return notice('Select Disc and/or Digital!');

        const pool = getPool(f);
        if (pool.length === 0) return notice('No games to randomize from.');

        let candidates = f.noRepeat ? pool.filter(i => !seen.has(i.id)) : pool;
        if (candidates.length === 0) {
            pool.forEach(i => seen.delete(i.id));
            candidates = pool;
            notice('You have seen every game in this pool. Starting over!');
        } else notice('');

        const chosen = candidates[Math.floor(Math.random() * candidates.length)];
        let iconReady = false;
        const iconPromise = getIcon(chosen.id).finally(() => { iconReady = true; }); // load while the animation runs

        isProcessing = true;
        randomBtn.disabled = true;
        randomBtn.style.opacity = "0.5";
        resultBox.style.display = 'block';

        if (!reduceMotion) {
            // at least 1s of rolling, keep rolling until the icon is ready (max ~6s)
            for (let i = 0; i < 60 && (i < 10 || !iconReady); i++) {
                const g = pool[Math.floor(Math.random() * pool.length)];
                pickedEl.innerHTML = `<div style="opacity:0.6"><div class="picked-game">${escapeHtml(g.title || 'No title')}</div></div>`;
                await new Promise(r => setTimeout(r, 100));
            }
        }
        seen.add(chosen.id);
        await show(chosen, iconPromise);
        refresh();

        isProcessing = false;
        randomBtn.disabled = false;
        randomBtn.style.opacity = "1";
    }

    // display result
    async function show(game, iconPromise = getIcon(game.id)) {
        resultBox.style.display = 'block';
        const wikiId = game['wiki-id'];
        const thread = game.thread;
        const wikiUrl = `https://wiki.rpcs3.net/index.php?curid=${encodeURIComponent(wikiId)}`;
        const forumUrl = `https://forums.rpcs3.net/thread-${encodeURIComponent(thread)}.html`;
        const serialUrl = `https://www.serialstation.com/titles/${game.id.slice(0,4)}/${game.id.slice(4)}`;
        pickedEl.innerHTML = `<div class="picked-game">${escapeHtml(game.title || 'No title')}</div><div class="meta">Loading...</div>`;
        const iconUrl = await iconPromise;
        const color = STATUS_COLORS[game.status] || 'inherit';

        history.replaceState(null, '', '#' + game.id);
        pickedEl.innerHTML = `
            <div class="picked-row" style="display:flex; gap:20px; align-items:center;">
                <img src="${escapeHtml(iconUrl)}" class="game-icon" alt="${escapeHtml(game.title)} icon">
                <div>
                    <div class="picked-game">${escapeHtml(game.title || 'No title')}</div>
                    <div class="meta">
                        ID: ${escapeHtml(game.id)} | Status: <span style="color:${color}">${escapeHtml(game.status)}</span>
                        | Region: <img src="${FLAG_URL(game.region)}" alt="${game.region}" title="${REGION_NAMES[game.region] || game.region}" class="region-flag">
                        | Type: ${game.type}
                        | Status updated: ${escapeHtml(game.date || '-')}
                        ${game.network === 1 ? ' | Online-only' : ''}
                    </div>
                </div>
            </div>
            <div class="result-actions mt-3">
                ${wikiId ? `<a target="_blank" rel="noopener" href="${wikiUrl}">Wiki</a>` : ''}
                ${thread ? `<a target="_blank" rel="noopener" href="${forumUrl}">Forum</a>` : ''}
                <a target="_blank" rel="noopener" href="${serialUrl}">SerialStation</a>
            </div>
        `;
        resultBox.scrollIntoView({behavior: reduceMotion ? 'auto' : 'smooth', block: 'nearest'});
    }

    resetBtn.addEventListener('click', () => {
        applyFilters(defaultFilters());
        seen.clear();
        refresh();
    });
    randomBtn.addEventListener('click', pick);

    // shared link: #BLUS30416
    function openFromHash() {
        const id = decodeURIComponent(location.hash.slice(1)).toUpperCase();
        if (byId.has(id)) show(byId.get(id));
    }
    window.addEventListener('hashchange', openFromHash);
    openFromHash();

    // dark mode
    const darkIcon = $('darkModeToggle').querySelector('i');
    function setTheme(dark) {
        document.documentElement.setAttribute('data-bs-theme', dark ? 'dark' : 'light');
        darkIcon.className = dark ? 'bi bi-sun' : 'bi bi-moon';
    }
    const savedMode = localStorage.getItem('darkMode');
    setTheme(savedMode === 'true' || (savedMode === null && window.matchMedia('(prefers-color-scheme: dark)').matches));
    $('darkModeToggle').addEventListener('click', () => {
        const dark = document.documentElement.getAttribute('data-bs-theme') !== 'dark';
        setTheme(dark);
        localStorage.setItem('darkMode', dark);
    });
}
initPicker();
