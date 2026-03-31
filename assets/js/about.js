/**
 * NGO Frontend — About Page Dynamic Integration
 * Fetches data from GET /api/about and renders all 5 sections:
 *   banner · ourMission · ourVision · team · ourJourney
 * Falls back to rich placeholder defaults if backend is empty or unreachable.
 */

/* ══════════════════════
   DEFAULTS
══════════════════════ */
const ABOUT_DEFAULTS = {
    banner: {
        header: 'Our Story',
        title: 'Who We Are',
        description: 'A community of changemakers, bound by one belief: every person deserves the dignity of opportunity.'
    },
    ourMission: {
        header: 'Our Mission',
        title: 'More Than Charity — <em>Partnership</em>',
        description: 'RootsBridge was founded in 2012 by a group of Nigerian professionals who believed that sustainable development isn\'t about doing things <em>for</em> communities — it\'s about doing things <em>with</em> them.\n\nWe embed ourselves in communities for months before launching any intervention. We listen first. We design together. We measure together. And we celebrate together when targets are hit.',
        cards: [
            { icon: '', title: 'Sustainability',  description: 'Every project is built to thrive beyond our involvement.' },
            { icon: '', title: 'Partnership',     description: 'We work with communities, never above them.' },
            { icon: '', title: 'Transparency',    description: 'Every naira tracked and publicly reported.' },
            { icon: '', title: 'Impact-First',    description: 'We measure outcomes, not activities.' }
        ]
    },
    ourVision: {
        icon: '',
        title: 'Our Vision',
        description: 'A West Africa where every child can read, every family has clean water, and every woman has the tools to build economic independence. We are 12 years into that mission.',
        progress: 73
    },
    team: {
        header: 'The People',
        title: 'Meet Our Leadership',
        card: [
            { name: 'Dr. Amina Yusuf',  role: 'Executive Director & Co-founder', image: '' },
            { name: 'Chukwu Eze PhD',   role: 'Director of Programs',            image: '' },
            { name: 'Fatima Bello',     role: 'Head of Field Operations',        image: '' },
            { name: 'Ibrahim Hassan',   role: 'Finance & Compliance Lead',       image: '' }
        ]
    },
    ourJourney: [
        { year: '2012', title: 'RootsBridge Founded',           description: '7 passionate Nigerians. A shared vision. ₦500,000 seed fund. Our first literacy program reached 40 children in Ajegunle.' },
        { year: '2015', title: 'Expansion to 5 States',        description: 'Opened field offices in Kano, Cross River, and Delta. Launched the Clean Water Initiative with USAID partnership.' },
        { year: '2018', title: '1,000 Beneficiaries Milestone', description: 'Celebrated reaching our first thousand beneficiaries. Launched the Women in Business empowerment program.' },
        { year: '2021', title: 'COVID-19 Emergency Response',   description: 'Pivoted to food relief and health kits. Reached 480 vulnerable families during the pandemic lockdowns.' },
        { year: '2024', title: 'Best NGO Award',               description: 'Recognized by the NGO Accountability Board as Nigeria\'s top-rated community development NGO. 2,841 beneficiaries served.' }
    ]
};

/* ══════════════════════
   MERGE HELPER
══════════════════════ */
function _aboutVal(a, b) {
    if (a === null || a === undefined) return b;
    if (typeof a === 'string') return a.trim() !== '' ? a : b;
    if (Array.isArray(a)) return a.length > 0 ? a : b;
    if (typeof a === 'number') return (a !== 0) ? a : b;
    return a || b;
}

function _aboutMerge(data, defaults) {
    const out = {};
    for (const key of Object.keys(defaults)) {
        const bVal = data ? data[key] : undefined;
        const dVal = defaults[key];
        if (Array.isArray(dVal)) {
            out[key] = (Array.isArray(bVal) && bVal.length > 0) ? bVal : dVal;
        } else if (typeof dVal === 'object' && dVal !== null) {
            out[key] = _aboutMerge(bVal, dVal);
        } else {
            out[key] = _aboutVal(bVal, dVal);
        }
    }
    return out;
}

/* ══════════════════════
   1. BANNER
══════════════════════ */
function renderAboutBanner(banner) {
    const headerEl = document.getElementById('about-banner-header');
    const titleEl  = document.getElementById('about-banner-title');
    const descEl   = document.getElementById('about-banner-desc');
    if (headerEl) headerEl.textContent = banner.header;
    if (titleEl)  titleEl.innerHTML    = banner.title;
    if (descEl)   descEl.textContent   = banner.description;
}

/* ══════════════════════
   2. MISSION
══════════════════════ */
const CARD_VALUE_ICONS = ['🌱', '🤝', '📊', '⚡', '🎯', '🌍', '💡', '❤️'];
const CARD_ICON_COLORS = ['si-green', 'si-terra', 'si-gold', 'si-blue', 'si-green', 'si-terra', 'si-gold', 'si-blue'];

function renderAboutMission(mission) {
    const eyebrowEl = document.getElementById('about-mission-eyebrow');
    const titleEl   = document.getElementById('about-mission-title');
    const descEl    = document.getElementById('about-mission-desc');
    const gridEl    = document.getElementById('about-values-grid');

    if (eyebrowEl) eyebrowEl.textContent = mission.header;
    if (titleEl)   titleEl.innerHTML     = mission.title;

    // Description may have newlines — split into paragraphs
    if (descEl && mission.description) {
        descEl.innerHTML = mission.description
            .split('\n\n')
            .filter(p => p.trim())
            .map(p => `<p style="font-size:15px;color:var(--muted);line-height:1.8;margin-bottom:22px;">${p.trim()}</p>`)
            .join('');
    }

    if (!gridEl) return;
    if (mission.cards && mission.cards.length > 0) {
        gridEl.innerHTML = mission.cards.map((card, i) => {
            const colorClass = CARD_ICON_COLORS[i % CARD_ICON_COLORS.length];
            const emoji      = CARD_VALUE_ICONS[i % CARD_VALUE_ICONS.length];
            const iconHtml   = card.icon
                ? `<img src="${card.icon}" alt="${card.title}" style="width:28px;height:28px;object-fit:contain;">`
                : emoji;
            return `<div class="value-card">
                <div class="val-ico ${colorClass}" style="border-radius:9px;">${iconHtml}</div>
                <div>
                    <div class="val-title">${card.title}</div>
                    <div class="val-desc">${card.description}</div>
                </div>
            </div>`;
        }).join('');
    } else {
        gridEl.innerHTML = '';
    }
}

/* ══════════════════════
   3. VISION
══════════════════════ */
function renderAboutVision(vision) {
    const titleEl    = document.getElementById('about-vision-title');
    const descEl     = document.getElementById('about-vision-desc');
    const progressEl = document.getElementById('about-vision-bar');
    const progressLbl= document.getElementById('about-vision-progress-label');
    const iconEl     = document.getElementById('about-vision-icon');

    if (iconEl) {
        iconEl.innerHTML = vision.icon
            ? `<img src="${vision.icon}" alt="Vision" style="width:64px;height:64px;object-fit:contain;">`
            : `<span style="font-size:48px;margin-bottom:16px;display:block;">🌍</span>`;
    }
    if (titleEl) titleEl.textContent = vision.title;
    if (descEl)  descEl.textContent  = vision.description;

    const pct = Number(vision.progress) || 0;
    if (progressEl)  progressEl.style.width = `${pct}%`;
    if (progressLbl) progressLbl.textContent = `${pct}% of annual impact target achieved`;
}

/* ══════════════════════
   4. TEAM
══════════════════════ */
const TEAM_AV_COLORS  = ['tc-green', 'tc-terra', 'tc-blue', 'tc-gold'];
const TEAM_AV_FALLBACK = ['👩', '👨', '👩', '👨', '🧑', '👩', '👨', '🧑'];

function renderAboutTeam(teamData) {
    const eyebrowEl = document.getElementById('about-team-eyebrow');
    const titleEl   = document.getElementById('about-team-title');
    const gridEl    = document.getElementById('about-team-grid');

    if (eyebrowEl) eyebrowEl.textContent = teamData.header;
    if (titleEl)   titleEl.textContent   = teamData.title;

    if (!gridEl) return;
    const members = teamData.card || [];
    if (members.length > 0) {
        gridEl.innerHTML = members.map((m, i) => {
            const avClass = TEAM_AV_COLORS[i % TEAM_AV_COLORS.length];
            const avatarHtml = m.image
                ? `<img src="${m.image}" alt="${m.name}" style="width:100%;height:100%;object-fit:cover;border-radius:50%;">`
                : `<div class="team-av ${avClass}" style="width:72px;height:72px;font-size:32px;display:flex;align-items:center;justify-content:center;border-radius:50%;">${TEAM_AV_FALLBACK[i % TEAM_AV_FALLBACK.length]}</div>`;
            const imgWrapper = m.image
                ? `<div style="width:72px;height:72px;border-radius:50%;overflow:hidden;flex-shrink:0;">${avatarHtml}</div>`
                : avatarHtml;
            return `<div class="team-card">
                ${imgWrapper}
                <div class="team-body">
                    <div class="team-name">${m.name}</div>
                    <div class="team-role">${m.role}</div>
                    <div class="team-social">
                        <a href="#" title="Twitter">𝕏</a>
                        <a href="#" title="LinkedIn">in</a>
                        <a href="mailto:" title="Email">📧</a>
                    </div>
                </div>
            </div>`;
        }).join('');
    } else {
        gridEl.innerHTML = '';
    }
}

/* ══════════════════════
   5. JOURNEY / TIMELINE
══════════════════════ */
function renderAboutJourney(items) {
    const tlEl = document.getElementById('about-timeline');
    if (!tlEl) return;
    if (items && items.length > 0) {
        tlEl.innerHTML = items.map(item => `
            <div class="tl-item">
                <div class="tl-year">${item.year}</div>
                <div class="tl-title">${item.title}</div>
                <div class="tl-desc">${item.description}</div>
            </div>`).join('');
    } else {
        tlEl.innerHTML = '';
    }
}

/* ══════════════════════
   MAIN RENDER
══════════════════════ */
function renderAbout(rawData) {
    const data = {
        banner:     _aboutMerge(rawData?.banner,     ABOUT_DEFAULTS.banner),
        ourMission: _aboutMerge(rawData?.ourMission, ABOUT_DEFAULTS.ourMission),
        ourVision:  _aboutMerge(rawData?.ourVision,  ABOUT_DEFAULTS.ourVision),
        team:       _aboutMerge(rawData?.team,       ABOUT_DEFAULTS.team),
        ourJourney: (Array.isArray(rawData?.ourJourney) && rawData.ourJourney.length > 0)
            ? rawData.ourJourney
            : ABOUT_DEFAULTS.ourJourney
    };

    renderAboutBanner(data.banner);
    renderAboutMission(data.ourMission);
    renderAboutVision(data.ourVision);
    renderAboutTeam(data.team);
    renderAboutJourney(data.ourJourney);
}

/* ══════════════════════
   FETCH & INIT
══════════════════════ */
async function initAbout() {
    const apiUrl = (typeof CONFIG !== 'undefined' && CONFIG.API_URL)
        ? CONFIG.API_URL
        : 'http://localhost:5000/api';

    try {
        const res = await fetch(`${apiUrl}/about`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' },
            cache: 'no-cache'
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        renderAbout(Array.isArray(data) ? data[0] : data);
    } catch (err) {
        console.warn('[About] Could not fetch backend data, using defaults.', err.message);
        renderAbout(null);
    }
}
