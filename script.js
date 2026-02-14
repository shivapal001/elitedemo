// API Base URL - Uses relative path for same-server deployment
const API_BASE_URL = window.location.origin + '/api';

// Navigation functionality
document.addEventListener('DOMContentLoaded', function() {
    // Mobile menu toggle
    const navToggle = document.getElementById('navToggle');
    const navMenu = document.getElementById('navMenu');
    
    if (navToggle) {
        navToggle.addEventListener('click', function() {
            navMenu.classList.toggle('active');
        });
    }
    
    // Close mobile menu when clicking a link
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', function() {
            navMenu.classList.remove('active');
        });
    });
    
    // Navbar scroll effect
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', function() {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
    
    // Service tabs
    const tabBtns = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabBtns.forEach(btn => {
        btn.addEventListener('click', function() {
            const tabId = this.dataset.tab;
            
            // Remove active class from all buttons and contents
            tabBtns.forEach(b => b.classList.remove('active'));
            tabContents.forEach(c => c.classList.remove('active'));
            
            // Add active class to clicked button and corresponding content
            this.classList.add('active');
            document.getElementById(tabId).classList.add('active');
        });
    });
    
    // Smooth scrolling for anchor links
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({
                    behavior: 'smooth',
                    block: 'start'
                });
            }
        });
    });
    
    // Check if user is logged in
    checkLoginStatus();
});

// Contact Form Handler
const contactForm = document.getElementById('contactForm');
if (contactForm) {
    contactForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = {
            name: document.getElementById('contactName').value,
            email: document.getElementById('contactEmail').value,
            phone: document.getElementById('contactPhone').value,
            message: document.getElementById('contactMessage').value
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}/contact`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            const data = await response.json();
            const messageDiv = document.getElementById('contactMessage');
            
            if (response.ok) {
                messageDiv.textContent = 'Thank you! Your message has been sent successfully. We will contact you soon.';
                messageDiv.className = 'form-message success';
                contactForm.reset();
            } else {
                messageDiv.textContent = data.error || 'Failed to send message. Please try again.';
                messageDiv.className = 'form-message error';
            }
        } catch (error) {
            console.error('Error:', error);
            const messageDiv = document.getElementById('contactMessage');
            messageDiv.textContent = 'An error occurred. Please try again later.';
            messageDiv.className = 'form-message error';
        }
    });
}

// Registration Form Handler
const registrationForm = document.getElementById('registrationForm');
if (registrationForm) {
    registrationForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const formData = {
            fullName: document.getElementById('regName').value,
            dob: document.getElementById('regDOB').value,
            phone: document.getElementById('regPhone').value,
            email: document.getElementById('regEmail').value,
            occupation: document.getElementById('regOccupation').value,
            salary: document.getElementById('regSalary').value,
            serviceType: document.getElementById('regService').value,
            notes: document.getElementById('regNotes').value
        };
        
        // Create a temporary password (user will receive this via email)
        const tempPassword = generatePassword();
        formData.password = tempPassword;
        
        try {
            const response = await fetch(`${API_BASE_URL}/register`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(formData)
            });
            
            const data = await response.json();
            const messageDiv = document.getElementById('registrationMessage');
            
            if (response.ok) {
                messageDiv.textContent = `Registration successful! Your temporary password is: ${tempPassword}. Please save it and use it to login. You can change it later.`;
                messageDiv.className = 'form-message success';
                registrationForm.reset();
                
                // Auto scroll to login after 3 seconds
                setTimeout(() => {
                    window.location.hash = '#login';
                }, 3000);
            } else {
                messageDiv.textContent = data.error || 'Registration failed. Please try again.';
                messageDiv.className = 'form-message error';
            }
        } catch (error) {
            console.error('Error:', error);
            const messageDiv = document.getElementById('registrationMessage');
            messageDiv.textContent = 'An error occurred. Please try again later.';
            messageDiv.className = 'form-message error';
        }
    });
}

// Login Form Handler
const loginForm = document.getElementById('loginForm');
if (loginForm) {
    loginForm.addEventListener('submit', async function(e) {
        e.preventDefault();
        
        const credentials = {
            email: document.getElementById('loginEmail').value,
            password: document.getElementById('loginPassword').value
        };
        
        try {
            const response = await fetch(`${API_BASE_URL}/login`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(credentials)
            });
            
            const data = await response.json();
            const messageDiv = document.getElementById('loginMessage');
            
            if (response.ok) {
                // Store user info in localStorage
                localStorage.setItem('user', JSON.stringify(data.user));
                localStorage.setItem('token', data.token);
                
                // Show dashboard
                showDashboard(data.user);
                
                messageDiv.textContent = 'Login successful!';
                messageDiv.className = 'form-message success';
                loginForm.reset();
            } else {
                messageDiv.textContent = data.error || 'Login failed. Please check your credentials.';
                messageDiv.className = 'form-message error';
            }
        } catch (error) {
            console.error('Error:', error);
            const messageDiv = document.getElementById('loginMessage');
            messageDiv.textContent = 'An error occurred. Please try again later.';
            messageDiv.className = 'form-message error';
        }
    });
}

// Logout Handler
const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) {
    logoutBtn.addEventListener('click', function() {
        localStorage.removeItem('user');
        localStorage.removeItem('token');
        
        // Hide dashboard and show login form
        document.getElementById('dashboardCard').style.display = 'none';
        document.getElementById('loginCard').style.display = 'block';
        
        // Update nav link
        const loginNavLink = document.querySelector('a[href="#login"]');
        if (loginNavLink) {
            loginNavLink.textContent = 'Login';
        }
    });
}

// Check Login Status
function checkLoginStatus() {
    const user = localStorage.getItem('user');
    if (user) {
        const userData = JSON.parse(user);
        
        // Update nav link
        const loginNavLink = document.querySelector('a[href="#login"]');
        if (loginNavLink) {
            loginNavLink.textContent = 'Dashboard';
        }
        
        // If on login page, show dashboard
        if (window.location.hash === '#login') {
            showDashboard(userData);
        }
    }
}

// Show Dashboard
function showDashboard(user) {
    document.getElementById('loginCard').style.display = 'none';
    document.getElementById('dashboardCard').style.display = 'block';
    
    // Update dashboard content
    document.getElementById('userName').textContent = user.fullName;
    
    const userDetails = document.getElementById('userDetails');
    userDetails.innerHTML = `
        <p><strong>Full Name:</strong> ${user.fullName}</p>
        <p><strong>Email:</strong> ${user.email}</p>
        <p><strong>Phone:</strong> ${user.phone}</p>
        <p><strong>Date of Birth:</strong> ${formatDate(user.dob)}</p>
        <p><strong>Occupation:</strong> ${user.occupation}</p>
        <p><strong>Salary/Budget:</strong> ${user.salary}</p>
        <p><strong>Service Type:</strong> ${formatServiceType(user.serviceType)}</p>
        ${user.notes ? `<p><strong>Notes:</strong> ${user.notes}</p>` : ''}
        <p><strong>Registration Date:</strong> ${formatDate(user.createdAt)}</p>
    `;
}

// Utility Functions
function generatePassword() {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
    let password = '';
    for (let i = 0; i < 8; i++) {
        password += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return password;
}

function formatDate(dateString) {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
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

// Scroll animations
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -100px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for animations
document.addEventListener('DOMContentLoaded', function() {
    const animatedElements = document.querySelectorAll('.service-card, .pricing-card, .contact-item');
    animatedElements.forEach(el => {
        el.style.opacity = '0';
        el.style.transform = 'translateY(20px)';
        el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        observer.observe(el);
    });
});
