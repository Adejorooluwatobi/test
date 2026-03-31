/**
 * NGO Frontend — Programs Page Dynamic Integration
 * Fetches GET /api/program → renders banner + card[] on programs.html
 * Fields per card: header, title, description, progress, reaching, icon, image, buttonText, buttonLink
 */

const PROGRAM_DEFAULTS = {
    banner: {
        header: 'Active Initiatives',
        title: 'Our Programs',
        description: 'Six programs. One mission. Transforming lives across West Africa\'s most underserved communities.'
    },
    card: [
        { header: 'Education',   title: 'Child Literacy Drive',        description: 'Enrolling out-of-school children aged 6–14 in structured literacy programs, providing materials, trained teachers, and parental support.', progress: 80, reaching: '482 children',  icon: '', image: '', buttonText: 'Learn More', buttonLink: '#' },
        { header: 'Health',      title: 'Clean Water Initiative',       description: 'Installing boreholes, solar-powered pumps, and water filtration systems in remote communities without access to safe drinking water.', progress: 65, reaching: '318 families',  icon: '', image: '', buttonText: 'Learn More', buttonLink: '#' },
        { header: 'Health',      title: 'Rural Health Outreach',        description: 'Quarterly medical camps, immunizations, and maternal health services reaching women and children in underserved rural areas.', progress: 92, reaching: '721 patients',  icon: '', image: '', buttonText: 'Learn More', buttonLink: '#' },
        { header: 'Empowerment', title: 'Women in Business',            description: 'Micro-loans up to ₦150,000, 6-week business bootcamp, and ongoing mentorship for women-led micro enterprises.', progress: 45, reaching: '203 women',    icon: '', image: '', buttonText: 'Learn More', buttonLink: '#' },
        { header: 'Livelihood',  title: 'Youth Skills Training',        description: 'Technical and vocational training in carpentry, electrical work, fashion design, and digital literacy for unemployed youth aged 16–25.', progress: 30, reaching: '156 youth',    icon: '', image: '', buttonText: 'Learn More', buttonLink: '#' },
        { header: 'Environment', title: 'Food Security & Farming',      description: 'Teaching smallholder farmers modern, climate-resilient farming techniques and connecting them with cooperative markets.', progress: 58, reaching: '290 farmers',  icon: '', image: '', buttonText: 'Learn More', buttonLink: '#' }
    ]
};

const PROG_BANNER_CYCLE = ['pb-edu','pb-water','pb-health','pb-women','pb-skills','pb-food'];
const PROG_TAG_MAP = { education:'pt-edu', health:'pt-health', empowerment:'pt-terra', livelihood:'pt-terra', environment:'pt-edu', water:'pt-health', women:'pt-terra' };
const PROG_EMOJI   = ['📚','💧','🏥','👩','🛠️','🌾'];

function _progTagClass(header, i) {
    if (!header) return 'pt-edu';
    const k = header.toLowerCase();
    for (const key of Object.keys(PROG_TAG_MAP)) { if (k.includes(key)) return PROG_TAG_MAP[key]; }
    return ['pt-edu','pt-health','pt-terra'][i % 3];
}

function renderPrograms(rawData) {
    const banner = rawData?.banner || PROGRAM_DEFAULTS.banner;
    const cards  = (Array.isArray(rawData?.card) && rawData.card.length) ? rawData.card : PROGRAM_DEFAULTS.card;

    // Banner
    const hdrEl  = document.getElementById('prog-banner-header');
    const titEl  = document.getElementById('prog-banner-title');
    const descEl = document.getElementById('prog-banner-desc');
    if (hdrEl)  hdrEl.textContent  = banner.header  || PROGRAM_DEFAULTS.banner.header;
    if (titEl)  titEl.textContent  = banner.title   || PROGRAM_DEFAULTS.banner.title;
    if (descEl) descEl.textContent = banner.description || PROGRAM_DEFAULTS.banner.description;

    // Cards
    const gridEl = document.getElementById('programs-full-grid');
    if (!gridEl) return;

    gridEl.innerHTML = cards.map((c, i) => {
        const bannerClass = PROG_BANNER_CYCLE[i % PROG_BANNER_CYCLE.length];
        const tagClass    = _progTagClass(c.header, i);
        const emoji       = PROG_EMOJI[i % PROG_EMOJI.length];
        const progress    = Number(c.progress) || 0;
        const activeIcon = (c.icon && (c.icon.startsWith('http') || c.icon.includes('/upload/') || c.icon.length > 10))
            ? `<img src="${c.icon}" alt="${c.title}" style="width:100%;height:100%;object-fit:cover;border-radius:12px;">`
            : (c.icon || emoji);

        const bannerHtml  = c.image
            ? `<div class="prog-banner ${bannerClass}" style="padding:0;overflow:hidden;"><img src="${c.image}" alt="${c.title}" style="width:100%;height:100%;object-fit:cover;"></div>`
            : `<div class="prog-banner ${bannerClass}">${activeIcon}</div>`;
        const tagHtml     = c.header ? `<span class="prog-tag ${tagClass}">${c.header}</span>` : '';
        const progressHtml = progress > 0
            ? `<div style="margin-bottom:14px;">
                <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:5px;"><span>Progress</span><span style="font-weight:700;color:var(--accent);">${progress}%</span></div>
                <div style="background:var(--surface2);border-radius:20px;height:6px;overflow:hidden;"><div style="width:${progress}%;height:100%;background:linear-gradient(90deg,var(--accent),var(--accent3));border-radius:20px;"></div></div>
               </div>` : '';
        const reachHtml  = c.reaching ? `<div class="prog-reach">Reaching <span>${c.reaching}</span></div>` : '';
        const btnText    = c.buttonText || 'Learn More';
        const btnLink    = c.buttonLink || '#';
        return `<div class="prog-card">
            ${bannerHtml}
            <div class="prog-body">
                ${tagHtml}
                <div class="prog-title">${c.title}</div>
                <div class="prog-desc">${c.description}</div>
                ${progressHtml}
                <div class="prog-footer">
                    ${reachHtml}
                    <a href="${btnLink}" class="btn-accent" style="font-size:12px;padding:7px 14px;text-decoration:none;">${btnText}</a>
                </div>
            </div>
        </div>`;
    }).join('');
}

async function initPrograms() {
    const apiUrl = (typeof CONFIG !== 'undefined' && CONFIG.API_URL) ? CONFIG.API_URL : 'http://localhost:5000/api';
    try {
        const res = await fetch(`${apiUrl}/program`, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        renderPrograms(Array.isArray(data) ? data[0] : data);
    } catch (e) {
        console.warn('[Programs] Using defaults.', e.message);
        renderPrograms(null);
    }
}
