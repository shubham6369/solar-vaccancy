import { db, collection, addDoc, getDocs, deleteDoc, doc, updateDoc, query, orderBy, onSnapshot, auth, onAuthStateChanged, setDoc } from './firebase-config.js';

// Vacancy Management Logic (Firebase Integrated)
const DEFAULT_VACANCIES = [
    { title: 'Solar Technician', qualification: '10th + ITI or NCVT/SCVT', posts: '572', salary: '₹19,600 / month', icon: 'wrench' },
    { title: 'Solar Supervisor', qualification: 'Intermediate', posts: '276', salary: '₹19,000 / month', icon: 'users' },
    { title: 'Solar Engineer', qualification: 'Diploma', posts: '143', salary: '₹27,000 / month', icon: 'hard-hat' },
    { title: 'District Coordinator', qualification: 'Bachelor\'s Degree', posts: 'District-wise per Client', salary: '₹26,500 / month', icon: 'map-pin' }
];

class VacancyManager {
    constructor() {
        this.vacancies = [];
        this.initialized = false;
    }

    async init() {
        if (this.initialized) return;
        await this.syncFromFirestore();
        this.initialized = true;
    }

    async syncFromFirestore() {
        try {
            const q = query(collection(db, "vacancies"), orderBy("title"));
            const querySnapshot = await getDocs(q);
            this.vacancies = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            
            // Seed if empty
            if (this.vacancies.length === 0) {
                console.log("Seeding initial vacancies...");
                for (const v of DEFAULT_VACANCIES) {
                    await this.addVacancy(v);
                }
                await this.syncFromFirestore();
            }
        } catch (e) {
            console.error("Error syncing vacancies:", e);
        }
    }

    getVacancies() {
        return this.vacancies;
    }

    async addVacancy(vacancy) {
        try {
            const docRef = await addDoc(collection(db, "vacancies"), vacancy);
            this.vacancies.push({ id: docRef.id, ...vacancy });
            return docRef.id;
        } catch (e) {
            console.error("Error adding vacancy:", e);
        }
    }

    async updateVacancy(id, updatedVacancy) {
        try {
            const vRef = doc(db, "vacancies", id);
            await updateDoc(vRef, updatedVacancy);
            const index = this.vacancies.findIndex(v => v.id === id);
            if (index !== -1) {
                this.vacancies[index] = { ...this.vacancies[index], ...updatedVacancy };
            }
        } catch (e) {
            console.error("Error updating vacancy:", e);
        }
    }

    async deleteVacancy(id) {
        try {
            await deleteDoc(doc(db, "vacancies", id));
            this.vacancies = this.vacancies.filter(v => v.id !== id);
        } catch (e) {
            console.error("Error deleting vacancy:", e);
        }
    }
}

const manager = new VacancyManager();
window.manager = manager; // Export for compatibility

// UI Rendering Logic (for index.html)
async function renderLandingVacancies() {
    const grid = document.getElementById('vacancyGrid');
    if (!grid) return;

    await manager.init();

    grid.innerHTML = manager.getVacancies().map(v => `
        <div class="vacancy-card swiper-slide" data-aos="fade-up">
            <div class="card-header">
                <i data-lucide="${v.icon || 'sun'}"></i>
                <h3>${v.title}</h3>
            </div>
            <button class="btn-apply" onclick="openModal('${v.title}')">Apply Now</button>
        </div>
    `).join('');

    if (window.lucide) lucide.createIcons();

    // Initialize Swiper after rendering
    if (typeof Swiper !== 'undefined') {
        new Swiper('.mySwiperVacancies', {
            slidesPerView: 1,
            spaceBetween: 20,
            loop: true,
            autoplay: {
                delay: 2500,
                disableOnInteraction: false,
            },
            pagination: {
                el: '.swiper-pagination',
                clickable: true,
            },
            breakpoints: {
                640: { slidesPerView: 2 },
                1024: { slidesPerView: 3 },
                1200: { slidesPerView: 3 }
            }
        });
    }
}

window.renderLandingVacancies = renderLandingVacancies;

// Modal Logic
function openModal(position) {
    window.location.href = `apply.html?position=${encodeURIComponent(position)}`;
}
window.openModal = openModal;

function closeModal() {
    const modal = document.getElementById('applyModal');
    if (modal) modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}
window.closeModal = closeModal;

// Subsidy Calculator Logic
window.showCalcModal = () => {
    document.getElementById('calcModal').style.display = 'block';
};

window.closeCalcModal = () => {
    document.getElementById('calcModal').style.display = 'none';
    document.getElementById('calcResults').style.display = 'none';
    document.getElementById('solarCapacity').value = '';
};

window.calculateSubsidy = () => {
    const capacity = parseFloat(document.getElementById('solarCapacity').value);
    if (!capacity || capacity < 1) {
        alert("Please enter a valid capacity (minimum 1 kW)");
        return;
    }

    const costPerKw = 50000;
    const totalCost = capacity * costPerKw;
    
    let subsidy = 0;
    if (capacity >= 3) {
        subsidy = 78000;
    } else if (capacity >= 2) {
        subsidy = 60000;
    } else if (capacity >= 1) {
        subsidy = 30000 * Math.floor(capacity);
    }

    const netCost = totalCost - subsidy;

    document.getElementById('totalCost').innerText = `₹${totalCost.toLocaleString()}`;
    document.getElementById('subsidyAmt').innerText = `₹${subsidy.toLocaleString()}`;
    document.getElementById('netCost').innerText = `₹${netCost.toLocaleString()}`;
    document.getElementById('calcResults').style.display = 'block';
};

// Global click to close modals
window.onclick = (event) => {
    const calcModal = document.getElementById('calcModal');
    const applyModal = document.getElementById('applyModal');
    if (event.target == calcModal) window.closeCalcModal();
    if (event.target == applyModal) window.closeModal();
};

// Admin Logic
async function renderAdminTable() {
    const tbody = document.getElementById('adminVacancyBody');
    if (!tbody) return;

    await manager.init();

    tbody.innerHTML = manager.getVacancies().map(v => `
        <tr>
            <td>${v.title}</td>
            <td>${v.posts}</td>
            <td>${v.salary}</td>
            <td class="actions">
                <button onclick="editVacancy('${v.id}')" class="btn-edit"><i data-lucide="edit-2"></i></button>
                <button onclick="deleteVacancy('${v.id}')" class="btn-delete"><i data-lucide="trash-2"></i></button>
            </td>
        </tr>
    `).join('');

    if (window.lucide) lucide.createIcons();
}
window.renderAdminTable = renderAdminTable;

// Admin Applications Rendering
async function renderAdminApplications() {
    const tbody = document.getElementById('adminApplicationBody');
    if (!tbody) return;

    try {
        const q = query(collection(db, "applications"), orderBy("submittedAt", "desc"));
        
        onSnapshot(q, (snapshot) => {
            const allApplications = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
            
            // Only show paid applications in the admin panel
            const applications = allApplications.filter(app => app.paymentStatus === 'Paid');
            
            // Calculate Stats (only for Paid applications)
            const stats = { Total: 0, Selected: 0, Pending: 0, Rejected: 0 };
            applications.forEach(app => {
                stats.Total++;
                const status = app.status || 'Pending';
                if (stats[status] !== undefined) stats[status]++;
            });

            // Update Stats DOM
            if (document.getElementById('statTotal')) document.getElementById('statTotal').innerText = stats.Total;
            if (document.getElementById('statSelected')) document.getElementById('statSelected').innerText = stats.Selected;
            if (document.getElementById('statPending')) document.getElementById('statPending').innerText = stats.Pending;
            if (document.getElementById('statRejected')) document.getElementById('statRejected').innerText = stats.Rejected;

            if (applications.length === 0) {
                tbody.innerHTML = '<tr><td colspan="7" style="text-align:center;">No paid applications received yet.</td></tr>';
                return;
            }

            tbody.innerHTML = applications.map(app => `
                <tr>
                    <td>
                        <div style="font-weight:700;">${app.name}</div>
                        <div style="font-size:0.8rem; color:var(--text-muted);">DOB: ${app.dob}</div>
                    </td>
                    <td>${app.position}</td>
                    <td>${app.mobile}</td>
                    <td>${app.education}</td>
                    <td><span style="color: ${app.paymentStatus === 'Paid' ? '#10b981' : '#ef4444'}; font-weight: 700; font-size: 0.9rem;">${app.paymentStatus || 'Pending'}</span></td>
                    <td>
                        <select onchange="updateAppStatus('${app.id}', this.value)" style="padding: 0.3rem 0.5rem; border-radius: 6px; border: 1px solid rgba(255,255,255,0.1); background: #1e293b; color: #fff; font-size: 0.85rem;">
                            <option value="Pending" ${app.status === 'Pending' || !app.status ? 'selected' : ''}>Pending</option>
                            <option value="Shortlisted" ${app.status === 'Shortlisted' ? 'selected' : ''}>Shortlisted</option>
                            <option value="Selected" ${app.status === 'Selected' ? 'selected' : ''}>Selected</option>
                            <option value="Rejected" ${app.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
                        </select>
                    </td>
                    <td>
                        <div style="display:flex; gap:0.6rem; justify-content: flex-start; align-items: center;">
                            ${renderTableDocLink(app.photoUrl, 'Photo', 'image')}
                            ${renderTableDocLink(app.aadharUrl, 'Aadhar Card', 'credit-card')}
                            ${renderTableDocLink(app.docUrl, 'Qualification', 'graduation-cap')}
                            ${renderTableDocLink(app.resumeUrl, 'Resume', 'file-text')}
                        </div>
                    </td>
                    <td class="actions">
                        <button onclick="viewApplication('${app.id}')" class="btn-edit" title="View Details"><i data-lucide="eye"></i></button>
                        <button onclick="deleteApplication('${app.id}')" class="btn-delete" title="Delete"><i data-lucide="trash-2"></i></button>
                    </td>
                </tr>
            `).join('');

            // Store globally for viewApplication to work
            window._latestApplications = applications;

            if (window.lucide) lucide.createIcons();
        });
    } catch (e) {
        console.error("Error supporting live applications listener:", e);
    }
}
window.renderAdminApplications = renderAdminApplications;

async function updateAppStatus(id, newStatus) {
    try {
        const appRef = doc(db, "applications", id);
        await updateDoc(appRef, { status: newStatus });
        renderAdminApplications(); // Refresh table and stats
    } catch (e) {
        console.error("Error updating application status:", e);
        alert("Failed to update status.");
    }
}
window.updateAppStatus = updateAppStatus;

async function deleteApplication(id) {
    if (confirm('Are you sure you want to delete this application?')) {
        try {
            await deleteDoc(doc(db, "applications", id));
            renderAdminApplications();
        } catch (e) {
            console.error("Error deleting application:", e);
        }
    }
}
window.deleteApplication = deleteApplication;

function renderDocLink(url, label) {
    if (!url) return '<span style="color: #64748b;">N/A</span>';
    if (url.startsWith('data:image')) {
        return `<div style="margin-top: 0.4rem;"><img src="${url}" style="max-height: 80px; max-width: 100px; border-radius: 6px; cursor: pointer; border: 1px solid rgba(255,255,255,0.1);" onclick="window.openDoc('${url}', '${label}')" alt="${label}"></div>`;
    }
    if (url.startsWith('data:')) {  // Handles PDFs or general Base64
        return `<button onclick="window.downloadBase64('${url}', '${label.replace(/\s+/g, '_')}.pdf')" style="background: rgba(56, 189, 248, 0.1); color: #38bdf8; border: 1px solid rgba(56, 189, 248, 0.2); padding: 0.35rem 0.6rem; border-radius: 6px; font-size: 0.8rem; cursor: pointer; margin-top: 0.4rem; display: flex; align-items: center; gap: 4px;"><i data-lucide="download" style="width: 14px; height: 14px;"></i> Download</button>`;
    }
    return `<a href="${url}" target="_blank" style="color: #38bdf8; text-decoration: underline; font-size: 0.9rem;">View ${label}</a>`;
}

function renderTableDocLink(url, label, icon) {
    if (!url) return '';
    if (url.startsWith('data:image')) {
        return `<i data-lucide="${icon}" style="cursor: pointer; color: #38bdf8; width: 18px; height: 18px;" onclick="window.openDoc('${url}', '${label}')" title="View ${label}"></i>`;
    }
    if (url.startsWith('data:')) {
        return `<i data-lucide="${icon}" style="cursor: pointer; color: #10b981; width: 18px; height: 18px;" onclick="window.downloadBase64('${url}', '${label.replace(/\s+/g, '_')}.pdf')" title="Download ${label}"></i>`;
    }
    return `<a href="${url}" target="_blank" title="View ${label}"><i data-lucide="${icon}" style="color: #f59e0b; width: 18px; height: 18px;"></i></a>`;
}

window.downloadBase64 = (base64, filename) => {
    try {
        const a = document.createElement('a');
        a.href = base64;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
    } catch (e) {
        alert("Failed to download file. It might be corrupt or blocked.");
    }
};

window.openDoc = (url, label) => {
    const win = window.open();
    if(win) {
        win.document.write(`<title>${label}</title><body style="margin:0; background:#0f172a; display:flex; align-items:center; justify-content:center; height:100vh;"><img src="${url}" style="max-height:100%; max-width:100%; object-fit:contain;"></body>`);
    } else {
        alert("Pop-up blocked! Please allow pop-ups to view photos.");
    }
};

function viewApplication(id) {
    const app = window._latestApplications?.find(a => a.id === id);
    if (app) {
        const content = `
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div><strong style="color: #94a3b8;">Name:</strong> <br>${app.name || 'N/A'}</div>
                <div><strong style="color: #94a3b8;">DOB:</strong> <br>${app.dob || 'N/A'}</div>
                <div><strong style="color: #94a3b8;">Position:</strong> <br>${app.position || 'N/A'}</div>
                <div><strong style="color: #94a3b8;">Mobile:</strong> <br>${app.mobile || 'N/A'}</div>
                <div><strong style="color: #94a3b8;">Email:</strong> <br>${app.email || 'N/A'}</div>
                <div><strong style="color: #94a3b8;">Education:</strong> <br>${app.education || 'N/A'}</div>
                <div><strong style="color: #94a3b8;">Aadhar:</strong> <br>${app.aadhar || 'N/A'}</div>
                <div style="grid-column: 1 / -1;"><strong style="color: #94a3b8;">Address:</strong> <br>${app.address || 'N/A'}, ${app.district || 'N/A'}, ${app.state || 'N/A'}</div>
            </div>
            <hr style="border: 0; border-top: 1px solid rgba(255,255,255,0.1); margin: 0.5rem 0;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div><strong style="color: #94a3b8;">Photo:</strong> <br>${renderDocLink(app.photoUrl, 'Photo')}</div>
                <div><strong style="color: #94a3b8;">Aadhar Card:</strong> <br>${renderDocLink(app.aadharUrl, 'Aadhar Card')}</div>
                <div><strong style="color: #94a3b8;">Qualification:</strong> <br>${renderDocLink(app.docUrl, 'Qualification')}</div>
                <div><strong style="color: #94a3b8;">Resume:</strong> <br>${renderDocLink(app.resumeUrl, 'Resume')}</div>
            </div>
            <hr style="border: 0; border-top: 1px solid rgba(255,255,255,0.1); margin: 0.5rem 0;">
            <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div><strong style="color: #94a3b8;">Submitted:</strong> <br>${app.submittedAt ? new Date(app.submittedAt).toLocaleString() : 'N/A'}</div>
                <div><strong style="color: #94a3b8;">Status:</strong> <br>
                    <select onchange="updateAppStatus('${app.id}', this.value); document.getElementById('applicationModal').style.display='none';" style="padding: 0.3rem 0.5rem; border-radius: 6px; border: 1px solid rgba(255,255,255,0.1); background: #1e293b; color: #fff; font-size: 0.85rem; width: 100%; margin-top: 0.3rem;">
                        <option value="Pending" ${app.status === 'Pending' || !app.status ? 'selected' : ''}>Pending</option>
                        <option value="Shortlisted" ${app.status === 'Shortlisted' ? 'selected' : ''}>Shortlisted</option>
                        <option value="Selected" ${app.status === 'Selected' ? 'selected' : ''}>Selected</option>
                        <option value="Rejected" ${app.status === 'Rejected' ? 'selected' : ''}>Rejected</option>
                    </select>
                </div>
                <div><strong style="color: #94a3b8;">Payment Amount:</strong> <br>₹${app.paymentAmount || 'N/A'}</div>
                <div><strong style="color: #94a3b8;">Payment ID:</strong> <br>${app.paymentId ? `<span style="color:#10b981; font-family: monospace; font-size: 1.05rem;">${app.paymentId}</span>` : `<span style="color:#ef4444;">Unpaid</span>`}</div>
            </div>
        `;
        const modalContent = document.getElementById('appDetailsContent');
        if(modalContent) {
            modalContent.innerHTML = content;
            document.getElementById('applicationModal').style.display = 'block';
        }
    }
}
window.viewApplication = viewApplication;

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderLandingVacancies();
    renderAdminTable();
    renderAdminApplications();

    // Intersection Observer for Animations
    const observerOptions = { threshold: 0.15 };
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('show');
            }
        });
    }, observerOptions);

    document.querySelectorAll('.animate-up, .animate-fade').forEach(el => {
        observer.observe(el);
    });

    // Handle User Auth Navigation with Firebase Listener
    const navUserLink = document.querySelector('.nav-user');
    if (navUserLink) {
        onAuthStateChanged(auth, (user) => {
            if (user) {
                navUserLink.textContent = user.displayName || user.email;
                navUserLink.href = '#';
                // Optional: Sync legacy localStorage for consistency
                localStorage.setItem('isUserLoggedIn', 'true');
                localStorage.setItem('userEmail', user.email);
            } else {
                navUserLink.textContent = 'Login';
                navUserLink.href = 'google-login.html';
                localStorage.removeItem('isUserLoggedIn');
                localStorage.removeItem('userEmail');
            }
        });
    }

});
