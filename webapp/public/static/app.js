// Smart Competitor Analysis Platform - Frontend JavaScript

// API Configuration
const API_BASE_URL = 'http://localhost:5000/api';

// Global state
let competitors = [];
let alerts = [];
let dashboardStats = {};

// -------- Authentication Functions --------
function setupAuth() {
    console.log('Setting up authentication...');
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');

    console.log('Login button:', loginBtn);
    console.log('Signup button:', signupBtn);

    if (loginBtn) {
        loginBtn.addEventListener('click', (e) => { 
            console.log('Login button clicked');
            e.preventDefault(); 
            loginUser(); 
        });
        console.log('Login event listener attached');
    } else {
        console.warn('Login button not found!');
    }
    
    if (signupBtn) {
        signupBtn.addEventListener('click', (e) => { 
            console.log('Signup button clicked');
            e.preventDefault(); 
            registerUser(); 
        });
        console.log('Signup event listener attached');
    } else {
        console.warn('Signup button not found!');
    }

    // If token is present, update UI
    const token = localStorage.getItem('auth_token');
    if (token) {
        console.log('Auth token found, showing logged in state');
        showLoggedInState();
    }
}

async function registerUser() {
    console.log('Register function called');
    const name = document.getElementById('signupName')?.value?.trim();
    const email = document.getElementById('signupEmail')?.value?.trim();
    const password = document.getElementById('signupPassword')?.value;

    console.log('Form values:', { name, email, password: password ? '***' : 'empty' });

    const errEl = document.getElementById('signupError');
    if (errEl) errEl.style.display = 'none';

    // Client-side validation
    if (!name || !email || !password) {
        console.error('Validation failed: missing fields');
        if (errEl) { errEl.style.display = 'block'; errEl.textContent = 'All fields are required'; }
        return;
    }
    if (password.length < 6) {
        console.error('Validation failed: password too short');
        if (errEl) { errEl.style.display = 'block'; errEl.textContent = 'Password must be at least 6 characters'; }
        return;
    }
    if (!email.includes('@')) {
        console.error('Validation failed: invalid email');
        if (errEl) { errEl.style.display = 'block'; errEl.textContent = 'Please enter a valid email'; }
        return;
    }

    console.log('Validation passed, sending request to:', API_BASE_URL + '/auth/register');
    try {
        const resp = await axios.post(API_BASE_URL + '/auth/register', { name, email, password }, {
            headers: {
                'Content-Type': 'application/json'
            },
            timeout: 10000
        });
        console.log('Registration successful:', resp.data);
        localStorage.setItem('auth_token', resp.data.token);
        localStorage.setItem('user', JSON.stringify(resp.data.user));
        showLoggedInState();
        // Redirect to dashboard
        navigateToSection('dashboard');
    } catch (err) {
        console.error('Signup error:', err);
        console.error('Error response:', err.response);
        console.error('Error message:', err.message);
        if (errEl) { 
            errEl.style.display = 'block';
            if (err.message === 'Network Error') {
                errEl.textContent = 'Cannot connect to server. Please make sure the backend is running on port 5000.';
            } else {
                errEl.textContent = err.response?.data?.error || err.message || 'Signup failed. Please try again.';
            }
        }
    }
}

async function loginUser() {
    console.log('Login function called');
    const email = document.getElementById('loginEmail')?.value?.trim();
    const password = document.getElementById('loginPassword')?.value;
    
    console.log('Login form values:', { email, password: password ? '***' : 'empty' });
    
    const errEl = document.getElementById('loginError');
    if (errEl) errEl.style.display = 'none';

    // Client-side validation
    if (!email || !password) {
        console.error('Login validation failed: missing fields');
        if (errEl) { errEl.style.display = 'block'; errEl.textContent = 'Email and password are required'; }
        return;
    }

    console.log('Sending login request to:', API_BASE_URL + '/auth/login');
    try {
        const resp = await axios.post(API_BASE_URL + '/auth/login', { email, password });
        console.log('Login successful:', resp.data);
        localStorage.setItem('auth_token', resp.data.token);
        localStorage.setItem('user', JSON.stringify(resp.data.user));
        showLoggedInState();
        // go to dashboard
        navigateToSection('dashboard');
    } catch (err) {
        console.error('Login error', err);
        if (errEl) { errEl.style.display = 'block'; errEl.textContent = err.response?.data?.error || 'Login failed'; }
    }
}

function logoutUser() {
    localStorage.removeItem('auth_token');
    localStorage.removeItem('user');
    // simple UI update: reload
    window.location.reload();
}

function showAboutModal() {
        const modal = document.createElement('div');
        modal.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
        modal.innerHTML = `
            <div class="bg-white rounded-lg shadow-2xl max-w-2xl w-full mx-4 p-8 relative">
                <button class="absolute top-4 right-4 text-gray-400 hover:text-gray-600" onclick="this.closest('.fixed').remove()">
                    <i class="fas fa-times text-2xl"></i>
                </button>
                <h2 class="text-3xl font-bold text-blue-600 mb-4">About Rivanta</h2>
                <div class="space-y-4 text-gray-700">
                    <p class="text-lg">
                        <strong>Rivanta</strong> is a cutting-edge competitor analysis and monitoring platform designed to give businesses 
                        the intelligence they need to stay ahead in their market.
                    </p>
                    <h3 class="text-xl font-semibold text-gray-800 mt-6">Our Mission</h3>
                    <p>
                        We empower businesses with real-time competitive intelligence, helping them make data-driven decisions 
                        and identify market opportunities before their competitors do.
                    </p>
                    <h3 class="text-xl font-semibold text-gray-800 mt-6">Key Features</h3>
                    <ul class="list-disc list-inside space-y-2 ml-4">
                        <li>Real-time competitor monitoring and tracking</li>
                        <li>AI-powered market analysis and insights</li>
                        <li>Automated alerts for competitor activities</li>
                        <li>Comprehensive analytics and reporting</li>
                        <li>Industry-specific intelligence across 15+ sectors</li>
                        <li>Social media and web traffic monitoring</li>
                    </ul>
                    <h3 class="text-xl font-semibold text-gray-800 mt-6">Technology</h3>
                    <p>
                        Built as a Bachelor Thesis project, Rivanta leverages modern web technologies and machine learning 
                        to provide accurate, actionable competitive intelligence.
                    </p>
                    <div class="mt-8 pt-6 border-t border-gray-200 text-center">
                        <p class="text-sm text-gray-600">© 2024 Rivanta - Bachelor Thesis Project</p>
                        <p class="text-sm text-gray-500 mt-1">Competitive Intelligence System</p>
                    </div>
                </div>
            </div>
        `;
    document.body.appendChild(modal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) modal.remove();
    });
}

function showLoggedInState() {
        const user = JSON.parse(localStorage.getItem('user') || 'null');
        // Replace login nav link with username + logout
        const navContainer = document.getElementById('mainNavLinks');
        if (!navContainer) return;
        // hide login and signup links
        const authLinks = navContainer.querySelectorAll('.auth-link');
        authLinks.forEach(link => link.style.display = 'none');
        // remove existing auth items
        const existing = navContainer.querySelectorAll('.auth-item');
        existing.forEach(e => e.remove());

        const aboutEl = document.createElement('a');
        aboutEl.className = 'nav-link auth-item';
        aboutEl.href = '#about';
        aboutEl.innerHTML = '<i class="fas fa-info-circle mr-2"></i>About Us';
        aboutEl.addEventListener('click', (e) => {
            e.preventDefault();
            showAboutModal();
        });

        const userEl = document.createElement('a');
        userEl.className = 'nav-link auth-item';
        userEl.href = '#';
        userEl.innerHTML = '<i class="fas fa-user-circle mr-2"></i>' + (user?.name || 'Account');
        userEl.addEventListener('click', (e) => { e.preventDefault(); });

        const logoutEl = document.createElement('a');
        logoutEl.className = 'nav-link auth-item';
        logoutEl.href = '#';
        logoutEl.innerHTML = '<i class="fas fa-sign-out-alt mr-2"></i>Logout';
        logoutEl.addEventListener('click', (e) => { e.preventDefault(); logoutUser(); });

    navContainer.appendChild(aboutEl);
    navContainer.appendChild(userEl);
    navContainer.appendChild(logoutEl);
}

// Helper function to navigate to a section
function navigateToSection(sectionId) {
    console.log('=== NAVIGATE TO SECTION:', sectionId, '===');
    
    // Update URL hash without triggering hashchange event
    if (window.location.hash !== '#' + sectionId) {
        history.replaceState(null, null, '#' + sectionId);
    }
    
    // Update active nav link
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    const targetLink = document.querySelector(`.nav-link[href="#${sectionId}"]`);
    if (targetLink) {
        targetLink.classList.add('active');
        console.log('✓ Activated nav link for:', sectionId);
    } else {
        console.warn('✗ Nav link not found for:', sectionId);
    }
    
    // Show target section
    const allSections = document.querySelectorAll('.page-section');
    console.log('Total page sections found:', allSections.length);
    
    allSections.forEach(s => {
        const wasActive = s.classList.contains('active');
        s.classList.remove('active');
        if (wasActive) {
            console.log('✓ Deactivated section:', s.id);
        }
    });
    
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
        const display = window.getComputedStyle(targetSection).display;
        const hasAuthClass = targetSection.classList.contains('auth-page');
        console.log('✓ Activated section:', sectionId);
        console.log('  - Display:', display);
        console.log('  - Has auth-page class:', hasAuthClass);
        console.log('  - Classes:', targetSection.className);
        
        // Scroll to top
        if (hasAuthClass) {
            targetSection.scrollTop = 0;
        } else {
            window.scrollTo(0, 0);
        }
        
        // Load data for non-auth sections
        if (sectionId === 'dashboard') {
            loadDashboard();
        } else if (sectionId === 'competitors') {
            loadCompetitors();
        } else if (sectionId === 'alerts') {
            loadAlerts();
        } else if (sectionId === 'analytics') {
            loadAnalytics();
        }
    } else {
        console.error('✗ Section element not found:', sectionId);
        console.log('Available sections:', Array.from(allSections).map(s => s.id));
    }
    
    console.log('=== NAVIGATION COMPLETE ===');
}

// Initialize application
document.addEventListener('DOMContentLoaded', () => {
    console.log('Rivanta Platform Initialized');
    console.log('Current URL hash:', window.location.hash);
    
    // Setup navigation FIRST
    setupNavigation();
    
    // Setup authentication handlers
    setupAuth();
    
    // Setup auth page internal links (Sign up / Sign in links)
    setupAuthPageLinks();
    
    // Setup search and filters
    setupFilters();
    
    // Add global test functions
    window.testSignup = () => {
        console.log('TEST: Navigating to signup');
        navigateToSection('signup');
    };
    
    window.testLogin = () => {
        console.log('TEST: Navigating to login');
        navigateToSection('login');
    };
    
    console.log('You can test navigation with: testSignup() or testLogin()');
    
    // Handle initial hash or default to login FIRST
    setTimeout(() => {
        if (window.location.hash) {
            const sectionId = window.location.hash.substring(1);
            console.log('Loading section from URL hash:', sectionId);
            navigateToSection(sectionId);
            
            // Only load data if on dashboard/other sections (not auth pages)
            if (sectionId !== 'login' && sectionId !== 'signup') {
                loadDashboard();
                loadCompetitors();
                loadAlerts();
            }
        } else {
            // No hash, default to login
            console.log('No hash, defaulting to login');
            navigateToSection('login');
        }
    }, 50);
});

// Handle hash changes for browser back/forward
window.addEventListener('hashchange', () => {
    const sectionId = window.location.hash.substring(1);
    if (sectionId) {
        console.log('Hash changed to:', sectionId);
        navigateToSection(sectionId);
    }
});

// Setup links within auth pages (signup/login links at bottom of forms)
function setupAuthPageLinks() {
    console.log('Setting up auth page internal links...');
    
    // Use event delegation on the document for dynamically added links
    document.addEventListener('click', (e) => {
        const target = e.target.closest('a[href="#signup"], a[href="#login"]');
        if (target) {
            e.preventDefault();
            const sectionId = target.getAttribute('href').substring(1);
            console.log('Auth page link clicked:', sectionId);
            navigateToSection(sectionId);
        }
    });
}

// Navigation handler
function setupNavigation() {
    console.log('Setting up navigation...');
    const navLinks = document.querySelectorAll('.nav-link');
    console.log('Found nav links:', navLinks.length);
    
    navLinks.forEach((link, index) => {
        const href = link.getAttribute('href');
        console.log(`Nav link ${index}: ${href}`);
        
        link.addEventListener('click', (e) => {
            e.preventDefault();
            e.stopPropagation();
            const targetId = link.getAttribute('href').substring(1);
            console.log('Nav link clicked:', targetId);
            
            // Navigate to the section
            navigateToSection(targetId);
            
            // Load section data if needed
            if (targetId === 'analytics') {
                loadAnalytics();
            }
        });
    });
}

// Load dashboard data
async function loadDashboard() {
    try {
        const response = await axios.get(API_BASE_URL + '/dashboard/stats');
        dashboardStats = response.data;

        // Update stats cards
        document.getElementById('statTotal').textContent = dashboardStats.totalCompetitors;
        document.getElementById('statActive').textContent = dashboardStats.activeMonitoring;
        document.getElementById('statAlerts').textContent = dashboardStats.totalAlerts;
        document.getElementById('statMarket').textContent = dashboardStats.avgMarketShare + '%';

        // Load charts
        loadMarketShareChart();
        loadTrendsChart();
        loadRecentAlerts();
        loadAnalysisResults();

    } catch (error) {
        console.error('Error loading dashboard:', error);
        showError('Failed to load dashboard data');
    }
}

// Load market share chart
async function loadMarketShareChart() {
    try {
        const response = await axios.get(API_BASE_URL + '/competitors');
        const data = response.data.competitors;
        
        const ctx = document.getElementById('marketShareChart');
        new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: data.map(c => c.name),
                datasets: [{
                    data: data.map(c => c.marketShare),
                    backgroundColor: [
                        '#3b82f6',
                        '#10b981',
                        '#f59e0b',
                        '#8b5cf6',
                        '#ec4899'
                    ],
                    borderWidth: 2,
                    borderColor: '#ffffff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            font: {
                                size: 12
                            }
                        }
                    },
                    tooltip: {
                        callbacks: {
                            label: function(context) {
                                return context.label + ': ' + context.parsed.toFixed(1) + '%';
                            }
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error loading market share chart:', error);
    }
}

// Load trends chart
async function loadTrendsChart() {
    try {
        const response = await axios.get(API_BASE_URL + '/analytics/trends');
        const data = response.data;
        
        const ctx = document.getElementById('trendsChart');
        new Chart(ctx, {
            type: 'line',
            data: {
                labels: data.labels,
                datasets: data.datasets
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                interaction: {
                    mode: 'index',
                    intersect: false
                },
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 15,
                            usePointStyle: true
                        }
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Performance Score'
                        }
                    }
                }
            }
        });
    } catch (error) {
        console.error('Error loading trends chart:', error);
    }
}

// Load recent alerts for dashboard
async function loadRecentAlerts() {
    try {
        const response = await axios.get(API_BASE_URL + '/alerts');
        const recentAlerts = response.data.alerts.slice(0, 3);
        
        const container = document.getElementById('recentAlertsList');
        container.innerHTML = recentAlerts.map(alert => `
            <div class="p-3 bg-${getSeverityColor(alert.severity)}-50 border-l-4 border-${getSeverityColor(alert.severity)}-500 rounded">
                <div class="flex items-center justify-between">
                    <div>
                        <p class="font-semibold text-gray-800">${alert.competitor}</p>
                        <p class="text-sm text-gray-600">${alert.message}</p>
                    </div>
                    <span class="text-xs text-gray-500">${formatTime(alert.timestamp)}</span>
                </div>
            </div>
        `).join('');
    } catch (error) {
        console.error('Error loading recent alerts:', error);
    }
}

// Load competitors list
async function loadCompetitors() {
    try {
        const response = await axios.get(API_BASE_URL + '/competitors');
        competitors = response.data.competitors;
        
        renderCompetitors(competitors);
    } catch (error) {
        console.error('Error loading competitors:', error);
        showError('Failed to load competitors');
    }
}

// Render competitors list
function renderCompetitors(data) {
    const container = document.getElementById('competitorsList');
    
    if (data.length === 0) {
        container.innerHTML = '<p class="text-center text-gray-500 py-8">No competitors found</p>';
        return;
    }
    
    container.innerHTML = data.map(comp => `
        <div class="competitor-card">
            <div class="flex items-start justify-between mb-4">
                <div>
                    <h3 class="competitor-name">${comp.name}</h3>
                    <p class="competitor-website">
                        <i class="fas fa-globe"></i>
                        ${comp.website}
                    </p>
                </div>
                <span class="status-badge status-${comp.status}">${comp.status}</span>
            </div>
            
            <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
                <div class="metric-item">
                    <p class="metric-label">Market Share</p>
                    <p class="metric-value">${comp.marketShare}%</p>
                </div>
                <div class="metric-item">
                    <p class="metric-label">Web Traffic</p>
                    <p class="metric-value">${formatNumber(comp.metrics.webTraffic)}</p>
                </div>
                <div class="metric-item">
                    <p class="metric-label">Growth Rate</p>
                    <p class="metric-value text-green-600">+${comp.metrics.growthRate}%</p>
                </div>
                <div class="metric-item">
                    <p class="metric-label">Satisfaction</p>
                    <p class="metric-value">${comp.metrics.customerSatisfaction}/5</p>
                </div>
            </div>
            
            <div class="flex items-center justify-between text-sm">
                <div class="flex items-center gap-4 text-gray-600">
                    <span><i class="fab fa-twitter text-blue-400"></i> ${formatNumber(comp.socialMedia.twitter)}</span>
                    <span><i class="fab fa-linkedin text-blue-600"></i> ${formatNumber(comp.socialMedia.linkedin)}</span>
                    <span><i class="fab fa-facebook text-blue-700"></i> ${formatNumber(comp.socialMedia.facebook)}</span>
                </div>
                <button class="text-blue-600 hover:text-blue-800 font-semibold" onclick="viewCompetitorDetails(${comp.id})">
                    View Details <i class="fas fa-arrow-right ml-1"></i>
                </button>
            </div>
        </div>
    `).join('');
}

// Load alerts
async function loadAlerts() {
    try {
        const response = await axios.get(API_BASE_URL + '/alerts');
        alerts = response.data.alerts;
        
        renderAlerts(alerts);
    } catch (error) {
        console.error('Error loading alerts:', error);
    }
}

// Render alerts
function renderAlerts(data) {
    const container = document.getElementById('alertsList');
    
    if (data.length === 0) {
        container.innerHTML = '<p class="text-center text-gray-500 py-8">No alerts available</p>';
        return;
    }
    
    container.innerHTML = data.map(alert => `
        <div class="alert-card alert-${alert.severity}">
            <div class="alert-icon ${alert.severity}">
                <i class="fas ${getAlertIcon(alert.type)}"></i>
            </div>
            <div class="alert-content">
                <p class="alert-competitor">${alert.competitor}</p>
                <p class="alert-message">${alert.message}</p>
                <p class="alert-time">${formatTime(alert.timestamp)}</p>
            </div>
            <button class="text-gray-400 hover:text-gray-600">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `).join('');
}

// Load analytics
async function loadAnalytics() {
    try {
        const response = await axios.get(API_BASE_URL + '/competitors');
        const data = response.data.competitors;
        
        // Growth Rate Chart
        const growthCtx = document.getElementById('growthChart');
        new Chart(growthCtx, {
            type: 'bar',
            data: {
                labels: data.map(c => c.name),
                datasets: [{
                    label: 'Growth Rate (%)',
                    data: data.map(c => c.metrics.growthRate),
                    backgroundColor: '#10b981',
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Growth Rate (%)'
                        }
                    }
                }
            }
        });
        
        // Satisfaction Chart
        const satisfactionCtx = document.getElementById('satisfactionChart');
        new Chart(satisfactionCtx, {
            type: 'radar',
            data: {
                labels: data.map(c => c.name),
                datasets: [{
                    label: 'Customer Satisfaction',
                    data: data.map(c => c.metrics.customerSatisfaction),
                    backgroundColor: 'rgba(59, 130, 246, 0.2)',
                    borderColor: '#3b82f6',
                    pointBackgroundColor: '#3b82f6',
                    pointBorderColor: '#fff',
                    pointHoverBackgroundColor: '#fff',
                    pointHoverBorderColor: '#3b82f6'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                    r: {
                        beginAtZero: true,
                        max: 5
                    }
                }
            }
        });
        
        // Traffic Chart
        const trafficCtx = document.getElementById('trafficChart');
        new Chart(trafficCtx, {
            type: 'bar',
            data: {
                labels: data.map(c => c.name),
                datasets: [{
                    label: 'Web Traffic',
                    data: data.map(c => c.metrics.webTraffic),
                    backgroundColor: '#f59e0b',
                    borderRadius: 6
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Monthly Visitors'
                        }
                    }
                }
            }
        });
        
        // Social Media Chart
        const socialCtx = document.getElementById('socialChart');
        new Chart(socialCtx, {
            type: 'bar',
            data: {
                labels: data.map(c => c.name),
                datasets: [
                    {
                        label: 'Twitter',
                        data: data.map(c => c.socialMedia.twitter),
                        backgroundColor: '#1da1f2'
                    },
                    {
                        label: 'LinkedIn',
                        data: data.map(c => c.socialMedia.linkedin),
                        backgroundColor: '#0077b5'
                    },
                    {
                        label: 'Facebook',
                        data: data.map(c => c.socialMedia.facebook),
                        backgroundColor: '#4267B2'
                    }
                ]
            },
            options: {
                responsive: true,
                maintainAspectRatio: true,
                scales: {
                    y: {
                        beginAtZero: true,
                        title: {
                            display: true,
                            text: 'Followers'
                        }
                    }
                }
            }
        });
        
    } catch (error) {
        console.error('Error loading analytics:', error);
    }
}

// Setup filters
function setupFilters() {
    const searchInput = document.getElementById('searchInput');
    
    if (searchInput) {
        searchInput.addEventListener('input', debounce(applyFilters, 300));
    }
}

// Apply filters
function applyFilters() {
    const search = document.getElementById('searchInput')?.value.toLowerCase() || '';
    const industry = document.getElementById('industryFilter')?.value || '';
    const status = document.getElementById('statusFilter')?.value || '';
    
    let filtered = competitors;
    
    if (search) {
        filtered = filtered.filter(c => 
            c.name.toLowerCase().includes(search) || 
            c.website.toLowerCase().includes(search)
        );
    }
    
    if (industry) {
        filtered = filtered.filter(c => c.industry === industry);
    }
    
    if (status) {
        filtered = filtered.filter(c => c.status === status);
    }
    
    renderCompetitors(filtered);
}

// View competitor details
function viewCompetitorDetails(id) {
    alert(`Viewing details for competitor ID: ${id}\n\nThis would open a detailed view with:\n- Historical data\n- Competitive insights\n- Activity timeline\n- Performance metrics`);
}

// Utility functions
function formatNumber(num) {
    if (num >= 1000000) {
        return (num / 1000000).toFixed(1) + 'M';
    } else if (num >= 1000) {
        return (num / 1000).toFixed(1) + 'K';
    }
    return num.toString();
}

function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = Math.floor((now - date) / 1000);
    
    if (diff < 60) return 'Just now';
    if (diff < 3600) return Math.floor(diff / 60) + ' minutes ago';
    if (diff < 86400) return Math.floor(diff / 3600) + ' hours ago';
    return Math.floor(diff / 86400) + ' days ago';
}

function getSeverityColor(severity) {
    const colors = {
        high: 'red',
        medium: 'orange',
        low: 'blue'
    };
    return colors[severity] || 'gray';
}

function getAlertIcon(type) {
    const icons = {
        price_change: 'fa-dollar-sign',
        product_launch: 'fa-rocket',
        social_spike: 'fa-chart-line',
        market_change: 'fa-chart-pie'
    };
    return icons[type] || 'fa-bell';
}

function debounce(func, wait) {
    let timeout;
    return function executedFunction(...args) {
        const later = () => {
            clearTimeout(timeout);
            func(...args);
        };
        clearTimeout(timeout);
        timeout = setTimeout(later, wait);
    };
}

// Load analysis results
async function loadAnalysisResults() {
    try {
        const response = await axios.get(API_BASE_URL + '/dashboard/analysis');
        const analysis = response.data.analysis;

        const container = document.getElementById('analysisResults');
        if (!container) return;

        container.innerHTML = '';

        analysis.forEach(item => {
            const card = document.createElement('div');
            card.className = 'analysis-card bg-white p-4 rounded-lg shadow-md mb-4';
            card.innerHTML = `
                <div class="flex justify-between items-start mb-3">
                    <h3 class="text-lg font-semibold text-gray-800">${item.name}</h3>
                    <div class="flex items-center space-x-2">
                        <span class="px-2 py-1 text-xs rounded-full ${
                            item.riskLevel === 'High' ? 'bg-red-100 text-red-800' :
                            item.riskLevel === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                            'bg-green-100 text-green-800'
                        }">${item.riskLevel} Risk</span>
                        <span class="px-2 py-1 text-xs rounded-full ${
                            item.opportunityLevel === 'High' ? 'bg-blue-100 text-blue-800' :
                            item.opportunityLevel === 'Medium' ? 'bg-purple-100 text-purple-800' :
                            'bg-gray-100 text-gray-800'
                        }">${item.opportunityLevel} Opportunity</span>
                    </div>
                </div>
                <div class="grid grid-cols-2 gap-4 mb-3">
                    <div>
                        <p class="text-sm text-gray-600">Overall Score</p>
                        <p class="text-2xl font-bold text-blue-600">${item.overallScore}/100</p>
                    </div>
                    <div>
                        <p class="text-sm text-gray-600">Web Traffic</p>
                        <p class="text-lg font-semibold">${(item.metrics.webTraffic / 1000000).toFixed(1)}M</p>
                    </div>
                </div>
                <div class="grid grid-cols-3 gap-2 text-sm">
                    <div>
                        <p class="text-gray-600">Growth</p>
                        <p class="font-semibold ${item.metrics.growthRate >= 0 ? 'text-green-600' : 'text-red-600'}">
                            ${item.metrics.growthRate >= 0 ? '+' : ''}${item.metrics.growthRate.toFixed(1)}%
                        </p>
                    </div>
                    <div>
                        <p class="text-gray-600">Satisfaction</p>
                        <p class="font-semibold">${item.metrics.customerSatisfaction}/100</p>
                    </div>
                    <div>
                        <p class="text-gray-600">Social</p>
                        <p class="font-semibold">${(item.metrics.socialFollowers / 1000).toFixed(0)}K</p>
                    </div>
                </div>
                ${item.lastScraped ? `<p class="text-xs text-gray-500 mt-2">Last updated: ${new Date(item.lastScraped).toLocaleDateString()}</p>` : ''}
            `;
            container.appendChild(card);
        });
    } catch (error) {
        console.error('Error loading analysis:', error);
    }
}

// Scrape data for all competitors
async function scrapeAllCompetitors() {
    try {
        const response = await axios.get(API_BASE_URL + '/competitors');
        const competitors = response.data.competitors;

        const scrapeBtn = document.getElementById('scrapeBtn');
        if (scrapeBtn) {
            scrapeBtn.disabled = true;
            scrapeBtn.textContent = 'Scraping...';
        }

        for (const competitor of competitors) {
            try {
                await axios.post(API_BASE_URL + `/scrape/scrape/${competitor.id || competitor._id}`);
                console.log(`Scraped data for ${competitor.name}`);
            } catch (err) {
                console.error(`Failed to scrape ${competitor.name}:`, err);
            }
        }

        // Reload dashboard after scraping
        await loadDashboard();

        if (scrapeBtn) {
            scrapeBtn.disabled = false;
            scrapeBtn.textContent = 'Update Data';
        }

        alert('Data scraping completed! Dashboard updated.');
    } catch (error) {
        console.error('Error scraping data:', error);
        alert('Failed to scrape competitor data');
    }
}

function showError(message) {
    console.error(message);
    // Could implement a toast notification here
}
