import { db, doc, getDoc } from './firebase-config.js';

async function loadGlobalNotification() {
    try {
        const noticeDocRef = doc(db, 'settings', 'notification');
        const snap = await getDoc(noticeDocRef);
        
        if (snap.exists()) {
            const data = snap.data();
            if (data.active && data.text) {
                injectBanner(data);
            }
        }
    } catch (err) {
        console.error("Error loading notification:", err);
    }
}

function injectBanner(data) {
    const text = data.text;
    const pdfUrl = data.pdfUrl;
    // 1. Inject Styles
    if (!document.getElementById('notice-banner-styles')) {
        const style = document.createElement('style');
        style.id = 'notice-banner-styles';
        style.textContent = `
            .global-notice-banner {
                background: linear-gradient(135deg, #1e1b4b 0%, #311b92 50%, #1e1b4b 100%);
                color: #fff;
                text-align: center;
                padding: 12px 1.5rem;
                font-size: 0.95rem;
                font-weight: 500;
                position: relative;
                z-index: 10000;
                box-shadow: 0 4px 15px rgba(0,0,0,0.4);
                border-bottom: 2px solid #38bdf8;
                cursor: pointer;
                transition: all 0.3s ease;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 0.8rem;
            }
            .global-notice-banner:hover {
                filter: brightness(1.1);
            }
            .global-notice-banner .notice-link {
                color: #38bdf8;
                text-decoration: none;
                font-weight: 600;
                padding: 4px 8px;
                background: rgba(56, 189, 248, 0.1);
                border-radius: 4px;
                border: 1px solid rgba(56, 189, 248, 0.3);
                font-size: 0.85rem;
                transition: all 0.2s;
            }
            .global-notice-banner .notice-link:hover {
                background: #38bdf8;
                color: #0f172a;
            }
            .global-notice-banner .close-notice {
                position: absolute;
                right: 1.5rem;
                top: 50%;
                transform: translateY(-50%);
                background: none;
                border: none;
                color: #94a3b8;
                font-size: 1.2rem;
                cursor: pointer;
                transition: color 0.2s;
                padding: 4px;
            }
            .global-notice-banner .close-notice:hover {
                color: #fff;
            }
            
            /* Footer notice styling */
            .global-notice-footer {
                background: rgba(15, 23, 42, 0.9);
                backdrop-filter: blur(10px);
                border-top: 1px solid rgba(255, 255, 255, 0.05);
                color: #94a3b8;
                text-align: center;
                padding: 10px;
                font-size: 0.85rem;
                width: 100%;
                z-index: 9999;
                display: flex;
                align-items: center;
                justify-content: center;
                gap: 0.5rem;
                margin-top: 2rem;
            }
            .global-notice-footer .notice-link-small {
                color: #38bdf8;
                text-decoration: none;
                font-weight: 500;
            }
            .global-notice-footer .notice-link-small:hover {
                text-decoration: underline;
            }
            .notice-reg-btn {
                background: #ef4444;
                color: #fff !important;
                text-decoration: none;
                font-weight: 700;
                padding: 6px 15px;
                border-radius: 6px;
                border: 2px solid #dc2626;
                font-size: 0.9rem;
                transition: all 0.2s;
                display: inline-flex;
                align-items: center;
                gap: 5px;
                box-shadow: 0 4px 10px rgba(239, 68, 68, 0.3);
            }
            .notice-reg-btn:hover {
                background: #dc2626;
                transform: translateY(-1px);
                box-shadow: 0 6px 15px rgba(239, 68, 68, 0.4);
            }
        `;
        document.head.appendChild(style);
    }

    // 2. Create Header Banner
    const headerBanner = document.createElement('div');
    headerBanner.className = 'global-notice-banner';
    headerBanner.id = 'globalHeaderNotice';
    headerBanner.innerHTML = `
        <span style="font-size: 1.1rem;">📢</span>
        <span>${text}</span>
        <a href="notice.html" class="notice-link">View Details</a>
        <a href="vacancies.html" class="notice-reg-btn">Register Now</a>
        ${pdfUrl ? `<a href="${pdfUrl}" target="_blank" class="notice-link" style="background: rgba(244, 63, 94, 0.2); color: #f43f5e; border-color: rgba(244, 63, 94, 0.4);">📄 View PDF</a>` : ''}
        <button class="close-notice" aria-label="Close Notice">&times;</button>
    `;

    // 3. Create Footer Notice
    const footerNotice = document.createElement('div');
    footerNotice.className = 'global-notice-footer';
    footerNotice.id = 'globalFooterNotice';
    footerNotice.innerHTML = `
        <span>📌 Notice: ${text}</span>
        <a href="notice.html" class="notice-link-small">Read Full Announcement</a>
        <a href="vacancies.html" class="notice-reg-btn" style="padding: 4px 10px; font-size: 0.75rem; margin-left: 10px;">Register Now</a>
        ${pdfUrl ? `<a href="${pdfUrl}" target="_blank" class="notice-link-small" style="color: #f43f5e; font-weight: 600;">| 📄 Open PDF</a>` : ''}
    `;

    // 4. Inject into DOM
    document.body.prepend(headerBanner); // Header
    document.body.appendChild(footerNotice); // Footer

    // 5. Handle Close
    headerBanner.querySelector('.close-notice').addEventListener('click', (e) => {
        e.stopPropagation();
        headerBanner.style.display = 'none';
        sessionStorage.setItem('notice_closed', 'true');
    });

    // 6. Handle Click on banner
    headerBanner.addEventListener('click', (e) => {
        if (!e.target.classList.contains('close-notice') && !e.target.closest('a')) {
            window.location.href = 'notice.html';
        }
    });

    // Don't show header if closed in session
    if (sessionStorage.getItem('notice_closed') === 'true') {
        headerBanner.style.display = 'none';
    }
}


const AD_TEXT = `
    <b>EARTH LIGHT</b> <span class="separator">|</span> 
    <b>Ref No:</b> 2026/2004/003 <span class="separator">|</span> 
    <b>Date:</b> 17-03-2026 <span class="separator">|</span> 
    <span class="highlight">ADVERTISEMENT</span> <span class="separator">|</span> 
    Issued by the State Employment and Self-Employment Guidance Centre, Uttar Pradesh. To provide employment opportunities to the youth in every district, online applications are invited starting from 17/03/2026 to 18/04/2026. <span class="separator">|</span> 
    <b>POST DETAILS:</b> 1. Solar Technician (ITI Electrical Stream) ₹250 <span class="separator">|</span> 2. Solar Engineer (Diploma) ₹350 <span class="separator">|</span> 3. Supervisor (12th) ₹250 <span class="separator">|</span> 4. Dist. Coordinator (Degree) ₹350 <span class="separator">|</span> 
    <b>SELECTION:</b> Merit Based, Skill Test, Doc Verification, Medical Fitness, Final Selection <span class="separator">|</span> 
    <a href="vacancies.html" style="color: #ff4d4d; font-weight: 800; text-decoration: underline;">REGISTER NOW</a> <span class="separator">|</span>
    <b>REGISTRATION:</b> Apply via online portal starting March 17, 2026. Ensure documents are ready.
`;

function injectAdMarquee() {
    if (document.getElementById('ad-marquee-header')) return;

    const headerMarquee = document.createElement('div');
    headerMarquee.className = 'adv-marquee-container';
    headerMarquee.id = 'ad-marquee-header';
    headerMarquee.innerHTML = `<div class="adv-marquee-content">${AD_TEXT} ${AD_TEXT}</div>`;
    
    const footerMarquee = document.createElement('div');
    footerMarquee.className = 'adv-marquee-container footer-adv-marquee';
    footerMarquee.id = 'ad-marquee-footer';
    footerMarquee.innerHTML = `<div class="adv-marquee-content">${AD_TEXT} ${AD_TEXT}</div>`;

    document.body.prepend(headerMarquee);
    
    const footer = document.querySelector('footer');
    if (footer) {
        footer.appendChild(footerMarquee);
    } else {
        document.body.appendChild(footerMarquee);
    }
}

// Run (Moved to bottom to avoid ReferenceError with AD_TEXT)
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        loadGlobalNotification();
        injectAdMarquee();
    });
} else {
    loadGlobalNotification();
    injectAdMarquee();
}

