/**
 * NGO Frontend — News Page Dynamic Integration (v2.1.0)
 * Fetches data from GET /api/news and renders the news grid.
 */

const NEWS_DEFAULTS = {
    header: 'News & Stories 📰',
    title: '',
    description: 'Real stories from the field. Updates from our programs. Impact that you helped create.',
    cards: [
        { tag: 'Program Update', title: 'Child Literacy Drive Hits 80% Target — 482 Children Now in School', excerpt: 'After 9 months of field work across Lagos Island and Abuja Municipal, our flagship program has enrolled 482 children who had never set foot in a classroom.', date: 'March 20, 2025' },
        { tag: 'Field Report', title: '18 New Boreholes Installed in Kano Communities This Quarter', excerpt: 'Our Clean Water Initiative team completed the third phase of borehole installations, bringing safe water access to over 3,200 residents across 6 Kano communities.', date: 'March 15, 2025' },
        { tag: 'Recognition', title: 'RootsBridge Wins "Best NGO 2024" Award at Lagos Development Summit', excerpt: 'We were humbled to receive the NGO Accountability Board\'s highest honour, recognizing our transparent reporting and measurable community outcomes.', date: 'March 2, 2025' }
    ]
};

function renderNews(data) {
    const d = data || NEWS_DEFAULTS;
    const hdr = document.getElementById('news-banner-header');
    const tit = document.getElementById('news-banner-title');
    const desc = document.getElementById('news-banner-desc');
    const grid = document.getElementById('news-grid');

    if (hdr) hdr.textContent = d.header || NEWS_DEFAULTS.header;
    if (tit) {
        if (d.title) { tit.textContent = d.title; tit.style.display = 'block'; }
        else { tit.style.display = 'none'; }
    }
    if (desc) desc.textContent = d.description || NEWS_DEFAULTS.description;

    if (grid) {
        const cards = (d.cards && d.cards.length) ? d.cards : NEWS_DEFAULTS.cards;
        grid.innerHTML = cards.map((c, i) => {
            const emojis = ['🌿', '💧', '🏆', '👩‍💼', '🌾', '🎓'];
            const colors = ['ni-1', 'ni-2', 'ni-3', '', '', ''];
            const style = i >= 3 ? `background:linear-gradient(135deg, ${['#8a4a1a','#1a4a2a','#4a1a8a'][i%3]}, ${['#c08030','#3a8a50','#7a3ac0'][i%3]});` : '';
            
            return `
                <div class="news-card">
                    <div class="news-img ${!c.icon && !c.image ? (colors[i % 6] || '') : ''}" style="${!c.icon && !c.image ? style : ''}">
                        ${(c.icon || c.image) 
                            ? `<img src="${c.icon || c.image}" alt="${c.title}" style="width:100%;height:100%;object-fit:cover;">` 
                            : emojis[i % 6]}
                    </div>
                    <div class="news-body">
                        <div class="news-tag">${c.header || c.tag || 'News'}</div>
                        <div class="news-title">${c.title || 'Update'}</div>
                        <div class="news-excerpt">${c.description || c.excerpt || 'Read more about our recent updates.'}</div>
                        <div class="news-footer">
                            <span>${c.date || 'Recently'}</span>
                            <span class="read-more" onclick="toast('info','Field Story','Full article functionality coming soon...','📖')">Read More →</span>
                        </div>
                    </div>
                </div>`;
        }).join('');
    }
}

async function initNews() {
    const apiUrl = (typeof CONFIG !== 'undefined' && CONFIG.API_URL) ? CONFIG.API_URL : 'http://localhost:5000/api';
    console.log('[News] Fetching field stories (v2.1.0)...');

    try {
        const res = await fetch(`${apiUrl}/news`, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        // Handle array or object
        renderNews(Array.isArray(data) ? data[0] : data);
    } catch (err) {
        console.warn('[News] Using defaults.', err.message);
        renderNews(null);
    }
}

window.initNews = initNews;
