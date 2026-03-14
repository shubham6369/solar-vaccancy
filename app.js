// Vacancy Management Logic
const DEFAULT_VACANCIES = [
    {
        id: '1',
        title: 'Solar Technician',
        qualification: '10th + ITI or NCVT/SCVT',
        posts: '572',
        salary: '₹19,600 / month',
        icon: 'wrench'
    },
    {
        id: '2',
        title: 'Solar Supervisor',
        qualification: 'Intermediate',
        posts: '276',
        salary: '₹19,000 / month',
        icon: 'users'
    },
    {
        id: '3',
        title: 'Solar Engineer',
        qualification: 'Diploma',
        posts: '143',
        salary: '₹27,000 / month',
        icon: 'hard-hat'
    },
    {
        id: '4',
        title: 'District Coordinator',
        qualification: 'Bachelor\'s Degree',
        posts: 'District-wise per Client',
        salary: '₹26,500 / month',
        icon: 'map-pin'
    }
];

class VacancyManager {
    constructor() {
        this.vacancies = JSON.parse(localStorage.getItem('solar_vacancies')) || DEFAULT_VACANCIES;
        if (!localStorage.getItem('solar_vacancies')) {
            this.save();
        }
    }

    save() {
        localStorage.setItem('solar_vacancies', JSON.stringify(this.vacancies));
    }

    getVacancies() {
        return this.vacancies;
    }

    addVacancy(vacancy) {
        vacancy.id = Date.now().toString();
        this.vacancies.push(vacancy);
        this.save();
    }

    updateVacancy(id, updatedVacancy) {
        const index = this.vacancies.findIndex(v => v.id === id);
        if (index !== -1) {
            this.vacancies[index] = { ...this.vacancies[index], ...updatedVacancy };
            this.save();
        }
    }

    deleteVacancy(id) {
        this.vacancies = this.vacancies.filter(v => v.id !== id);
        this.save();
    }
}

const manager = new VacancyManager();

// UI Rendering Logic (for index.html)
function renderLandingVacancies() {
    const grid = document.getElementById('vacancyGrid');
    if (!grid) return;

    grid.innerHTML = manager.getVacancies().map(v => `
        <div class="vacancy-card" data-aos="fade-up">
            <div class="card-header">
                <i data-lucide="${v.icon || 'sun'}"></i>
                <h3>${v.title}</h3>
            </div>
            <div class="card-body">
                <p><strong>Qualification:</strong> ${v.qualification}</p>
                <p><strong>Available Posts:</strong> ${v.posts}</p>
                <p class="salary">${v.salary}</p>
            </div>
            <button class="btn-apply" onclick="openModal('${v.title}')">Apply Now</button>
        </div>
    `).join('');

    if (window.lucide) lucide.createIcons();
}

// Modal Logic (Now redirect logic)
function openModal(position) {
    window.location.href = `apply.html?position=${encodeURIComponent(position)}`;
}

function closeModal() {
    const modal = document.getElementById('applyModal');
    if (modal) modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

window.onclick = function(event) {
    const modal = document.getElementById('applyModal');
    if (event.target == modal) closeModal();
}

// Form Submission
const applyForm = document.getElementById('applyForm');
if (applyForm) {
    applyForm.addEventListener('submit', function(e) {
        e.preventDefault();
        const name = document.getElementById('name').value;
        const position = document.getElementById('positionInput').value;
        const submitBtn = e.target.querySelector('button');
        
        submitBtn.textContent = 'Submitting...';
        submitBtn.disabled = true;
        
        setTimeout(() => {
            alert(`Thank you, ${name}! Your application for ${position} has been submitted successfully.`);
            closeModal();
            e.target.reset();
            submitBtn.textContent = 'Submit Application';
            submitBtn.disabled = false;
        }, 1500);
    });
}

// Admin Logic (will be used by admin.html)
function renderAdminTable() {
    const tbody = document.getElementById('adminVacancyBody');
    if (!tbody) return;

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

// Admin Applications Rendering
function renderAdminApplications() {
    const tbody = document.getElementById('adminApplicationBody');
    if (!tbody) return;

    const applications = JSON.parse(localStorage.getItem('solar_applications')) || [];
    
    if (applications.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" style="text-align:center;">No applications received yet.</td></tr>';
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
            <td><span class="status-badge">${app.status}</span></td>
            <td class="actions">
                <button onclick="viewApplication('${app.id}')" class="btn-edit" title="View Details"><i data-lucide="eye"></i></button>
                <button onclick="deleteApplication('${app.id}')" class="btn-delete" title="Delete"><i data-lucide="trash-2"></i></button>
            </td>
        </tr>
    `).join('');

    if (window.lucide) lucide.createIcons();
}

function deleteApplication(id) {
    if (confirm('Are you sure you want to delete this application?')) {
        let applications = JSON.parse(localStorage.getItem('solar_applications')) || [];
        applications = applications.filter(app => app.id !== id);
        localStorage.setItem('solar_applications', JSON.stringify(applications));
        renderAdminApplications();
    }
}

function viewApplication(id) {
    const applications = JSON.parse(localStorage.getItem('solar_applications')) || [];
    const app = applications.find(a => a.id === id);
    if (app) {
        alert(`
            FULL APPLICATION DETAILS:
            --------------------------------
            Name: ${app.name}
            DOB: ${app.dob}
            Position: ${app.position}
            Education: ${app.education}
            Aadhar: ${app.aadhar}
            Mobile: ${app.mobile}
            Email: ${app.email}
            Photo: ${app.photo || 'N/A'}
            Aadhar Image: ${app.aadharImg || 'N/A'}
            Address: ${app.address}
            Submitted: ${app.submittedAt}
        `);
    }
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    renderLandingVacancies();
    renderAdminTable();
    renderAdminApplications();

    // Handle User Auth Navigation
    const navUserLink = document.querySelector('.nav-user');
    if (navUserLink) {
        const isLoggedIn = localStorage.getItem('isUserLoggedIn');
        if (isLoggedIn === 'true') {
            navUserLink.textContent = 'My Profile';
            navUserLink.href = 'profile.html';
        }
    }
});
