"use strict";
// The Korean copy stays in index.html so it remains readable without JavaScript.
// English translations are authored markup; no user supplied HTML is inserted.
(() => {
    const ctftimeTeamId = 304129;
    const ctftimeDataUrl = 'https://raw.githubusercontent.com/hwalbin/hwalbin.github.io/ctftime-data/';
    function positiveInteger(value) {
        return typeof value === 'number' && Number.isSafeInteger(value) && value > 0;
    }
    function required(selector) {
        const element = document.querySelector(selector);
        if (!element)
            throw new Error(`Missing page element: ${selector}`);
        return element;
    }
    const root = document.documentElement;
    const themeButton = required('.theme');
    const menuButton = required('.menu');
    const nav = required('.nav');
    const blogLinks = document.querySelectorAll('[data-blog-link]');
    const languageButton = required('.language');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const description = required('meta[name="description"]');
    const themeColor = required('meta[name="theme-color"]');
    const favicon = required('link[rel="icon"]');
    const darkLogo = favicon.href;
    const lightLogo = new URL('./assets/hwalbin-h-black.png', document.baseURI).href;
    const brandLogos = document.querySelectorAll('img.brand-symbol');
    const koreanTitle = document.title;
    const koreanDescription = description.content;
    const english = {
        "flagTitle": "You found the flag!",
        "flagDescription": "Welcome to Hwalbin, curious explorer.",
        "flagClose": "Close",
        "skip": "Skip to content",
        "navAbout": "About",
        "navMembers": "Members",
        "navActivity": "Activities",
        "hero": "We are Hwalbin, a hacking team competing in international CTFs and researching security vulnerabilities.",
        "heroFootnote": "International CTFs · Security research · Bug bounties",
        "heroScroll": "Learn more",
        "exploreAbout": "About the team",
        "exploreActivities": "View activities",
        "aboutTitle": "About the team",
        "aboutLead": "Solve the challenge. Understand how it works.",
        "aboutTeam": "Hwalbin is a hacking team that competes in international CTFs and researches security vulnerabilities. We analyze challenges together, share solutions, and report vulnerabilities within the authorized scope of bug bounty programs.",
        "factActivity": "Activities",
        "factActivityValue": "International CTFs · Bug bounties",
        "factResearch": "Topics introduced",
        "factResearchValue": "Web · Systems · Reversing · Cryptography · Vulnerability research",
        "factRecord": "Public records",
        "navBlog": "Blog",
        "recordBlog": "Hwalbin Blog",
        "membersTitle": "Team members",
        "membersIntro": "Meet the team behind Hwalbin, working across different areas of security.",
        "memberLeader": "Team lead",
        "memberSpecialty": "Specialty",
        "activityTitle": "Activity records",
        "rankingTitle": "CTFtime team ranking",
        "rankingChecked": "Last checked",
        "rankingWorld": "World rank",
        "rankingKorea": "Korea rank",
        "rankingPoints": "Rating points",
        "rankingLink": "View ranking on CTFtime",
        "internationalCTF": "International CTF",
        "hwalbinDebut": "Hwalbin’s debut",
        "featuredRank": "10<span>th</span>",
        "featuredTotal": "out of 608 teams",
        "featuredDesc": "An international online CTF.<br>We scored 1,907 points in the official results on CTFtime.",
        "standingsTitle": "ASIS standings",
        "standingsCaption": "Top 10 teams on CTFtime",
        "standingsRank": "Rank",
        "standingsTeam": "Team",
        "standingsPoints": "CTF points",
        "resultLink": "View full standings",
        "recentRecords": "Competition history",
        "playersLabel": "Players:",
        "yearPicker": "Competition year",
        "previousYear": "Previous year",
        "nextYear": "Next year",
        "yearSuffix": "",
        "emptyYear": "No competitions have been recorded for this year yet.",
        "moreRecords": "Show more competitions",
        "closeRecords": "Show fewer competitions",
        "recordSource": "Placements from Hwalbin and CTFtime",
        "faqTitle": "Frequently asked questions",
        "faqIntro": "About the team and our activities.",
        "faqTeamQ": "What kind of team is Hwalbin?",
        "faqTeamA": "We are a hacking team that competes in international CTFs, researches security vulnerabilities, and participates in bug bounty programs.",
        "faqFieldsQ": "Which fields do you explore?",
        "faqFieldsA": "We study web security, system security, reverse engineering, cryptography, and vulnerabilities.",
        "faqJoinQ": "Can I apply to join the team?",
        "faqJoinA": "Yes. We plan to recruit new members once a year.",
        "faqRecordQ": "Where can I find competition records?",
        "faqRecordA": "Hwalbin’s CTFtime team profile lists our competition history and results.",
        "backTop": "Back to top",
        "historyLink": "All records on CTFtime",
        "homeLabel": "Hwalbin home",
        "navLabel": "Main navigation",
        "ctfLabel": "CTFtime team profile (opens in a new tab)",
        "githubOrgLabel": "Hwalbin GitHub organization (opens in a new tab)",
        "historyLabel": "All records on CTFtime (opens in a new tab)"
    };
    function translationKey(key) {
        if (key && Object.hasOwn(english, key))
            return key;
        throw new Error(`Missing translation: ${key ?? '(empty key)'}`);
    }
    const localizedContent = Array.from(document.querySelectorAll('[data-i18n], [data-en]'), element => ({
        element,
        englishCopy: element.dataset.en ?? english[translationKey(element.dataset.i18n)],
        korean: element.innerHTML,
    }));
    const localizedEventValues = new Map();
    const localizedLabels = Array.from(document.querySelectorAll('[data-i18n-label]'), element => {
        const korean = element.getAttribute('aria-label');
        if (korean === null)
            throw new Error('A translated label needs an aria-label');
        return { element, key: translationKey(element.dataset.i18nLabel), korean };
    });
    let language = 'ko';
    let currentTheme = 'dark';
    function updateMenuLabel() {
        const open = nav.classList.contains('open');
        menuButton.textContent = language === 'en'
            ? (open ? 'Close −' : 'Menu +')
            : (open ? '닫기 −' : '메뉴 +');
    }
    function setTheme(value) {
        currentTheme = value;
        root.dataset.theme = value;
        const dark = value === 'dark';
        const logo = dark ? darkLogo : lightLogo;
        if (favicon.href !== logo) {
            for (const image of brandLogos)
                image.src = logo;
            favicon.href = logo;
        }
        const label = language === 'en'
            ? (dark ? 'Switch to light theme' : 'Switch to dark theme')
            : (dark ? '밝은 테마로 전환' : '어두운 테마로 전환');
        themeButton.setAttribute('aria-label', label);
        themeButton.title = label;
        themeButton.textContent = dark ? '☼' : '☾';
        themeColor.content = dark ? '#111110' : '#f3f0e9';
    }
    function setLanguage(value) {
        language = value;
        if (root.lang !== value) {
            root.lang = value;
            for (const link of blogLinks)
                link.hash = value === 'en' ? '/en' : '/';
            for (const { element, englishCopy, korean } of localizedContent) {
                element.innerHTML = value === 'en' ? englishCopy : korean;
            }
            for (const [element, copy] of localizedEventValues)
                element.textContent = copy[value];
            for (const { element, key, korean } of localizedLabels) {
                element.setAttribute('aria-label', value === 'en' ? english[key] : korean);
            }
        }
        document.title = value === 'en' ? 'Hwalbin | CTF Team and Security Research' : koreanTitle;
        description.content = value === 'en'
            ? 'Hwalbin is a hacking team competing in international CTFs and researching security vulnerabilities. Meet our members, explore our competition records, and read our security blog.'
            : koreanDescription;
        const label = value === 'en' ? '한국어로 전환' : 'Switch to English';
        languageButton.textContent = value === 'en' ? 'KO' : 'EN';
        languageButton.lang = value === 'en' ? 'ko' : 'en';
        languageButton.setAttribute('aria-label', label);
        languageButton.title = label;
        updateMenuLabel();
        setTheme(currentTheme);
    }
    try {
        const savedTheme = localStorage.getItem('hwalbin-theme');
        if (savedTheme === 'light' || savedTheme === 'dark')
            currentTheme = savedTheme;
        const savedLanguage = localStorage.getItem('hwalbin-language');
        if (savedLanguage === 'en' || savedLanguage === 'ko')
            language = savedLanguage;
    }
    catch {
        // The site still works when browser storage is unavailable.
    }
    setLanguage(language);
    languageButton.hidden = false;
    languageButton.addEventListener('click', () => {
        setLanguage(language === 'ko' ? 'en' : 'ko');
        try {
            localStorage.setItem('hwalbin-language', language);
        }
        catch { /* Storage may be blocked. */ }
    });
    themeButton.addEventListener('click', () => {
        setTheme(currentTheme === 'dark' ? 'light' : 'dark');
        try {
            localStorage.setItem('hwalbin-theme', currentTheme);
        }
        catch { /* Storage may be blocked. */ }
    });
    function closeMenu() {
        nav.classList.remove('open');
        menuButton.setAttribute('aria-expanded', 'false');
        updateMenuLabel();
    }
    window.matchMedia('(max-width: 760px)').addEventListener('change', closeMenu);
    menuButton.addEventListener('click', () => {
        const open = nav.classList.toggle('open');
        menuButton.setAttribute('aria-expanded', String(open));
        updateMenuLabel();
    });
    nav.querySelectorAll('a').forEach(link => link.addEventListener('click', closeMenu));
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && nav.classList.contains('open')) {
            closeMenu();
            menuButton.focus();
        }
    });
    function setupCompetitionYears() {
        const picker = required('#activity .year-picker');
        const yearLabel = required('#activity .selected-year');
        const previous = required('#activity .year-prev');
        const next = required('#activity .year-next');
        const feature = required('#activity .featured-activity');
        const standings = required('#activity .featured-standings');
        const archive = required('#activity .activity-archive');
        const list = required('#competition-list');
        const more = required('#activity .more-records');
        const close = required('#activity .close-records');
        const empty = required('#activity .activity-empty');
        const eventTemplate = required('#ctftime-event-template');
        const manualByYear = new Map();
        const manualEventIds = new Set();
        const firstAutomaticYear = 2027;
        const batchSize = 5;
        const eventsRefreshInterval = 5 * 60 * 1000;
        const pointsFormat = new Intl.NumberFormat('en-US', { maximumFractionDigits: 4 });
        function addRecord(byYear, year, item) {
            const records = byYear.get(year) ?? [];
            records.push(item);
            byYear.set(year, records);
        }
        function yearOf(record) {
            const time = record.querySelector('time');
            return Number.parseInt(time?.dateTime || time?.textContent || '', 10);
        }
        const featuredYear = yearOf(feature);
        if (!Number.isFinite(featuredYear))
            return;
        for (const item of list.querySelectorAll(':scope > li')) {
            const year = yearOf(item);
            if (!Number.isFinite(year))
                continue;
            addRecord(manualByYear, year, item);
            const url = item.querySelector('a')?.getAttribute('href') ?? '';
            const eventId = /^https:\/\/ctftime\.org\/event\/(\d+)\/?$/.exec(url);
            if (eventId)
                manualEventIds.add(Number(eventId[1]));
        }
        // Read Korean Standard Time with UTC getters, independent of the visitor's time zone.
        function kstNow() {
            return new Date(Date.now() + 9 * 60 * 60 * 1000);
        }
        let calendarYear = kstNow().getUTCFullYear();
        let year = calendarYear;
        let first = Math.min(2026, calendarYear, featuredYear, ...manualByYear.keys());
        let last = Math.max(2028, calendarYear, featuredYear, ...manualByYear.keys());
        let midnightTimer = 0;
        let entries = [];
        let shown = 0;
        let automaticByYear = new Map();
        let eventsVersion = '';
        let eventsLoading = false;
        let eventsCheckedAt = 0;
        function localizeEventValue(element, copy) {
            element.textContent = copy[language];
            localizedEventValues.set(element, copy);
        }
        function createCtftimeRecord(event) {
            const item = eventTemplate.content.firstElementChild.cloneNode(true);
            item.querySelector('a').href = `https://ctftime.org/event/${event.id}`;
            const time = item.querySelector('time');
            time.dateTime = time.textContent = String(event.year);
            item.querySelector('.record-title').textContent = event.name;
            localizeEventValue(item.querySelector('.record-rank'), { ko: `${event.rank}위`, en: `#${event.rank}` });
            const points = pointsFormat.format(event.points);
            localizeEventValue(item.querySelector('.record-points'), { ko: `${points}점`, en: `${points} pts` });
            return item;
        }
        function refreshCtftimeEvents() {
            if (calendarYear < firstAutomaticYear || year < firstAutomaticYear || document.hidden ||
                eventsLoading || Date.now() - eventsCheckedAt < eventsRefreshInterval)
                return;
            void loadCtftimeEvents();
        }
        async function loadCtftimeEvents() {
            eventsLoading = true;
            const controller = new AbortController();
            const timeout = window.setTimeout(() => controller.abort(), 8000);
            try {
                const response = await fetch(`${ctftimeDataUrl}ctftime-events.json`, { signal: controller.signal });
                if (!response.ok)
                    return;
                const data = await response.json();
                if (data?.teamId !== ctftimeTeamId || !Array.isArray(data.events))
                    return;
                const eventIds = new Set(manualEventIds);
                const events = [];
                for (const event of data.events) {
                    if (!event || !positiveInteger(event.id) || eventIds.has(event.id) ||
                        !positiveInteger(event.year) || event.year < firstAutomaticYear ||
                        !positiveInteger(event.rank) || typeof event.name !== 'string' || !event.name.trim() ||
                        typeof event.points !== 'number' || !Number.isFinite(event.points) || event.points < 0)
                        continue;
                    events.push({ id: event.id, year: event.year, name: event.name, rank: event.rank, points: event.points });
                    eventIds.add(event.id);
                }
                const version = JSON.stringify(events);
                eventsCheckedAt = Date.now();
                if (version === eventsVersion)
                    return;
                const updatedByYear = new Map();
                localizedEventValues.clear();
                for (const event of events) {
                    addRecord(updatedByYear, event.year, createCtftimeRecord(event));
                }
                const updateSelection = automaticByYear.has(year) || updatedByYear.has(year);
                automaticByYear = updatedByYear;
                eventsVersion = version;
                last = Math.max(year, 2028, calendarYear, featuredYear, ...manualByYear.keys(), ...automaticByYear.keys());
                updateYearButtons();
                if (updateSelection)
                    refreshVisibleRecords();
            }
            catch {
                // Keep the last results visible while the next request can retry.
            }
            finally {
                window.clearTimeout(timeout);
                eventsLoading = false;
            }
        }
        function updateRecordButtons() {
            more.hidden = shown === entries.length;
            close.hidden = shown <= batchSize;
        }
        function appendBatch() {
            const batch = entries.slice(shown, shown + batchSize);
            list.append(...batch);
            shown += batch.length;
            updateRecordButtons();
        }
        function updateYearButtons() {
            const focused = document.activeElement;
            previous.disabled = year === first;
            next.disabled = year === last;
            if (focused === previous && previous.disabled)
                next.focus({ preventScroll: true });
            if (focused === next && next.disabled)
                previous.focus({ preventScroll: true });
        }
        function showRecords(limit) {
            entries = [...(manualByYear.get(year) ?? []), ...(automaticByYear.get(year) ?? [])];
            const visible = entries.slice(0, limit);
            list.replaceChildren(...visible);
            shown = visible.length;
            updateRecordButtons();
            feature.hidden = year !== featuredYear;
            archive.hidden = entries.length === 0;
            empty.hidden = !feature.hidden || !archive.hidden;
        }
        function refreshVisibleRecords() {
            const focused = document.activeElement;
            const focusHref = focused instanceof HTMLAnchorElement && list.contains(focused) ? focused.href : null;
            showRecords(Math.max(batchSize, shown));
            if (focusHref) {
                const replacements = list.querySelectorAll('.record-entry');
                Array.from(replacements).find(link => link.href === focusHref)?.focus({ preventScroll: true });
            }
            else if (focused === more && more.hidden && !close.hidden) {
                close.focus({ preventScroll: true });
            }
        }
        function selectYear(value) {
            if (value < first || value > last)
                return;
            year = value;
            yearLabel.textContent = String(year);
            updateYearButtons();
            showRecords(batchSize);
            refreshCtftimeEvents();
        }
        function syncCalendarYear() {
            const now = kstNow();
            const newYear = now.getUTCFullYear();
            if (newYear !== calendarYear) {
                const wasViewingCurrentYear = year === calendarYear;
                calendarYear = newYear;
                first = Math.min(first, newYear);
                last = Math.max(last, newYear);
                if (wasViewingCurrentYear)
                    selectYear(newYear);
                else
                    updateYearButtons();
            }
            const nextMidnight = Date.UTC(newYear, now.getUTCMonth(), now.getUTCDate() + 1);
            window.clearTimeout(midnightTimer);
            midnightTimer = window.setTimeout(syncCalendarYear, nextMidnight - now.getTime());
            refreshCtftimeEvents();
        }
        previous.addEventListener('click', () => selectYear(year - 1));
        next.addEventListener('click', () => selectYear(year + 1));
        picker.addEventListener('keydown', event => {
            if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight')
                return;
            event.preventDefault();
            selectYear(year + (event.key === 'ArrowLeft' ? -1 : 1));
        });
        // Opening the table releases the sticky card and can move its heading above the header.
        standings.addEventListener('toggle', () => {
            if (standings.open) {
                standings.querySelector('summary')?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
            }
        });
        more.addEventListener('click', () => {
            const firstNew = entries[shown];
            if (!firstNew)
                return;
            appendBatch();
            const target = firstNew.querySelector('a') ?? firstNew;
            if (target === firstNew)
                firstNew.tabIndex = -1;
            target.focus();
        });
        close.addEventListener('click', () => {
            selectYear(year);
            more.focus();
        });
        selectYear(year);
        syncCalendarYear();
        window.addEventListener('pageshow', syncCalendarYear);
        document.addEventListener('visibilitychange', () => {
            if (!document.hidden)
                syncCalendarYear();
        });
        window.setInterval(refreshCtftimeEvents, eventsRefreshInterval);
        picker.hidden = false;
    }
    setupCompetitionYears();
    function setupCtftimeRanking() {
        const year = required('.ranking-year');
        const checked = required('.ranking-checked');
        const time = required('.ranking-checked time');
        const metrics = required('.ranking-metrics');
        const world = required('.ranking-world');
        const korea = required('.ranking-korea');
        const points = required('.ranking-points');
        const fallback = required('.ranking-fallback');
        const checkedFormat = new Intl.DateTimeFormat('sv-SE', {
            timeZone: 'Asia/Seoul', dateStyle: 'short',
        });
        let latestCheckedAt = 0;
        async function loadRanking(url) {
            try {
                const response = await fetch(url);
                if (!response.ok)
                    return;
                const data = await response.json();
                if (data?.teamId !== ctftimeTeamId || !positiveInteger(data.year) ||
                    !positiveInteger(data.worldRank) || !positiveInteger(data.koreaRank) ||
                    typeof data.points !== 'number' || !Number.isFinite(data.points) || data.points < 0 ||
                    typeof data.checkedAt !== 'string')
                    return;
                const checkedAt = Date.parse(data.checkedAt);
                if (!Number.isFinite(checkedAt) || checkedAt <= latestCheckedAt)
                    return;
                latestCheckedAt = checkedAt;
                year.textContent = String(data.year);
                time.dateTime = data.checkedAt;
                time.textContent = checkedFormat.format(checkedAt);
                world.textContent = String(data.worldRank);
                korea.textContent = String(data.koreaRank);
                points.textContent = data.points.toFixed(3);
                year.hidden = checked.hidden = metrics.hidden = false;
                fallback.hidden = true;
            }
            catch {
                // The other snapshot or the CTFtime profile link remains available.
            }
        }
        void loadRanking('./assets/ctftime-ranking.json');
        void loadRanking(`${ctftimeDataUrl}ctftime-ranking.json`);
    }
    setupCtftimeRanking();
    const links = Array.from(nav.querySelectorAll('a'));
    if ('IntersectionObserver' in window) {
        const observer = new IntersectionObserver(entries => {
            for (const entry of entries) {
                if (!entry.isIntersecting)
                    continue;
                for (const link of links) {
                    const active = link.hash === `#${entry.target.id}`;
                    link.classList.toggle('active', active);
                    if (active)
                        link.setAttribute('aria-current', 'location');
                    else
                        link.removeAttribute('aria-current');
                }
            }
        }, { rootMargin: '-15% 0px -60% 0px', threshold: 0 });
        document.querySelectorAll('main > section').forEach(section => observer.observe(section));
    }
    function setupMotion() {
        const hero = required('.hero');
        const particleLayer = required('.hero-particles');
        const codeLayer = required('.hero-code-rain');
        const finePointer = window.matchMedia('(hover: hover) and (pointer: fine)');
        const entrances = new Set();
        let heroVisible = !('IntersectionObserver' in window);
        let heroHeight = 1;
        let frame = 0;
        let pointerX = 0;
        let pointerY = 0;
        let scrollY = 0;
        let currentX = 0;
        let currentY = 0;
        const canMove = () => !reducedMotion.matches;
        const sceneRunning = () => canMove() && heroVisible && !document.hidden;
        function createAtmosphere() {
            // CSS animates these small layers on the compositor; no continuous JS loop.
            const particles = document.createDocumentFragment();
            const particleCount = window.matchMedia('(max-width: 760px)').matches ? 12 : 24;
            for (let index = 0; index < particleCount; index += 1) {
                const particle = document.createElement('i');
                particle.className = 'scene-particle';
                particle.style.setProperty('--x', `${24 + Math.random() * 76}%`);
                particle.style.setProperty('--size', `${1.5 + Math.random() * 3}px`);
                particle.style.setProperty('--alpha', `${.35 + Math.random() * .45}`);
                particle.style.setProperty('--sway', `${-50 + Math.random() * 100}px`);
                particle.style.setProperty('--drift', `${-140 + Math.random() * 220}px`);
                particle.style.setProperty('--duration', `${10 + Math.random() * 14}s`);
                particle.style.setProperty('--delay', `${-Math.random() * 24}s`);
                particles.append(particle);
            }
            particleLayer.append(particles);
            const streams = document.createDocumentFragment();
            const codeLines = ['0x4857414C42494E', 'while(1){scan();}', 'SHA256::7B4E29AF', '10110010::01101001', 'return{ok:true}', 'HWALBIN::0x1F90', 'byte[16]=>0xFF', '0b01101100^0111'];
            const streamCount = 20;
            for (let index = 0; index < streamCount; index += 1) {
                const stream = document.createElement('span');
                stream.className = 'code-stream';
                stream.textContent = codeLines[(index * 3) % codeLines.length];
                stream.style.setProperty('--code-x', `${12 + (index + Math.random() * .55) * 4.4}%`);
                stream.style.setProperty('--code-speed', `${7 + Math.random() * 10}s`);
                stream.style.setProperty('--code-delay', `${-Math.random() * 16}s`);
                stream.style.setProperty('--code-size', `${10 + Math.random() * 4}px`);
                stream.style.setProperty('--code-alpha', `${.34 + Math.random() * .41}`);
                streams.append(stream);
            }
            codeLayer.append(streams);
        }
        function paintScene() {
            frame = 0;
            if (!sceneRunning())
                return;
            const targetY = pointerY + scrollY;
            currentX += (pointerX - currentX) * .065;
            currentY += (targetY - currentY) * .065;
            hero.style.setProperty('--scene-x', `${currentX.toFixed(2)}px`);
            hero.style.setProperty('--scene-y', `${currentY.toFixed(2)}px`);
            if (Math.abs(pointerX - currentX) + Math.abs(targetY - currentY) > .08)
                queueScene();
        }
        function queueScene() {
            if (!frame && sceneRunning())
                frame = requestAnimationFrame(paintScene);
        }
        function updateSceneState() {
            root.dataset.motion = canMove() ? 'running' : 'paused';
            hero.dataset.scene = sceneRunning() ? 'running' : 'paused';
            if (!sceneRunning()) {
                cancelAnimationFrame(frame);
                frame = 0;
            }
            else {
                if (!codeLayer.childElementCount)
                    createAtmosphere();
                queueScene();
            }
            if (!canMove() || document.hidden)
                entrances.forEach(animation => animation.finish());
        }
        function updateSceneSize() {
            heroHeight = Math.max(1, hero.offsetHeight);
            hero.style.setProperty('--travel', `${heroHeight + 50}px`);
            scrollY = Math.min(window.scrollY / heroHeight, 1) * 18;
            queueScene();
        }
        hero.addEventListener('pointermove', event => {
            if (!finePointer.matches || !sceneRunning())
                return;
            const bounds = hero.getBoundingClientRect();
            pointerX = ((event.clientX - bounds.left) / bounds.width - .5) * -24;
            pointerY = ((event.clientY - bounds.top) / bounds.height - .5) * -16;
            queueScene();
        }, { passive: true });
        hero.addEventListener('pointerleave', () => {
            pointerX = 0;
            pointerY = 0;
            queueScene();
        });
        window.addEventListener('scroll', () => {
            if (!heroVisible)
                return;
            scrollY = Math.min(window.scrollY / heroHeight, 1) * 18;
            queueScene();
        }, { passive: true });
        if (typeof ResizeObserver !== 'undefined')
            new ResizeObserver(updateSceneSize).observe(hero);
        else
            window.addEventListener('resize', updateSceneSize, { passive: true });
        document.addEventListener('visibilitychange', updateSceneState);
        reducedMotion.addEventListener('change', updateSceneState);
        function reveal(element, delay = 0) {
            if (!canMove() || document.hidden || typeof element.animate !== 'function')
                return;
            const animation = element.animate([
                { opacity: 0, transform: 'translateY(22px)' },
                { opacity: 1, transform: 'translateY(0)' }
            ], { duration: 720, delay, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' });
            entrances.add(animation);
            animation.onfinish = () => entrances.delete(animation);
        }
        updateSceneSize();
        updateSceneState();
        hero.querySelectorAll('.hero-copy > *').forEach((element, index) => reveal(element, index * 85));
        if ('IntersectionObserver' in window) {
            const sceneObserver = new IntersectionObserver(entries => {
                heroVisible = entries[0].isIntersecting;
                updateSceneState();
            });
            sceneObserver.observe(hero);
        }
    }
    setupMotion();
    function setupSectionTransitions() {
        if (!('IntersectionObserver' in window))
            return;
        const sections = Array.from(document.querySelectorAll('main > .content'));
        const header = required('.header');
        let observer;
        function updateSections(entries) {
            for (const entry of entries) {
                const section = entry.target;
                // Re-arm only after a chapter leaves the view, so scrolling within a
                // tall mobile section never restarts its entrance or hides its links.
                section.dataset.sectionReveal = entry.isIntersecting || section.contains(document.activeElement)
                    ? 'visible' : 'waiting';
            }
        }
        for (const section of sections) {
            section.querySelectorAll('.section-heading, .about-layout > .section-label, .about-body > *, .member-grid, .activity-layout > *, .faq-layout > div:first-child, .questions > details').forEach((item, index) => {
                item.dataset.sectionItem = '';
                item.style.setProperty('--section-order', String(index));
            });
            section.addEventListener('focusin', () => { section.dataset.sectionReveal = 'visible'; });
        }
        function syncSections() {
            observer?.disconnect();
            if (!reducedMotion.matches) {
                observer = new IntersectionObserver(updateSections, {
                    rootMargin: `-${header.offsetHeight + 1}px 0px -1px 0px`, threshold: 0,
                });
            }
            for (const section of sections) {
                const bounds = section.getBoundingClientRect();
                const inView = bounds.top < window.innerHeight - 1 && bounds.bottom > header.offsetHeight + 1;
                section.dataset.sectionReveal = reducedMotion.matches || inView ? 'visible' : 'waiting';
                if (!reducedMotion.matches)
                    observer?.observe(section);
            }
        }
        reducedMotion.addEventListener('change', syncSections);
        window.matchMedia('(max-width: 760px)').addEventListener('change', syncSections);
        window.addEventListener('pageshow', syncSections);
        syncSections();
    }
    setupSectionTransitions();
    console.log('[HWALBIN] 눈에 보이는 것이 전부는 아닙니다. /robots.txt를 살펴보세요.');
    console.log('[HWALBIN] There is more than meets the eye. Take a look at /robots.txt.');
    const flagDialog = required('#flag-dialog');
    const flagValue = required('#flag-value');
    let logoClicks = 0;
    document.querySelectorAll('.brand').forEach(logo => {
        logo.addEventListener('click', event => {
            if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
                return;
            logoClicks += 1;
            if (logoClicks < 5)
                return;
            logoClicks = 0;
            event.preventDefault();
            flagValue.textContent = 'hwalbin{h3y_th3r3_w3lc0m3_t0_hw4lb1n_5ec}';
            if (!flagDialog.open)
                flagDialog.showModal();
        });
    });
})();
