// Base API URL - update this to your backend server address

// Check if user is logged in
function checkAuth() {
    const token = localStorage.getItem('token');
    if (!token) {
        // Redirect to login page if not on login or signup page
        const currentPage = window.location.pathname.split('/').pop();
        if (currentPage !== 'login.html' && currentPage !== 'signup.html' && currentPage !== 'index.html') {
            window.location.href = '../login.html';
        }
    }
    
    // Update navigation based on auth status
    updateNavigation();
}

// Add authorization header to fetch requests
function getAuthHeader() {
    const token = localStorage.getItem('token');
    return {
        'Authorization': `Bearer ${token}`
    };
}

// Update navigation based on authentication status
function updateNavigation() {
    const token = localStorage.getItem('token');
    const isLoggedIn = !!token;
    
    // Get all navigation elements that might need updating
    const navElements = document.querySelectorAll('header nav ul');
    
    navElements.forEach(nav => {
        // Find or create logout link
        let logoutLink = nav.querySelector('#logout-link');
        
        if (isLoggedIn) {
            // User is logged in - show logout and profile
            // Remove login/signup links if they exist
            const loginLinks = nav.querySelectorAll('.auth-link');
            loginLinks.forEach(link => link.remove());
            
            // Add logout link if it doesn't exist
            if (!logoutLink) {
                logoutLink = document.createElement('li');
                logoutLink.id = 'logout-link';
                logoutLink.innerHTML = `
                    <a href="#" class="btn btn-logout">
                        <span class="profile-icon">👤</span> Logout
                    </a>
                `;
                nav.appendChild(logoutLink);
                
                // Add event listener to logout link
                logoutLink.querySelector('a').addEventListener('click', function(e) {
                    e.preventDefault();
                    localStorage.removeItem('token');
                    localStorage.removeItem('refreshToken');
                    window.location.href = window.location.pathname.includes('/pages/') ? '../index.html' : 'index.html';
                });
            }
        } else {
            // User is not logged in - show login/signup links
            // Remove logout link if it exists
            if (logoutLink) {
                logoutLink.remove();
            }
            
            // Check if we're in the main directory or pages subdirectory
            const isInPagesDir = window.location.pathname.includes('/pages/');
            const loginPath = isInPagesDir ? '../login.html' : 'login.html';
            const signupPath = isInPagesDir ? '../signup.html' : 'signup.html';
            
            // Add login/signup links if they don't exist
            if (!nav.querySelector('.auth-link')) {
                const authLinks = document.createElement('li');
                authLinks.className = 'auth-link';
                authLinks.innerHTML = `
                    <a href="${loginPath}" class="btn btn-login">Login</a>
                `;
                nav.appendChild(authLinks);
                
                const signupLink = document.createElement('li');
                signupLink.className = 'auth-link';
                signupLink.innerHTML = `
                    <a href="${signupPath}" class="btn btn-signup">Sign Up</a>
                `;
                nav.appendChild(signupLink);
            }
        }
    });
}

// Run auth check when DOM is loaded
document.addEventListener('DOMContentLoaded', function() {
    checkAuth();
    
    // Login form handler
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const password = document.getElementById('password').value;
            const errorMessage = document.getElementById('error-message');
            
            fetch(`${API_BASE_URL}/login/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, password })
            })
            .then(response => {
                if (!response.ok) {
                    throw new Error('Login failed');
                }
                return response.json();
            })
            .then(data => {
                localStorage.setItem('token', data.access);
                if (data.refresh) {
                    localStorage.setItem('refreshToken', data.refresh);
                }
                window.location.href = 'index.html';
            })
            .catch(error => {
                errorMessage.textContent = 'Invalid username or password';
                console.error('Error:', error);
            });
        });
    }
    
    // Signup form handler
    const signupForm = document.getElementById('signup-form');
    if (signupForm) {
        signupForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            const username = document.getElementById('username').value;
            const email = document.getElementById('email').value;
            const password = document.getElementById('password').value;
            const errorMessage = document.getElementById('error-message');
            
            fetch(`${API_BASE_URL}/signup/`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ username, email, password })
            })
            .then(response => {
                if (!response.ok) {
                    return response.json().then(data => {
                        throw new Error(Object.values(data).flat().join(' '));
                    });
                }
                return response.json();
            })
            .then(data => {
                // Auto login after signup
                return fetch(`${API_BASE_URL}/login/`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json'
                    },
                    body: JSON.stringify({ username, password })
                });
            })
            .then(response => response.json())
            .then(data => {
                localStorage.setItem('token', data.access);
                if (data.refresh) {
                    localStorage.setItem('refreshToken', data.refresh);
                }
                window.location.href = 'pages/workouts.html';
            })
            .catch(error => {
                errorMessage.textContent = error.message || 'Signup failed';
                console.error('Error:', error);
            });
        });
    }
    
    // Logout handler
    const logoutLink = document.getElementById('logout-link');
    if (logoutLink) {
        logoutLink.querySelector('a').addEventListener('click', function(e) {
            e.preventDefault();
            localStorage.removeItem('token');
            localStorage.removeItem('refreshToken');
            window.location.href = '../index.html';
        });
    }
    
    // Update home page stats if user is logged in
    if (window.location.pathname.includes('index.html') || window.location.pathname.endsWith('/pp/')) {
        const token = localStorage.getItem('token');
        if (token) {
            fetchHomeStats();
        }
    }
});

// Fetch home page stats
function fetchHomeStats() {
    const token = localStorage.getItem('token');
    if (!token) return;
    
    // Fetch active goals count
    fetch(`${API_BASE_URL}/goals/?completed=false`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => response.json())
    .then(data => {
        const activeGoalsElement = document.getElementById('active-goals');
        if (activeGoalsElement) {
            activeGoalsElement.textContent = data.length;
        }
    })
    .catch(error => console.error('Error fetching goals:', error));
    
    // Fetch workouts count
    fetch(`${API_BASE_URL}/workouts/`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => response.json())
    .then(data => {
        const workoutsLoggedElement = document.getElementById('workouts-logged');
        if (workoutsLoggedElement) {
            workoutsLoggedElement.textContent = data.length;
        }
    })
    .catch(error => console.error('Error fetching workouts:', error));
}