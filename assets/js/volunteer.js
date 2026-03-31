/**
 * NGO Frontend — Volunteer Page Dynamic Integration
 * Fetches GET /api/volunteer → renders banner + benefits cards (card[])
 * Volunteer APPLICATION is posted to POST /api/volunteer-app-form
 * Fields: banner{header,title,description}, header, title, card[]{title,description,icon}
 */

const VOLUNTEER_DEFAULTS = {
    banner: {
        header: 'Join the Movement',
        title: 'Volunteer With Us ❤️',
        description: 'You have skills. Communities need them. Let\'s connect the dots — and change lives together.'
    },
    header: 'Why Volunteer',
    title: 'What You\'ll Gain',
    card: [
        { icon: '', title: 'Real-World Impact',         description: 'See the direct difference your work makes in communities. We share detailed impact reports with every volunteer.' },
        { icon: '', title: 'Certificate & Recognition', description: 'Receive an internationally recognized certificate of service and letter of recommendation after 3 months.' },
        { icon: '', title: 'Network of Change-makers',  description: 'Join 347 active volunteers across Nigeria — professionals, students, and passionate individuals.' },
        { icon: '', title: 'Documented Journey',        description: 'Professional field photography of your work. Stories featured on our platforms (with your consent).' },
        { icon: '', title: 'Skills Development',        description: 'Training in project management, community mobilization, and development sector best practices.' },
        { icon: '', title: 'Personal Fulfillment',      description: '95% of our volunteers report the experience as one of the most meaningful of their lives.' }
    ]
};

const VOL_EMOJIS = ['🌍','🎓','🤝','📸','🧠','💚','🎯','🌱'];

function renderVolunteer(rawData) {
    const banner = rawData?.banner || VOLUNTEER_DEFAULTS.banner;
    const header = (rawData?.header && rawData.header.trim()) ? rawData.header : VOLUNTEER_DEFAULTS.header;
    const title  = (rawData?.title  && rawData.title.trim())  ? rawData.title  : VOLUNTEER_DEFAULTS.title;
    const cards  = (Array.isArray(rawData?.card) && rawData.card.length) ? rawData.card : VOLUNTEER_DEFAULTS.card;

    // Banner
    const bHdrEl  = document.getElementById('vol-banner-header');
    const bTitEl  = document.getElementById('vol-banner-title');
    const bDescEl = document.getElementById('vol-banner-desc');
    if (bHdrEl)  bHdrEl.textContent  = banner.header  || VOLUNTEER_DEFAULTS.banner.header;
    if (bTitEl)  bTitEl.innerHTML    = banner.title   || VOLUNTEER_DEFAULTS.banner.title;
    if (bDescEl) bDescEl.textContent = banner.description || VOLUNTEER_DEFAULTS.banner.description;

    // Benefits section eyebrow + title
    const secHdrEl = document.getElementById('vol-section-header');
    const secTitEl = document.getElementById('vol-section-title');
    if (secHdrEl) secHdrEl.textContent = header;
    if (secTitEl) secTitEl.textContent = title;

    // Benefit cards
    const gridEl = document.getElementById('vol-benefits-grid');
    if (!gridEl) return;
    gridEl.innerHTML = cards.map((c, i) => {
        const iconHtml = c.icon
            ? `<img src="${c.icon}" alt="${c.title}" style="width:36px;height:36px;object-fit:contain;">`
            : VOL_EMOJIS[i % VOL_EMOJIS.length];
        return `<div class="benefit-card">
            <div class="benefit-icon">${iconHtml}</div>
            <div class="benefit-title">${c.title}</div>
            <div class="benefit-desc">${c.description}</div>
        </div>`;
    }).join('');
}

/* ══════════════════════
   APPLICATION FORM SUBMIT
══════════════════════ */
async function submitVolunteerApp(e) {
    e.preventDefault();
    const btn = document.getElementById('vol-submit-btn');
    const apiUrl = (typeof CONFIG !== 'undefined' && CONFIG.API_URL) ? CONFIG.API_URL : 'http://localhost:5000/api';

    const payload = {
        firstname:        document.getElementById('vol-firstname')?.value?.trim(),
        lastname:         document.getElementById('vol-lastname')?.value?.trim(),
        email:            document.getElementById('vol-email')?.value?.trim(),
        phonenumber:      document.getElementById('vol-phone')?.value?.trim(),
        stateOfResidence: document.getElementById('vol-state')?.value,
        availability:     document.getElementById('vol-availability')?.value,
        areaOfExpertise:  document.getElementById('vol-expertise')?.value,
        preferredProgram: document.getElementById('vol-program')?.value,
        whatYouVolunteer: document.getElementById('vol-motivation')?.value?.trim()
    };

    // Basic validation
    if (!payload.firstname || !payload.lastname || !payload.email || !payload.phonenumber) {
        if (typeof toast === 'function') toast('warn', 'Missing Fields', 'Please fill in all required fields.', '⚠️');
        return;
    }

    if (btn) { btn.disabled = true; btn.textContent = 'Submitting…'; }

    try {
        const res = await fetch(`${apiUrl}/volunteer/applications`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || `HTTP ${res.status}`);
        }
        if (typeof toast === 'function') toast('success', 'Application Sent! 🎉', 'We\'ll review your application and reach out within 3 business days.', '❤️');
        document.getElementById('vol-app-form')?.reset();
    } catch (err) {
        console.error('[Volunteer] Submit failed:', err);
        if (typeof toast === 'function') toast('error', 'Submission Failed', err.message || 'Please try again.', '❌');
    } finally {
        if (btn) { btn.disabled = false; btn.innerHTML = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" style="width:16px;height:16px;"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg> Submit Application'; }
    }
}

/* ══════════════════════
   FETCH & INIT
══════════════════════ */
async function initVolunteer() {
    const apiUrl = (typeof CONFIG !== 'undefined' && CONFIG.API_URL) ? CONFIG.API_URL : 'http://localhost:5000/api';
    try {
        const res = await fetch(`${apiUrl}/volunteer`, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        renderVolunteer(Array.isArray(data) ? data[0] : data);
    } catch (e) {
        console.warn('[Volunteer] Using defaults.', e.message);
        renderVolunteer(null);
    }

    // Wire form
    const form = document.getElementById('vol-app-form');
    if (form) form.addEventListener('submit', submitVolunteerApp);
}
