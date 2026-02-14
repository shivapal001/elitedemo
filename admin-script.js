// API Base URL - Uses relative path for same-server deployment
const API_BASE_URL = window.location.origin + '/api';

let adminToken = null;

// Check if admin is logged in on page load
document.addEventListener('DOMContentLoaded', function() {
    adminToken = localStorage.getItem('adminToken');
    if (adminToken) {
        showDashboard();
        loadDashboardData();
    }
});

// Admin Login Form
const adminLoginForm = document.getElementById('adminLoginForm');
if (adminLoginForm) {
    adminLoginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const credentials = {
            username: document.getElementById('username').value,
            password: document.getElementById('password').value
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}/admin/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(credentials)
            });
            
            const data = await response.json();
            const errorDiv = document.getElementById('loginError');
            
            if (response.ok) {
                adminToken = data.token;
                localStorage.setItem('adminToken', data.token);
                localStorage.setItem('adminUser', JSON.stringify(data.admin));
                showDashboard();
                loadDashboardData();
            } else {
                errorDiv.textContent = data.error || 'Login failed';
                errorDiv.classList.add('show');
            }
        } catch (error) {
            console.error('Error:', error);
            const errorDiv = document.getElementById('loginError');
            errorDiv.textContent = 'An error occurred. Please try again.';
            errorDiv.classList.add('show');
        }
    });
}

// Show Dashboard
function showDashboard() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('dashboard').style.display = 'grid';
    
    const adminUser = JSON.parse(localStorage.getItem('adminUser'));
    if (adminUser) {
        document.getElementById('adminName').textContent = adminUser.username;
    }
}

// Logout
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', function() {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminUser');
        location.reload();
    });
}

// Navigation
const navItems = document.querySelectorAll('.nav-item');
navItems.forEach(item => {
    item.addEventListener('click', function(e) {
        e.preventDefault();
        const section = this.dataset.section;
        switchSection(section);
    });
});

function switchSection(section) {
    // Update nav items
    navItems.forEach(item => item.classList.remove('active'));
    document.querySelector(`[data-section="${section}"]`).classList.add('active');
    
    // Update content sections
    document.querySelectorAll('.content-section').forEach(s => s.classList.remove('active'));
    document.getElementById(`${section}Section`).classList.add('active');
    
    // Update section title
    const titles = {
        'overview': 'Dashboard Overview',
        'enquiries': 'Contact Enquiries',
        'registrations': 'User Registrations'
    };
    document.getElementById('sectionTitle').textContent = titles[section];
    
    // Load section data
    if (section === 'enquiries') {
        loadEnquiries();
    } else if (section === 'registrations') {
        loadRegistrations();
    }
}

// Load Dashboard Data
async function loadDashboardData() {
    await loadStats();
    await loadEnquiries();
    await loadRegistrations();
}

// Load Statistics
async function loadStats() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/stats`, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        if (response.ok) {
            const stats = await response.json();
            document.getElementById('totalEnquiries').textContent = stats.totalEnquiries;
            document.getElementById('totalRegistrations').textContent = stats.totalRegistrations;
            document.getElementById('b2bRegistrations').textContent = stats.b2bRegistrations;
            document.getElementById('b2cRegistrations').textContent = stats.b2cRegistrations;
        } else {
            console.error('Failed to load stats');
        }
    } catch (error) {
        console.error('Error loading stats:', error);
    }
}

// Load Enquiries
async function loadEnquiries() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/enquiries`, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        if (response.ok) {
            const enquiries = await response.json();
            displayEnquiries(enquiries);
        } else {
            console.error('Failed to load enquiries');
        }
    } catch (error) {
        console.error('Error loading enquiries:', error);
    }
}

function displayEnquiries(enquiries) {
    const tbody = document.getElementById('enquiriesTableBody');
    
    if (enquiries.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="loading">No enquiries found</td></tr>';
        return;
    }
    
    tbody.innerHTML = enquiries.map(enq => `
        <tr>
            <td>${enq.id}</td>
            <td>${enq.name}</td>
            <td>${enq.email}</td>
            <td>${enq.phone}</td>
            <td>${enq.message.substring(0, 50)}${enq.message.length > 50 ? '...' : ''}</td>
            <td>${formatDate(enq.created_at)}</td>
        </tr>
    `).join('');
}

// Load Registrations
async function loadRegistrations() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/registrations`, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        if (response.ok) {
            const registrations = await response.json();
            displayRegistrations(registrations);
        } else {
            console.error('Failed to load registrations');
        }
    } catch (error) {
        console.error('Error loading registrations:', error);
    }
}

function displayRegistrations(registrations) {
    const tbody = document.getElementById('registrationsTableBody');
    
    if (registrations.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="loading">No registrations found</td></tr>';
        return;
    }
    
    tbody.innerHTML = registrations.map(reg => `
        <tr>
            <td>${reg.id}</td>
            <td>${reg.full_name}</td>
            <td>${reg.email}</td>
            <td>${reg.phone}</td>
            <td>${formatServiceType(reg.service_type)}</td>
            <td>${reg.occupation}</td>
            <td>${reg.salary}</td>
            <td>${formatDate(reg.created_at)}</td>
            <td>
                <button class="table-action-btn" onclick="viewUserDetails(${reg.id})">View Details</button>
            </td>
        </tr>
    `).join('');
}

// View User Details
async function viewUserDetails(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/registrations`, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        if (response.ok) {
            const registrations = await response.json();
            const user = registrations.find(r => r.id === userId);
            
            if (user) {
                const modal = document.getElementById('userModal');
                const content = document.getElementById('userDetailsContent');
                
                content.innerHTML = `
                    <p><strong>ID:</strong> ${user.id}</p>
                    <p><strong>Full Name:</strong> ${user.full_name}</p>
                    <p><strong>Email:</strong> ${user.email}</p>
                    <p><strong>Phone:</strong> ${user.phone}</p>
                    <p><strong>Date of Birth:</strong> ${formatDate(user.dob)}</p>
                    <p><strong>Occupation:</strong> ${user.occupation}</p>
                    <p><strong>Salary/Budget:</strong> ${user.salary}</p>
                    <p><strong>Service Type:</strong> ${formatServiceType(user.service_type)}</p>
                    ${user.notes ? `<p><strong>Additional Notes:</strong> ${user.notes}</p>` : ''}
                    <p><strong>Registration Date:</strong> ${formatDate(user.created_at)}</p>
                `;
                
                modal.classList.add('show');
            }
        }
    } catch (error) {
        console.error('Error fetching user details:', error);
    }
}

// Close Modal
const closeModal = document.querySelector('.close');
if (closeModal) {
    closeModal.addEventListener('click', function() {
        document.getElementById('userModal').classList.remove('show');
    });
}

window.addEventListener('click', function(e) {
    const modal = document.getElementById('userModal');
    if (e.target === modal) {
        modal.classList.remove('show');
    }
});

// Export Data
function exportData(type) {
    if (type === 'enquiries') {
        exportEnquiries();
    } else if (type === 'registrations') {
        exportRegistrations();
    }
}

async function exportEnquiries() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/enquiries`, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        if (response.ok) {
            const enquiries = await response.json();
            const csv = convertToCSV(enquiries, ['id', 'name', 'email', 'phone', 'message', 'created_at']);
            downloadCSV(csv, 'contact_enquiries.csv');
        }
    } catch (error) {
        console.error('Error exporting enquiries:', error);
    }
}

async function exportRegistrations() {
    try {
        const response = await fetch(`${API_BASE_URL}/admin/registrations`, {
            headers: {
                'Authorization': `Bearer ${adminToken}`
            }
        });
        
        if (response.ok) {
            const registrations = await response.json();
            const csv = convertToCSV(registrations, ['id', 'full_name', 'email', 'phone', 'dob', 'occupation', 'salary', 'service_type', 'notes', 'created_at']);
            downloadCSV(csv, 'user_registrations.csv');
        }
    } catch (error) {
        console.error('Error exporting registrations:', error);
    }
}

// CSV Utilities
function convertToCSV(data, headers) {
    const csvRows = [];
    
    // Add headers
    csvRows.push(headers.join(','));
    
    // Add data rows
    for (const row of data) {
        const values = headers.map(header => {
            const value = row[header] || '';
            return `"${String(value).replace(/"/g, '""')}"`;
        });
        csvRows.push(values.join(','));
    }
    
    return csvRows.join('\n');
}

function downloadCSV(csv, filename) {
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('hidden', '');
    a.setAttribute('href', url);
    a.setAttribute('download', filename);
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
}

// Utility Functions
function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'short', 
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    });
}

function formatServiceType(type) {
    const serviceTypes = {
        'b2b-recruitment': 'B2B - IT/Non-IT Recruitment',
        'b2b-staffing': 'B2B - Long-term Staffing',
        'b2b-managed': 'B2B - Managed Services',
        'b2c-maid': 'B2C - Maid Services',
        'b2c-security': 'B2C - Security Services',
        'other': 'Other'
    };
    return serviceTypes[type] || type;
}
