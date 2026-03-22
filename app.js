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
    if (!app) return;

    const statusColor = { Pending: '#f59e0b', Shortlisted: '#38bdf8', Selected: '#10b981', Rejected: '#ef4444' };
    const payColor = app.paymentStatus === 'Paid' ? '#10b981' : '#ef4444';
    const sColor = statusColor[app.status] || '#f59e0b';

    const content = `
        <!-- Candidate Banner -->
        <div style="background: linear-gradient(135deg, rgba(56,189,248,0.08) 0%, rgba(16,185,129,0.08) 100%); border: 1px solid rgba(56,189,248,0.15); border-radius: 14px; padding: 1.4rem 1.6rem; display: flex; align-items: center; gap: 1.2rem;">
            <div style="width: 60px; height: 60px; background: linear-gradient(135deg, #38bdf8, #0ea5e9); border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 1.8rem; font-weight: 800; color: #fff; flex-shrink: 0; text-transform: uppercase;">
                ${(app.name || 'A').charAt(0)}
            </div>
            <div style="flex: 1;">
                <div style="font-size: 1.25rem; font-weight: 700; color: #f1f5f9;">${app.name || 'N/A'}</div>
                <div style="font-size: 0.88rem; color: #94a3b8; margin-top: 0.2rem;">${app.email || ''}</div>
                <div style="display: flex; gap: 0.6rem; margin-top: 0.6rem; flex-wrap: wrap;">
                    <span style="background: rgba(56,189,248,0.12); color: #38bdf8; padding: 0.2rem 0.7rem; border-radius: 20px; font-size: 0.78rem; font-weight: 600; border: 1px solid rgba(56,189,248,0.2);">📋 ${app.position || 'N/A'}</span>
                    <span style="background: rgba(${payColor === '#10b981' ? '16,185,129' : '239,68,68'},0.1); color: ${payColor}; padding: 0.2rem 0.7rem; border-radius: 20px; font-size: 0.78rem; font-weight: 600; border: 1px solid ${payColor}33;">💳 ${app.paymentStatus || 'Pending'}</span>
                    <span style="background: rgba(245,158,11,0.1); color: ${sColor}; padding: 0.2rem 0.7rem; border-radius: 20px; font-size: 0.78rem; font-weight: 600; border: 1px solid ${sColor}33;">🔖 ${app.status || 'Pending'}</span>
                </div>
            </div>
            <div style="text-align: right; flex-shrink: 0;">
                <div style="font-size: 0.75rem; color: #64748b;">Application ID</div>
                <div style="font-family: monospace; font-size: 0.8rem; color: #38bdf8; word-break: break-all; max-width: 160px;">${app.id}</div>
            </div>
        </div>

        <!-- Section: Personal Information -->
        <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.9rem;">
                <div style="width: 28px; height: 28px; background: rgba(56,189,248,0.1); border-radius: 8px; display: flex; align-items: center; justify-content: center;"><i data-lucide="user" style="width:15px;height:15px;color:#38bdf8;"></i></div>
                <span style="font-size: 0.9rem; font-weight: 700; color: #38bdf8; text-transform: uppercase; letter-spacing: 0.05em;">Personal Information</span>
            </div>
            <div style="display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1rem;">
                <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 10px; padding: 0.9rem 1rem;">
                    <div style="font-size: 0.73rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.3rem;">Full Name</div>
                    <div style="font-weight: 600; color: #f1f5f9;">${app.name || 'N/A'}</div>
                </div>
                <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 10px; padding: 0.9rem 1rem;">
                    <div style="font-size: 0.73rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.3rem;">Date of Birth</div>
                    <div style="font-weight: 600; color: #f1f5f9;">${app.dob || 'N/A'}</div>
                </div>
                <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 10px; padding: 0.9rem 1rem;">
                    <div style="font-size: 0.73rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.3rem;">Aadhar Number</div>
                    <div style="font-weight: 600; color: #f1f5f9; font-family: monospace;">${app.aadhar ? app.aadhar.replace(/(\d{4})(\d{4})(\d{4})/, '$1 $2 $3') : 'N/A'}</div>
                </div>
                <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 10px; padding: 0.9rem 1rem;">
                    <div style="font-size: 0.73rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.3rem;">Mobile</div>
                    <div style="font-weight: 600; color: #f1f5f9;">📞 ${app.mobile || 'N/A'}</div>
                </div>
                <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 10px; padding: 0.9rem 1rem;">
                    <div style="font-size: 0.73rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.3rem;">Education</div>
                    <div style="font-weight: 600; color: #f1f5f9;">🎓 ${app.education || 'N/A'}</div>
                </div>
                <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.07); border-radius: 10px; padding: 0.9rem 1rem;">
                    <div style="font-size: 0.73rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.3rem;">Applied Position</div>
                    <div style="font-weight: 600; color: #38bdf8;">${app.position || 'N/A'}</div>
                </div>
            </div>
        </div>

        <!-- Section: Contact & Address -->
        <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.9rem;">
                <div style="width: 28px; height: 28px; background: rgba(16,185,129,0.1); border-radius: 8px; display: flex; align-items: center; justify-content: center;"><i data-lucide="map-pin" style="width:15px;height:15px;color:#10b981;"></i></div>
                <span style="font-size: 0.9rem; font-weight: 700; color: #10b981; text-transform: uppercase; letter-spacing: 0.05em;">Contact & Address</span>
            </div>
            <div style="background: rgba(16,185,129,0.04); border: 1px solid rgba(16,185,129,0.12); border-radius: 10px; padding: 1rem 1.2rem; display: grid; grid-template-columns: 1fr 1fr; gap: 1rem;">
                <div>
                    <div style="font-size: 0.73rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.3rem;">Email Address</div>
                    <div style="font-weight: 500; color: #f1f5f9; word-break: break-all;">${app.email || 'N/A'}</div>
                </div>
                <div>
                    <div style="font-size: 0.73rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.3rem;">District / State</div>
                    <div style="font-weight: 500; color: #f1f5f9;">${app.district || 'N/A'}, ${app.state || 'N/A'}</div>
                </div>
                <div style="grid-column: 1 / -1;">
                    <div style="font-size: 0.73rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.3rem;">Full Address</div>
                    <div style="font-weight: 500; color: #f1f5f9; line-height: 1.5;">${app.address || 'N/A'}</div>
                </div>
            </div>
        </div>

        <!-- Section: Documents -->
        <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.9rem;">
                <div style="width: 28px; height: 28px; background: rgba(245,158,11,0.1); border-radius: 8px; display: flex; align-items: center; justify-content: center;"><i data-lucide="paperclip" style="width:15px;height:15px;color:#f59e0b;"></i></div>
                <span style="font-size: 0.9rem; font-weight: 700; color: #f59e0b; text-transform: uppercase; letter-spacing: 0.05em;">Uploaded Documents</span>
            </div>
            <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 0.8rem;">
                ${[
                    { label: 'Passport Photo', url: app.photoUrl, icon: 'image' },
                    { label: 'Aadhar Card', url: app.aadharUrl, icon: 'credit-card' },
                    { label: 'Qualification', url: app.docUrl, icon: 'graduation-cap' },
                    { label: 'Resume / CV', url: app.resumeUrl, icon: 'file-text' }
                ].map(doc => `
                    <div style="background: rgba(255,255,255,0.03); border: 1px solid rgba(255,255,255,0.08); border-radius: 10px; padding: 1rem; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 0.6rem;">
                        <div style="font-size: 0.75rem; color: #94a3b8; font-weight: 600; text-transform: uppercase; letter-spacing: 0.05em;">${doc.label}</div>
                        ${doc.url ? (
                            doc.url.startsWith('data:image') ? `
                                <img src="${doc.url}" style="width: 70px; height: 70px; object-fit: cover; border-radius: 8px; cursor: pointer; border: 2px solid rgba(56,189,248,0.3);" onclick="window.openDoc('${doc.url}', '${doc.label}')" alt="${doc.label}">
                                <span style="font-size: 0.7rem; color: #38bdf8; cursor: pointer;" onclick="window.openDoc('${doc.url}', '${doc.label}')">View Full</span>
                            ` : `
                                <div style="width: 50px; height: 50px; background: rgba(16,185,129,0.1); border-radius: 10px; display: flex; align-items: center; justify-content: center;"><i data-lucide="${doc.icon}" style="width:22px;height:22px;color:#10b981;"></i></div>
                                <button onclick="window.downloadBase64('${doc.url}', '${doc.label.replace(/\s+/g,'_')}.pdf')" style="background: rgba(16,185,129,0.12); color: #10b981; border: 1px solid rgba(16,185,129,0.25); padding: 0.3rem 0.7rem; border-radius: 6px; font-size: 0.75rem; cursor: pointer; font-weight: 600;">Download</button>
                            `
                        ) : `
                            <div style="width: 50px; height: 50px; background: rgba(255,255,255,0.03); border-radius: 10px; display: flex; align-items: center; justify-content: center;"><i data-lucide="${doc.icon}" style="width:22px;height:22px;color:#334155;"></i></div>
                            <span style="font-size: 0.72rem; color: #475569;">Not Uploaded</span>
                        `}
                    </div>
                `).join('')}
            </div>
        </div>

        <!-- Section: Payment & Status -->
        <div>
            <div style="display: flex; align-items: center; gap: 0.5rem; margin-bottom: 0.9rem;">
                <div style="width: 28px; height: 28px; background: rgba(139,92,246,0.1); border-radius: 8px; display: flex; align-items: center; justify-content: center;"><i data-lucide="credit-card" style="width:15px;height:15px;color:#8b5cf6;"></i></div>
                <span style="font-size: 0.9rem; font-weight: 700; color: #8b5cf6; text-transform: uppercase; letter-spacing: 0.05em;">Payment & Status</span>
            </div>
            <div style="background: rgba(139,92,246,0.04); border: 1px solid rgba(139,92,246,0.12); border-radius: 10px; padding: 1rem 1.2rem; display: grid; grid-template-columns: 1fr 1fr 1fr; gap: 1.2rem; align-items: start;">
                <div>
                    <div style="font-size: 0.73rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.3rem;">Amount Paid</div>
                    <div style="font-size: 1.5rem; font-weight: 800; color: #10b981;">₹${app.paymentAmount || 'N/A'}</div>
                </div>
                <div>
                    <div style="font-size: 0.73rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.3rem;">Payment Status</div>
                    <span style="background: rgba(${payColor === '#10b981' ? '16,185,129' : '239,68,68'},0.12); color: ${payColor}; padding: 0.3rem 0.8rem; border-radius: 6px; font-size: 0.85rem; font-weight: 700; border: 1px solid ${payColor}33;">${app.paymentStatus || 'Pending'}</span>
                </div>
                <div>
                    <div style="font-size: 0.73rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.4rem;">Application Status</div>
                    <select onchange="updateAppStatus('${app.id}', this.value); document.getElementById('applicationModal').style.display='none';" style="width:100%; padding: 0.45rem 0.6rem; border-radius: 8px; border: 1px solid rgba(255,255,255,0.12); background: #1e293b; color: #fff; font-size: 0.85rem; font-weight: 600; cursor: pointer;">
                        <option value="Pending" ${app.status === 'Pending' || !app.status ? 'selected' : ''}>⏳ Pending</option>
                        <option value="Shortlisted" ${app.status === 'Shortlisted' ? 'selected' : ''}>🔵 Shortlisted</option>
                        <option value="Selected" ${app.status === 'Selected' ? 'selected' : ''}>✅ Selected</option>
                        <option value="Rejected" ${app.status === 'Rejected' ? 'selected' : ''}>❌ Rejected</option>
                    </select>
                </div>
                ${app.paymentId ? `
                <div style="grid-column: 1 / -1; border-top: 1px solid rgba(255,255,255,0.06); padding-top: 0.8rem;">
                    <div style="font-size: 0.73rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.06em; margin-bottom: 0.3rem;">Transaction / Order ID</div>
                    <div style="font-family: monospace; color: #10b981; font-size: 0.95rem; font-weight: 600; word-break: break-all;">${app.paymentId}</div>
                </div>` : ''}
            </div>
        </div>

        <!-- Section: Timestamps -->
        <div style="background: rgba(255,255,255,0.02); border: 1px solid rgba(255,255,255,0.06); border-radius: 10px; padding: 0.9rem 1.2rem; display: flex; justify-content: space-between; align-items: center; font-size: 0.82rem; color: #475569;">
            <span>🕐 Submitted: <strong style="color: #94a3b8;">${app.submittedAt ? new Date(app.submittedAt).toLocaleString('en-IN', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'N/A'}</strong></span>
            <span>🆔 UID: <strong style="color: #94a3b8; font-family: monospace;">${app.userUid || 'guest'}</strong></span>
        </div>
    `;

    const modalContent = document.getElementById('appDetailsContent');
    if (modalContent) {
        modalContent.innerHTML = content;
        document.getElementById('applicationModal').style.display = 'block';
        if (window.lucide) lucide.createIcons();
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
