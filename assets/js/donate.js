/**
 * NGO Frontend — Donate Page Dynamic Integration
 * Fetches GET /api/donation → renders all sections matching admin portal exactly:
 *   banner{header,title,description}
 *   choose{suggestedAmounts[], programs[]}
 *   addition[]{header, description}
 *   card[]{header, annualGoal, amountRaised, progress, items[]{figure,label}}
 *   details[]{header, accountname, bank, accountno, text}
 * Posts transactions to POST /api/donation/transaction
 */

const DONATE_DEFAULTS = {
    banner: {
        header: 'Make a Difference',
        title: 'Make a Donation 💚',
        description: 'Your generosity funds real programs that change real lives. 100% of online donations go to the field — no admin cuts.'
    },
    choose: {
        suggestedAmounts: [2500, 5000, 10000, 25000, 50000],
        programs: ['General Fund (Recommended)', 'Child Literacy Drive', 'Clean Water Initiative', 'Rural Health Outreach', 'Women in Business', 'Youth Skills Training']
    },
    addition: [
        { header: 'Your ₦5,000 Can…', description: '📚 Provide 1 child with school materials for a full term\n💧 Fund 2 days of clean water testing for a community\n💊 Cover medication for 3 patients at a health camp\n🌾 Supply seeds and tools for one farming family' }
    ],
    card: [
        { header: '2025 Funding Progress', annualGoal: 25000000, amountRaised: 18400000, progress: 73.6, items: [ { figure: '142', label: 'Donors' }, { figure: '₦130k', label: 'Avg Donation' } ] }
    ],
    details: [
        { header: 'Bank Transfer', accountname: 'RootsBridge NGO', bank: 'Access Bank', accountno: '0123456789', text: 'Please use your name as reference.' }
    ]
};

let _selectedAmount = 0;

function _fmt(n) {
    if (!n) return '₦0';
    return '₦' + Number(n).toLocaleString('en-NG');
}

/* ══════════════════════
   RENDER BANNER
══════════════════════ */
function renderDonateBanner(banner) {
    const hEl  = document.getElementById('donate-banner-header');
    const tEl  = document.getElementById('donate-banner-title');
    const dEl  = document.getElementById('donate-banner-desc');
    if (hEl && banner.header) hEl.textContent  = banner.header;
    if (tEl && banner.title)  tEl.innerHTML    = banner.title;
    if (dEl && banner.description) dEl.textContent = banner.description;
}

/* ══════════════════════
   RENDER AMOUNT BUTTONS
══════════════════════ */
function renderAmountButtons(amounts) {
    const container = document.getElementById('donate-amounts-grid');
    if (!container) return;
    
    // Choose which index to select by default (index 1 if it exists, else index 0)
    const selIdx = amounts.length > 1 ? 1 : 0;

    container.innerHTML = amounts.map((amt, i) => {
        const isSelected = i === selIdx;
        if (isSelected) _selectedAmount = amt;
        
        // Unselected buttons get the default text/border/bg. Selected gets none (css defaults kick in).
        const styles = isSelected 
            ? '' 
            : 'color:var(--text);border-color:var(--border);background:var(--surface2);';

        return `<button type="button" class="donate-amt-btn ${isSelected ? 'sel' : ''}"
            style="${styles}" onclick="_pickAmount(this, ${amt})">${_fmt(amt)}</button>`;
    }).join('') +
    `<button type="button" class="donate-amt-btn" style="color:var(--text);border-color:var(--border);background:var(--surface2);" onclick="_pickAmount(this,'custom')">Custom ✏️</button>`;
}

window._pickAmount = function(btn, val) {
    document.querySelectorAll('#donate-amounts-grid .donate-amt-btn').forEach(b => {
        b.classList.remove('sel');
        b.style.color = 'var(--text)';
        b.style.borderColor = 'var(--border)';
        b.style.background = 'var(--surface2)';
    });
    btn.classList.add('sel');
    btn.style.color = '';
    btn.style.borderColor = '';
    btn.style.background = '';

    const customRow = document.getElementById('donate-custom-row');
    if (val === 'custom') {
        if (customRow) customRow.style.display = 'block';
        _selectedAmount = 0;
    } else {
        if (customRow) customRow.style.display = 'none';
        _selectedAmount = val;
        _updateDonateBtn();
    }
};

function _updateDonateBtn() {
    const btn  = document.getElementById('donate-submit-btn');
    const custom = document.getElementById('donate-custom-input');
    const amt  = custom && custom.style.display !== 'none' && custom.value
        ? Number(custom.value) : _selectedAmount;
    if (btn) btn.textContent = `Complete Donation — ${_fmt(amt)} →`;
}

/* ══════════════════════
   RENDER PROGRAM OPTIONS
══════════════════════ */
function renderProgramOptions(programs) {
    const sel = document.getElementById('donate-program-select');
    if (!sel) return;
    sel.innerHTML = programs.map(p => `<option>${p}</option>`).join('');
}

/* ══════════════════════
   RENDER ADDITION CARDS (impact descriptions)
══════════════════════ */
function renderAddition(additions) {
    const container = document.getElementById('donate-addition-col');
    if (!container) return;
    container.innerHTML = additions.map(a => {
        // Render newline-separated bullet lines
        const lines = a.description.split('\n').filter(l => l.trim());
        const listHtml = lines.map(l => `<div style="display:flex;gap:10px;align-items:center;font-size:13.5px;margin-bottom:6px;">${l.trim()}</div>`).join('');
        return `<div class="card card-pad" style="background:linear-gradient(135deg,rgba(30,92,58,.08),rgba(192,82,42,.06));margin-bottom:14px;">
            <h4 style="font-family:'Playfair Display',serif;font-size:16px;margin-bottom:14px;">${a.header}</h4>
            <div>${listHtml}</div>
        </div>`;
    }).join('');
}

/* ══════════════════════
   RENDER PROGRESS CARDS
══════════════════════ */
function renderDonateCards(cards) {
    const container = document.getElementById('donate-cards-col');
    if (!container) return;
    container.innerHTML = cards.map(c => {
        const pct  = Number(c.progress) || 0;
        const goal = _fmt(c.annualGoal);
        const raised = _fmt(c.amountRaised);
        const itemsHtml = (c.items || []).map(it =>
            `<div style="flex:1;background:var(--surface2);border-radius:9px;padding:11px;text-align:center;min-width:80px;">
                <div style="font-family:'Playfair Display',serif;font-size:18px;font-weight:700;color:var(--accent);">${it.figure}</div>
                <div style="font-size:11px;color:var(--muted);">${it.details || it.label}</div>
             </div>`).join('');
        return `<div class="card card-pad" style="margin-bottom:14px;">
            <h4 style="font-family:'Playfair Display',serif;font-size:15px;margin-bottom:12px;">${c.header}</h4>
            <div style="margin-bottom:10px;">
                <div style="display:flex;justify-content:space-between;font-size:12px;color:var(--muted);margin-bottom:5px;">
                    <span>Annual Goal: ${goal}</span>
                    <span style="font-weight:700;color:var(--accent);">${pct.toFixed(1)}%</span>
                </div>
                <div style="background:var(--surface2);border-radius:20px;height:10px;overflow:hidden;">
                    <div style="width:${Math.min(pct,100)}%;height:100%;background:linear-gradient(90deg,var(--accent),var(--gold));border-radius:20px;"></div>
                </div>
                <div style="font-size:12px;color:var(--muted);margin-top:5px;">${raised} raised of ${goal} goal</div>
            </div>
            ${itemsHtml ? `<div style="display:flex;gap:10px;flex-wrap:wrap;">${itemsHtml}</div>` : ''}
        </div>`;
    }).join('');
}

/* ══════════════════════
   RENDER BANK DETAILS
══════════════════════ */
function renderDonateDetails(details) {
    const container = document.getElementById('donate-details-col');
    if (!container) return;
    container.innerHTML = details.map(d => `
        <div class="card card-pad" style="background:var(--surface2);margin-bottom:14px;">
            <div style="font-size:13px;color:var(--muted);line-height:1.8;">
                <strong style="color:var(--text);font-family:'Playfair Display',serif;">${d.header}</strong><br/>
                Account Name: ${d.accountname}<br/>
                Bank: ${d.bank}<br/>
                Account No: ${d.accountno}<br/>
                ${d.text ? `<br/><em>${d.text}</em>` : ''}
            </div>
        </div>`).join('');
}

/* ══════════════════════
   FORM SUBMIT
══════════════════════ */
async function submitDonation(e) {
    e.preventDefault();
    const apiUrl = (typeof CONFIG !== 'undefined' && CONFIG.API_URL) ? CONFIG.API_URL : 'http://localhost:5000/api';
    const btn = document.getElementById('donate-submit-btn');
    const customInput = document.getElementById('donate-custom-input');
    const amount = (customInput && customInput.offsetParent !== null && customInput.value)
        ? Number(customInput.value)
        : _selectedAmount;

    if (!amount || amount <= 0) {
        if (typeof toast === 'function') toast('warn', 'Select Amount', 'Please choose or enter a donation amount.', '⚠️');
        return;
    }

    const fullname = document.getElementById('donate-fullname')?.value?.trim();
    const email    = document.getElementById('donate-email')?.value?.trim();
    if (!fullname || !email) {
        if (typeof toast === 'function') toast('warn', 'Missing Details', 'Please enter your name and email.', '⚠️');
        return;
    }

    const payload = {
        amount,
        fullname,
        email,
        program:   document.getElementById('donate-program-select')?.value || 'General Fund',
        frequency: document.getElementById('donate-frequency')?.value || 'One-time'
    };

    if (btn) { btn.disabled = true; btn.textContent = 'Processing…'; }
    try {
        const res = await fetch(`${apiUrl}/donation/transaction`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        if (!res.ok) {
            const err = await res.json().catch(() => ({}));
            throw new Error(err.message || `HTTP ${res.status}`);
        }
        if (typeof toast === 'function') toast('success', 'Donation Processing! 💚', `Thank you! Your donation of ${_fmt(amount)} is being processed securely.`, '💳');
        document.getElementById('donate-form')?.reset();
        renderAmountButtons((window._donateAmounts) || DONATE_DEFAULTS.choose.suggestedAmounts);
    } catch (err) {
        if (typeof toast === 'function') toast('error', 'Payment Failed', err.message || 'Please try again.', '❌');
    } finally {
        if (btn) { btn.disabled = false; _updateDonateBtn(); }
    }
}

/* ══════════════════════
   MAIN RENDER + INIT
══════════════════════ */
function renderDonate(rawData) {
    const d = rawData || {};
    const banner  = (d.banner?.title)                                          ? d.banner  : DONATE_DEFAULTS.banner;
    const amounts = (Array.isArray(d.choose?.suggestedAmounts) && d.choose.suggestedAmounts.length) ? d.choose.suggestedAmounts : DONATE_DEFAULTS.choose.suggestedAmounts;
    const programs= (Array.isArray(d.choose?.programs) && d.choose.programs.length) ? d.choose.programs : DONATE_DEFAULTS.choose.programs;
    const addition= (Array.isArray(d.addition) && d.addition.length)           ? d.addition : DONATE_DEFAULTS.addition;
    const cards   = (Array.isArray(d.card) && d.card.length)                   ? d.card    : DONATE_DEFAULTS.card;
    const details = (Array.isArray(d.details) && d.details.length)             ? d.details : DONATE_DEFAULTS.details;

    window._donateAmounts = amounts;
    renderDonateBanner(banner);

    // Initial amount selection logic:
    // 1. Check sessionStorage (from homepage quick-donate)
    // 2. Default to provided list
    const storedAmt = sessionStorage.getItem('selected_donation_amount');
    if (storedAmt) {
        const num = Number(storedAmt);
        if (!amounts.includes(num)) {
            // If the amount isn't in common buttons, we'll need to handle it separately or just add it
            // For now, let's just use it as the active amount.
        }
        _selectedAmount = num;
        sessionStorage.removeItem('selected_donation_amount'); // Consume it
    }

    renderAmountButtons(amounts);
    
    // If we had a stored amount, re-render/highlight
    if (storedAmt) {
        const btn = Array.from(document.querySelectorAll('.donate-amt-btn')).find(b => b.textContent.includes(Number(storedAmt).toLocaleString()));
        if (btn) _pickAmount(btn, Number(storedAmt));
    }

    renderProgramOptions(programs);
    renderAddition(addition);
    renderDonateCards(cards);
    renderDonateDetails(details);
    _updateDonateBtn();

    const form = document.getElementById('donate-form');
    if (form) form.addEventListener('submit', submitDonation);
    const customInput = document.getElementById('donate-custom-input');
    if (customInput) customInput.addEventListener('input', _updateDonateBtn);
}

async function initDonate() {
    const apiUrl = (typeof CONFIG !== 'undefined' && CONFIG.API_URL) ? CONFIG.API_URL : 'http://localhost:5000/api';
    try {
        const res = await fetch(`${apiUrl}/donation`, { cache: 'no-cache' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const data = await res.json();
        renderDonate(Array.isArray(data) ? data[0] : data);
    } catch (e) {
        console.warn('[Donate] Using defaults.', e.message);
        renderDonate(null);
    }
}
