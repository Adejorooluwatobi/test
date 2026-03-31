/**
 * NGO Frontend — Homepage Dynamic Integration (v2.1.0)
 * Fetches data from GET /api/homepage and renders:
 * Hero, What We Do, Stats, Quotes, Testimonials, Partners
 */

const HOME_DEFAULTS = {
    banner: {
        header: 'Registered NGO · Since 2012',
        title: 'Building Bridges.<br/>Changing <span class="accent-word">Lives.</span>',
        description: 'RootsBridge connects passionate people with underserved communities across West Africa — delivering education, clean water, healthcare, and opportunity to those who need it most.',
        bannerSummary: [
            { figure: '2,841', label: 'Beneficiaries' },
            { figure: '8', label: 'Active Programs' },
            { figure: '₦18M+', label: 'Funds Raised' },
            { figure: '347', label: 'Volunteers' }
        ]
    },
    whatWeDo: {
        header: 'What We Do',
        title: 'Programs Making<br/>Real Impact',
        description: 'From literacy to clean water — our six flagship programs address the most pressing needs of communities across West Africa.',
        items: [] // Will pull from programs
    },
    quote: {
        text: 'Before RootsBridge came, my children walked 5km for water. Now we have a borehole 200 meters from our door. This is everything.',
        author: '— Mama Ngozi, Beneficiary · Cross River State, 2024',
        cards: [
            { figure: '95%', label: 'improved quality of life' },
            { figure: '100%', label: 'donations tracked' },
            { figure: '12yr', label: 'community service' },
            { figure: '4.9★', label: 'accountability rating' }
        ]
    },
    testimonials: {
        header: 'Voices of Impact',
        title: 'Stories That Move Us',
        items: [
            { text: '"Volunteering with RootsBridge transformed my perspective on development. I came to give, but I left enriched beyond measure."', author: 'Emeka Okafor', location: 'Volunteer · Lagos, 2024', avatar: '👨', color: 'si-green' },
            { text: '"The Child Literacy Drive gave my daughter access to books and a teacher for the first time. She now reads better than children in the city."', author: 'Fatima Aliyu', location: 'Beneficiary · Kano State', avatar: '👩', color: 'si-terra' }
        ]
    },
    partners: ['🌍 USAID Nigeria', '🏛️ Lagos State Govt', '🤝 United Way', '🌐 UNICEF West Africa', '💼 Tony Elumelu Foundation', '🏥 WHO Nigeria']
};

/* ══════════════════════
   RENDER HELPERS
   ══════════════════════ */

function renderHero(banner) {
    if (!banner) return;
    const eye = document.getElementById('hero-eyebrow-text');
    const tit = document.getElementById('hero-title');
    const sub = document.getElementById('hero-subtitle');
    const stats = document.getElementById('hero-stats');
    const hero = document.getElementById('hero-section');
    
    if (eye) eye.textContent = banner.header || HOME_DEFAULTS.banner.header;
    if (tit) tit.innerHTML = banner.title || HOME_DEFAULTS.banner.title;
    if (sub) sub.textContent = banner.description || HOME_DEFAULTS.banner.description;
    
    // Banner Background Overload
    if (hero) {
        if (banner.imageUrl) {
            hero.style.backgroundImage = `url(${banner.imageUrl})`;
            hero.style.backgroundSize = 'cover';
            hero.style.backgroundPosition = 'center';
            hero.style.backgroundRepeat = 'no-repeat';
        } else {
            hero.style.backgroundImage = ''; // Falls back to CSS gradient
        }
    }

    if (stats && banner.bannerSummary) {
        stats.innerHTML = banner.bannerSummary.map((s, i) => {
            const figure = s.count || s.figure || '0';
            const label  = s.label || 'Metric';
            return `
            <div class="hero-stat"><div class="hero-stat-val">${figure}</div><div class="hero-stat-lbl">${label}</div></div>
            ${i < banner.bannerSummary.length - 1 ? '<div class="hero-divider"></div>' : ''}
        `;}).join('');
    }
}

function renderWhatWeDo(data, programs) {
    if (!data) return;
    const eye = document.getElementById('whatwedo-eyebrow');
    const tit = document.getElementById('whatwedo-title');
    const sub = document.getElementById('whatwedo-desc');
    const grid = document.getElementById('programs-grid');

    if (eye) eye.textContent = data.header || HOME_DEFAULTS.whatWeDo.header;
    if (tit) tit.innerHTML = data.title || HOME_DEFAULTS.whatWeDo.title;
    if (sub) sub.textContent = data.description || HOME_DEFAULTS.whatWeDo.description;
    
    // Prioritize specific items curated for the homepage if available
    const activePrograms = (Array.isArray(data.items) && data.items.length) ? data.items : (programs || []);

    if (grid && activePrograms && activePrograms.length) {
        // Only show first 3 for homepage
        const displayed = activePrograms.slice(0, 3);
        grid.innerHTML = displayed.map((p, i) => {
           const prog = p || {};
           const progress = Number(prog.progress) || 0;
           const emojis = ['📚','💧','🏥','👩','🛠️','🌾'];
           const bannerClasses = ['pb-edu','pb-water','pb-health','pb-women','pb-skills','pb-food'];
           const tagClasses = ['pt-edu','pt-health','pt-health','pt-terra','pt-terra','pt-edu'];
           const activeIcon = (prog.icon && (prog.icon.startsWith('http') || prog.icon.includes('/upload/') || prog.icon.length > 10))
                ? `<img src="${prog.icon}" style="width:100%;height:100%;object-fit:cover;border-radius:12px;">`
                : (prog.icon || emojis[i%6]);
           
           return `
            <div class="prog-card">
              <div class="prog-banner ${bannerClasses[i%6]}">${activeIcon}</div>
              <div class="prog-body">
                <span class="prog-tag ${tagClasses[i%6]}">${prog.header || 'Program'}</span>
                <div class="prog-title">${prog.title}</div>
                <div class="prog-desc">${prog.description}</div>
                <div style="margin-bottom:14px;">
                  <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:5px;"><span>Progress</span><span style="font-weight:700;color:var(--accent);">${progress}%</span></div>
                  <div style="background:var(--surface2);border-radius:20px;height:6px;overflow:hidden;"><div style="width:${progress}%;height:100%;background:linear-gradient(90deg,var(--accent),var(--accent3));border-radius:20px;"></div></div>
                </div>
                <div class="prog-footer">
                  <div class="prog-reach">Reaching <span>${prog.reaching || '---'}</span></div>
                  <a href="programs.html" class="btn-accent" style="font-size:12px;padding:7px 14px;">Learn More</a>
                </div>
              </div>
            </div>`;
        }).join('');
    }
}

function renderQuote(quote) {
    if (!quote) return;
    const tx = document.getElementById('quote-text');
    const au = document.getElementById('quote-author');
    const mt = document.getElementById('quote-metrics');

    if (tx) tx.textContent = quote.text || HOME_DEFAULTS.quote.text;
    if (au) au.textContent = quote.author || HOME_DEFAULTS.quote.author;
    
    if (mt && quote.cards) {
        mt.innerHTML = quote.cards.map(c => {
            const figure = c.value || c.figure || '0';
            const label  = c.title || c.label  || 'Metric';
            return `<div class="impact-metric"><div class="impact-metric-val">${figure}</div><div class="impact-metric-lbl">${label}</div></div>`;
        }).join('');
    }
}

function renderTestimonials(testi) {
    if (!testi) return;
    const eye = document.getElementById('testimonials-eyebrow');
    const tit = document.getElementById('testimonials-title');
    const grid = document.getElementById('testimonials-grid');

    if (eye) eye.textContent = testi.header || HOME_DEFAULTS.testimonials.header;
    if (tit) tit.textContent = testi.title || HOME_DEFAULTS.testimonials.title;

    if (grid && testi.items) {
        grid.innerHTML = testi.items.map(m => {
            const loc = m.role || m.location || 'Member';
            const av  = m.image || m.avatar || '👤';
            const avatarHtml = av.startsWith('http') 
                ? `<img src="${av}" style="width:100%;height:100%;object-fit:cover;border-radius:9px;">` 
                : av;
            return `
            <div class="testi-card">
              <div class="testi-stars">★★★★★</div>
              <div class="testi-text">${m.text}</div>
              <div class="testi-author">
                <div class="testi-av ${m.color || 'si-green'}" style="border-radius:9px;">${avatarHtml}</div>
                <div><div class="testi-name">${m.author}</div><div class="testi-loc">${loc}</div></div>
              </div>
            </div>
        `;}).join('');
    }
}

function renderPartners(partners) {
    const row = document.getElementById('partners-row');
    if (!row) return;
    const list = (partners && partners.length) ? partners : HOME_DEFAULTS.partners;
    row.innerHTML = list.map(p => {
        if (typeof p === 'object') {
            return `<div class="partner-logo">${p.logo ? `<img src="${p.logo}" alt="${p.name}" style="height:32px;opacity:0.8;">` : p.name}</div>`;
        }
        return `<div class="partner-logo">${p}</div>`;
    }).join('');
}

function renderDonateSection(donate) {
    if (!donate) return;
    const tit = document.getElementById('donate-title');
    const desc = document.getElementById('donate-desc');
    const wrap = document.getElementById('donate-btn-wrap');
    
    if (tit) tit.textContent = donate.title   || 'Nigeria needs your help.';
    if (desc) desc.textContent = donate.description || 'Join thousands of Nigerians making a difference.';

    if (wrap && Array.isArray(donate.buttons) && donate.buttons.length) {
        wrap.innerHTML = donate.buttons.map(b => {
            const link = b.link || 'donate.html';
            return `<a href="${link}" class="btn-donate">${b.label}</a>`;
        }).join('');
    }
}

/* ══════════════════════
   INIT
   ══════════════════════ */

async function initHomepage() {
    const apiUrl = (typeof CONFIG !== 'undefined' && CONFIG.API_URL) ? CONFIG.API_URL : 'http://localhost:5000/api';
    console.log('[Homepage] Fetching dynamic content pipeline (v2.1.0)...');

    try {
        // Fetch Homepage Content & Programs in parallel
        const [hRes, pRes] = await Promise.all([
            fetch(`${apiUrl}/homepage`, { cache: 'no-cache' }),
            fetch(`${apiUrl}/program`, { cache: 'no-cache' })
        ]);

        const hData = hRes.ok ? await hRes.json() : null;
        const pData = pRes.ok ? await pRes.json() : [];
        
        // Backend often returns an array of 1 for single-page configs
        const home = Array.isArray(hData) ? hData[0] : hData;
        const progs = Array.isArray(pData) ? pData : (pData?.card || []);

        renderHero(home?.banner);
        renderWhatWeDo(home?.whatWeDo, progs);
        renderQuote(home?.quote);
        renderTestimonials(home?.testimonials);
        renderPartners(home?.partners);
        renderDonateSection(home?.donate);
        
        console.log('[Homepage] Content updated from backend.');
    } catch (err) {
        console.warn('[Homepage] Integration failed, showing fallback defaults.', err.message);
        renderHero(HOME_DEFAULTS.banner);
        renderWhatWeDo(HOME_DEFAULTS.whatWeDo, []);
        renderQuote(HOME_DEFAULTS.quote);
        renderTestimonials(HOME_DEFAULTS.testimonials);
        renderPartners(HOME_DEFAULTS.partners);
    }
}

// Global scope expose
window.initHomepage = initHomepage;
