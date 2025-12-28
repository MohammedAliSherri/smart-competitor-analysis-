import { Hono } from 'hono'
import { cors } from 'hono/cors'
import { serveStatic } from 'hono/cloudflare-workers'

const app = new Hono()

// Enable CORS for API routes
app.use('/api/*', cors())

// Serve static files from public directory
app.use('/static/*', serveStatic({ root: './public' }))

// Mock data for demonstration
const mockCompetitors = [
  {
    id: 1,
    name: "TechCorp Solutions",
    website: "techcorp-solutions.com",
    industry: "Software Development",
    marketShare: 23.5,
    lastUpdated: new Date().toISOString(),
    status: "active",
    socialMedia: {
      twitter: 45200,
      linkedin: 12300,
      facebook: 8900
    },
    metrics: {
      webTraffic: 125000,
      growthRate: 15.3,
      customerSatisfaction: 4.2
    }
  },
  {
    id: 2,
    name: "InnovateTech Inc",
    website: "innovatetech.io",
    industry: "Software Development",
    marketShare: 18.7,
    lastUpdated: new Date().toISOString(),
    status: "active",
    socialMedia: {
      twitter: 32100,
      linkedin: 9800,
      facebook: 6500
    },
    metrics: {
      webTraffic: 98000,
      growthRate: 22.1,
      customerSatisfaction: 4.5
    }
  },
  {
    id: 3,
    name: "Digital Pioneers",
    website: "digitalpioneers.net",
    industry: "Digital Marketing",
    marketShare: 15.2,
    lastUpdated: new Date().toISOString(),
    status: "active",
    socialMedia: {
      twitter: 28400,
      linkedin: 7600,
      facebook: 11200
    },
    metrics: {
      webTraffic: 82000,
      growthRate: 8.9,
      customerSatisfaction: 3.9
    }
  },
  {
    id: 4,
    name: "CloudMasters Pro",
    website: "cloudmasters.com",
    industry: "Cloud Services",
    marketShare: 12.8,
    lastUpdated: new Date().toISOString(),
    status: "monitoring",
    socialMedia: {
      twitter: 19800,
      linkedin: 15200,
      facebook: 4300
    },
    metrics: {
      webTraffic: 67000,
      growthRate: 31.5,
      customerSatisfaction: 4.7
    }
  }
]

const mockAlerts = [
  {
    id: 1,
    type: "price_change",
    competitor: "TechCorp Solutions",
    message: "Price dropped by 15% on Premium Plan",
    severity: "high",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 2,
    type: "product_launch",
    competitor: "InnovateTech Inc",
    message: "New AI-powered analytics feature announced",
    severity: "medium",
    timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString()
  },
  {
    id: 3,
    type: "social_spike",
    competitor: "CloudMasters Pro",
    message: "Twitter engagement increased by 250%",
    severity: "high",
    timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
  }
]

// API Routes
app.get('/api/competitors', (c) => {
  return c.json({ competitors: mockCompetitors, total: mockCompetitors.length })
})

app.get('/api/competitors/:id', (c) => {
  const id = parseInt(c.req.param('id'))
  const competitor = mockCompetitors.find(comp => comp.id === id)
  
  if (!competitor) {
    return c.json({ error: 'Competitor not found' }, 404)
  }
  
  return c.json(competitor)
})

app.get('/api/alerts', (c) => {
  return c.json({ alerts: mockAlerts, total: mockAlerts.length })
})

app.get('/api/dashboard/stats', (c) => {
  const stats = {
    totalCompetitors: mockCompetitors.length,
    activeMonitoring: mockCompetitors.filter(c => c.status === 'active').length,
    totalAlerts: mockAlerts.length,
    avgMarketShare: (mockCompetitors.reduce((sum, c) => sum + c.marketShare, 0) / mockCompetitors.length).toFixed(1),
    topCompetitor: mockCompetitors.reduce((prev, current) => 
      (prev.marketShare > current.marketShare) ? prev : current
    )
  }
  
  return c.json(stats)
})

app.get('/api/analytics/trends', (c) => {
  const trends = {
    labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    datasets: mockCompetitors.slice(0, 3).map((comp, idx) => ({
      label: comp.name,
      data: Array.from({ length: 6 }, () => Math.floor(Math.random() * 100) + 50),
      borderColor: ['#3b82f6', '#10b981', '#f59e0b'][idx],
      tension: 0.4
    }))
  }
  
  return c.json(trends)
})

// Main page
app.get('/', (c) => {
  return c.html(`
    <!DOCTYPE html>
    <html lang="en">
    <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Rivanta - Smart Competitor Analysis & Monitoring Platform</title>
        <script src="https://cdn.tailwindcss.com"></script>
        <link href="https://cdn.jsdelivr.net/npm/@fortawesome/fontawesome-free@6.4.0/css/all.min.css" rel="stylesheet">
        <script src="https://cdn.jsdelivr.net/npm/chart.js@4.4.0/dist/chart.umd.min.js"></script>
        <link href="/static/styles.css" rel="stylesheet">
        <style>
            body {
                background-image: url('https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=2000&q=80');
                background-size: cover;
                background-attachment: fixed;
                background-position: center;
            }
            body::before {
                content: '';
                position: fixed;
                top: 0;
                left: 0;
                width: 100%;
                height: 100%;
                background: rgba(249, 250, 251, 0.95);
                z-index: -1;
            }
        </style>
    </head>
    <body class="bg-gray-50">
        <!-- Navigation -->
        <nav class="bg-gradient-to-r from-blue-600 to-blue-800 text-white shadow-lg">
            <div class="container mx-auto px-6 py-4">
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-3">
                        <i class="fas fa-chart-line text-3xl"></i>
                        <div>
                            <h1 class="text-2xl font-bold">Rivanta</h1>
                            <p class="text-sm text-blue-100">Smart Analysis & Monitoring</p>
                        </div>
                    </div>
                    <div id="mainNavLinks" class="hidden md:flex space-x-6">
                        <a href="#dashboard" class="nav-link">
                            <i class="fas fa-home mr-2"></i>Dashboard
                        </a>
                        <a href="#competitors" class="nav-link">
                            <i class="fas fa-users mr-2"></i>Competitors
                        </a>
                        <a href="#analytics" class="nav-link">
                            <i class="fas fa-chart-bar mr-2"></i>Analytics
                        </a>
                        <a href="#alerts" class="nav-link">
                            <i class="fas fa-bell mr-2"></i>Alerts
                        </a>
                        <a href="#login" class="nav-link auth-link">
                            <i class="fas fa-sign-in-alt mr-2"></i>Login
                        </a>
                        <a href="#signup" class="nav-link auth-link">
                            <i class="fas fa-user-plus mr-2"></i>Sign Up
                        </a>
                    </div>
                    <button class="md:hidden text-white">
                        <i class="fas fa-bars text-2xl"></i>
                    </button>
                </div>
            </div>
        </nav>

        <!-- Main Content -->
        <div class="container mx-auto px-6 py-8">
            <!-- Dashboard Section -->
            <section id="dashboard" class="page-section">
                <div class="mb-8">
                    <h2 class="text-3xl font-bold text-gray-800 mb-2">Dashboard Overview</h2>
                    <p class="text-gray-600">Real-time competitor monitoring and insights</p>
                </div>

                <!-- Stats Cards -->
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" id="statsCards">
                    <div class="stat-card">
                        <div class="stat-icon bg-blue-100 text-blue-600">
                            <i class="fas fa-users"></i>
                        </div>
                        <div>
                            <p class="stat-label">Total Competitors</p>
                            <p class="stat-value" id="statTotal">-</p>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon bg-green-100 text-green-600">
                            <i class="fas fa-signal"></i>
                        </div>
                        <div>
                            <p class="stat-label">Active Monitoring</p>
                            <p class="stat-value" id="statActive">-</p>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon bg-orange-100 text-orange-600">
                            <i class="fas fa-bell"></i>
                        </div>
                        <div>
                            <p class="stat-label">Total Alerts</p>
                            <p class="stat-value" id="statAlerts">-</p>
                        </div>
                    </div>
                    
                    <div class="stat-card">
                        <div class="stat-icon bg-purple-100 text-purple-600">
                            <i class="fas fa-chart-pie"></i>
                        </div>
                        <div>
                            <p class="stat-label">Avg Market Share</p>
                            <p class="stat-value" id="statMarket">-</p>
                        </div>
                    </div>
                </div>

                <!-- Charts Row -->
                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
                    <div class="chart-card">
                        <h3 class="chart-title">Market Share Distribution</h3>
                        <canvas id="marketShareChart"></canvas>
                    </div>
                    
                    <div class="chart-card">
                        <h3 class="chart-title">Recent Alerts</h3>
                        <div id="recentAlertsList" class="space-y-3"></div>
                    </div>
                </div>

                <!-- Trends Chart -->
                <div class="chart-card">
                    <h3 class="chart-title">Performance Trends (Last 6 Months)</h3>
                    <canvas id="trendsChart"></canvas>
                </div>

                <!-- Analysis Section -->
                <div class="mt-8">
                    <div class="flex justify-between items-center mb-6">
                        <div>
                            <h3 class="text-2xl font-bold text-gray-800 mb-2">Competitor Analysis</h3>
                            <p class="text-gray-600">AI-powered insights and risk assessment</p>
                        </div>
                        <button id="scrapeBtn" onclick="scrapeAllCompetitors()" class="btn-primary">
                            <i class="fas fa-sync-alt mr-2"></i>Update Data
                        </button>
                    </div>
                    <div id="analysisResults" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <!-- Analysis cards will be populated here -->
                    </div>
                </div>
            </section>

            <!-- Competitors Section -->
            <section id="competitors" class="page-section">
                <div class="mb-8 flex justify-between items-center">
                    <div>
                        <h2 class="text-3xl font-bold text-gray-800 mb-2">Competitor Database</h2>
                        <p class="text-gray-600">Monitor and analyze your competition</p>
                    </div>
                    <button class="btn-primary">
                        <i class="fas fa-plus mr-2"></i>Add Competitor
                    </button>
                </div>

                <!-- Filters -->
                <div class="bg-white rounded-lg shadow-md p-6 mb-6">
                    <div class="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Search</label>
                            <input type="text" id="searchInput" placeholder="Search competitors..." class="form-input">
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Industry</label>
                            <select class="form-input" id="industryFilter">
                                <option value="">All Industries</option>
                                <option value="Software Development">Software Development</option>
                                <option value="Digital Marketing">Digital Marketing</option>
                                <option value="Cloud Services">Cloud Services</option>
                                <option value="E-commerce">E-commerce</option>
                                <option value="Financial Services">Financial Services</option>
                                <option value="Healthcare">Healthcare</option>
                                <option value="Education">Education Technology</option>
                                <option value="Manufacturing">Manufacturing</option>
                                <option value="Retail">Retail</option>
                                <option value="Real Estate">Real Estate</option>
                                <option value="Consulting">Consulting</option>
                                <option value="Telecommunications">Telecommunications</option>
                                <option value="Media & Entertainment">Media & Entertainment</option>
                                <option value="Travel & Hospitality">Travel & Hospitality</option>
                                <option value="Automotive">Automotive</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Market Size</label>
                            <select class="form-input" id="marketSizeFilter">
                                <option value="">All Sizes</option>
                                <option value="enterprise">Enterprise (>$1B)</option>
                                <option value="large">Large ($100M-$1B)</option>
                                <option value="medium">Medium ($10M-$100M)</option>
                                <option value="small">Small (<$10M)</option>
                                <option value="startup">Startup</option>
                            </select>
                        </div>
                        <div>
                            <label class="block text-sm font-medium text-gray-700 mb-2">Status</label>
                            <select class="form-input" id="statusFilter">
                                <option value="">All Status</option>
                                <option value="active">Active</option>
                                <option value="monitoring">Monitoring</option>
                            </select>
                        </div>
                        <div class="flex items-end">
                            <button class="btn-secondary w-full" onclick="applyFilters()">
                                <i class="fas fa-filter mr-2"></i>Apply Filters
                            </button>
                        </div>
                    </div>
                </div>

                <!-- Competitors List -->
                <div id="competitorsList" class="space-y-4"></div>
            </section>

            <!-- Analytics Section -->
            <section id="analytics" class="page-section">
                <div class="mb-8">
                    <h2 class="text-3xl font-bold text-gray-800 mb-2">Analytics & Insights</h2>
                    <p class="text-gray-600">Deep dive into competitive intelligence</p>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div class="chart-card">
                        <h3 class="chart-title">Growth Rate Comparison</h3>
                        <canvas id="growthChart"></canvas>
                    </div>
                    
                    <div class="chart-card">
                        <h3 class="chart-title">Customer Satisfaction Scores</h3>
                        <canvas id="satisfactionChart"></canvas>
                    </div>
                    
                    <div class="chart-card">
                        <h3 class="chart-title">Web Traffic Analysis</h3>
                        <canvas id="trafficChart"></canvas>
                    </div>
                    
                    <div class="chart-card">
                        <h3 class="chart-title">Social Media Presence</h3>
                        <canvas id="socialChart"></canvas>
                    </div>
                </div>
            </section>

            <!-- Alerts Section -->
            <section id="alerts" class="page-section">
                <div class="mb-8">
                    <h2 class="text-3xl font-bold text-gray-800 mb-2">Alert Center</h2>
                    <p class="text-gray-600">Stay updated with competitor activities</p>
                </div>

                <div class="bg-white rounded-lg shadow-md p-6 mb-6">
                    <div class="flex items-center justify-between mb-4">
                        <h3 class="text-lg font-semibold text-gray-800">Alert Settings</h3>
                        <button class="btn-primary">
                            <i class="fas fa-cog mr-2"></i>Configure
                        </button>
                    </div>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <label class="flex items-center space-x-2">
                            <input type="checkbox" checked class="form-checkbox">
                            <span class="text-gray-700">Price Changes</span>
                        </label>
                        <label class="flex items-center space-x-2">
                            <input type="checkbox" checked class="form-checkbox">
                            <span class="text-gray-700">Product Launches</span>
                        </label>
                        <label class="flex items-center space-x-2">
                            <input type="checkbox" checked class="form-checkbox">
                            <span class="text-gray-700">Social Media Spikes</span>
                        </label>
                    </div>
                </div>

                <div id="alertsList" class="space-y-4"></div>
            </section>
        </div>

        <!-- Auth Sections -->
        <section id="login" class="page-section auth-page">
            <div class="absolute inset-0 z-0">
                <img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=2400&q=80" 
                     alt="Business Analytics Dashboard" 
                     class="w-full h-full object-cover">
                <div class="absolute inset-0 bg-gradient-to-br from-blue-900/80 via-blue-800/70 to-purple-900/80"></div>
            </div>
            <div class="relative z-10 h-full flex items-center justify-center py-12 px-4">
                <div class="max-w-md w-full">
                    <div class="text-center mb-8">
                        <div class="inline-block p-4 bg-white/10 rounded-full backdrop-blur-sm mb-4">
                            <i class="fas fa-chart-line text-6xl text-white"></i>
                        </div>
                        <h1 class="text-6xl font-bold text-white mb-3 drop-shadow-lg">Rivanta</h1>
                        <p class="text-2xl text-blue-100 font-medium">Smart Competitor Analysis</p>
                        <p class="text-blue-200 mt-2 text-lg">Gain insights, track competitors, stay ahead</p>
                    </div>
                    <div class="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-8">
                        <h2 class="text-3xl font-bold mb-6 text-center text-gray-800">Welcome Back</h2>
                <div id="loginError" class="text-red-500 text-sm mb-2" style="display:none"></div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input id="loginEmail" type="email" class="form-input mb-3" placeholder="Enter your email" required />
                <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input id="loginPassword" type="password" class="form-input mb-4" placeholder="Enter your password" required />
                <button type="button" class="btn-primary w-full" id="loginBtn">Sign In</button>
                <p class="text-sm text-gray-600 mt-4 text-center">Don't have an account? <a href="#signup" class="text-blue-600 hover:underline font-medium">Sign up</a></p>
                    </div>
                </div>
            </div>
        </section>

        <section id="signup" class="page-section auth-page">
            <div class="absolute inset-0 z-0">
                <img src="https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=2400&q=80" 
                     alt="Business Analytics Dashboard" 
                     class="w-full h-full object-cover">
                <div class="absolute inset-0 bg-gradient-to-br from-purple-900/80 via-blue-800/70 to-blue-900/80"></div>
            </div>
            <div class="relative z-10 h-full flex items-center justify-center py-12 px-4">
                <div class="max-w-md w-full">
                    <div class="text-center mb-8">
                        <div class="inline-block p-4 bg-white/10 rounded-full backdrop-blur-sm mb-4">
                            <i class="fas fa-chart-line text-6xl text-white"></i>
                        </div>
                        <h1 class="text-6xl font-bold text-white mb-3 drop-shadow-lg">Rivanta</h1>
                        <p class="text-2xl text-purple-100 font-medium">Smart Competitor Analysis</p>
                        <p class="text-purple-200 mt-2 text-lg">Join us and start tracking your competition</p>
                    </div>
                    <div class="bg-white/95 backdrop-blur-md rounded-2xl shadow-2xl p-8">
                        <h2 class="text-3xl font-bold mb-6 text-center text-gray-800">Create Your Account</h2>
                <div id="signupError" class="text-red-500 text-sm mb-2" style="display:none"></div>
                <label class="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                <input id="signupName" type="text" class="form-input mb-3" placeholder="Enter your full name" required />
                <label class="block text-sm font-medium text-gray-700 mb-1">Email</label>
                <input id="signupEmail" type="email" class="form-input mb-3" placeholder="Enter your email" required />
                <label class="block text-sm font-medium text-gray-700 mb-1">Password</label>
                <input id="signupPassword" type="password" class="form-input mb-4" placeholder="Create a password" required />
                <button type="button" class="btn-primary w-full" id="signupBtn">Sign Up</button>
                <p class="text-sm text-gray-600 mt-4 text-center">Already have an account? <a href="#login" class="text-blue-600 hover:underline font-medium">Sign in</a></p>
                    </div>
                </div>
            </div>
        </section>

        <!-- Footer -->
        <footer class="bg-gray-800 text-white mt-16 py-8">
            <div class="container mx-auto px-6 text-center">
                <p class="mb-2">© 2024 Rivanta - Smart Competitor Analysis Platform</p>
                <p class="text-gray-400 text-sm">Bachelor Thesis Project - Competitive Intelligence System</p>
            </div>
        </footer>

        <script src="https://cdn.jsdelivr.net/npm/axios@1.6.0/dist/axios.min.js"></script>
        <script src="/static/app.js"></script>
    </body>
    </html>
  `)
})

export default app
