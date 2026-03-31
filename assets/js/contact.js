/**
 * NGO Frontend — Contact Page Dynamic Integration (v2.1.0)
 * Fetches data from GET /api/contact and submits from to POST /api/consultation
 */

const CONTACT_DEFAULTS = {
    header: 'Get in Touch ✉️',
    title: 'Connect With Us',
    description: 'Have a question? Want to partner? Or just want to say hello? Our team is standing by to connect with you.',
    contactInformation: {
        ourOffice: ['127, Alara Street, Onike-Iwaya', 'Yaba, Lagos, Nigeria'],
        phoneNumbers: ['+234 81 2345 6789', '+234 90 9876 5432'],
        emailAddress: ['hello@awedi.org', 'inquiry@awedi.org']
    }
};

/* ══════════════════════
   RENDER HELPERS
   ══════════════════════ */

function renderContact(data) {
    const d = data || CONTACT_DEFAULTS;
    const h = document.getElementById('contact-header');
    const t = document.getElementById('contact-title');
    const desc = document.getElementById('contact-desc');
    
    if (t) t.textContent = d.header || CONTACT_DEFAULTS.header;
    if (h) h.textContent = d.title  || CONTACT_DEFAULTS.title;
    if (desc) desc.textContent = d.description || CONTACT_DEFAULTS.description;

    const info = d.contactInformation || CONTACT_DEFAULTS.contactInformation;
    
    // Office
    const officeEl = document.getElementById('contact-office');
    if (officeEl && info.ourOffice) {
        officeEl.innerHTML = info.ourOffice.join('<br>');
    }

    // Phone
    const phoneEl = document.getElementById('contact-phone');
    if (phoneEl && info.phoneNumbers) {
        phoneEl.innerHTML = info.phoneNumbers.map(n => `<div>${n}</div>`).join('');
    }

    // Email
    const emailEl = document.getElementById('contact-email');
    if (emailEl && info.emailAddress) {
        emailEl.innerHTML = info.emailAddress.map(e => `<div><a href="mailto:${e}" style="color:inherit;text-decoration:none;">${e}</a></div>`).join('');
    }
}

/* ══════════════════════
   FORM SUBMISSION
   ══════════════════════ */

async function submitContactForm(e) {
    e.preventDefault();
    const btn = document.getElementById('contact-submit-btn');
    const apiUrl = (typeof CONFIG !== 'undefined' && CONFIG.API_URL) ? CONFIG.API_URL : 'http://localhost:5000/api';

    const payload = {
        firstname:   document.getElementById('contact-fname')?.value?.trim(),
        lastname:    document.getElementById('contact-lname')?.value?.trim(),
        email:       document.getElementById('contact-email-input')?.value?.trim(),
        phonenumber: document.getElementById('contact-phone-input')?.value?.trim(),
        subject:     document.getElementById('contact-subject')?.value?.trim(),
        message:     document.getElementById('contact-message')?.value?.trim()
    };

    if (!payload.firstname || !payload.email || !payload.message) {
        if (typeof toast === 'function') toast('warn', 'Missing Fields', 'Please fill in required fields.', '⚠️');
        return;
    }

    if (btn) { btn.disabled = true; btn.textContent = 'Sending...'; }

    try {
        const res = await fetch(`${apiUrl}/consultation`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });

        if (!res.ok) throw new Error('Failed to send inquiry.');

        if (typeof toast === 'function') toast('success', 'Message Sent!', 'Thank you! We will get back to you within 24 hours.', '📧');
        document.getElementById('contact-form')?.reset();
    } catch (err) {
        if (typeof toast === 'function') toast('error', 'Error', 'Could not send message. Please try again.', '❌');
    } finally {
        if (btn) { btn.disabled = false; btn.textContent = 'Send Message'; }
    }
}

/* ══════════════════════
   INIT
   ══════════════════════ */

async function initContact() {
    const apiUrl = (typeof CONFIG !== 'undefined' && CONFIG.API_URL) ? CONFIG.API_URL : 'http://localhost:5000/api';
    console.log('[Contact] Initializing integration (v2.1.0)...');

    try {
        const res = await fetch(`${apiUrl}/contact`, { cache: 'no-cache' });
        if (res.ok) {
            const data = await res.json();
            renderContact(Array.isArray(data) ? data[0] : data);
        } else {
            renderContact(null);
        }
    } catch (e) {
        renderContact(null);
    }

    // Bind form
    const form = document.getElementById('contact-form');
    if (form) form.addEventListener('submit', submitContactForm);
}

window.initContact = initContact;
