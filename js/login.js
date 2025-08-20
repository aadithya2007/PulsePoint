// Base API URL - update this to your backend server address


document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');
    const errorMessage = document.getElementById('error-message');
    
    // Check if already logged in
    if (localStorage.getItem('token')) {
        window.location.href = 'index.html';
        return;
    }
    
    loginForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;
        
        // Clear previous error
        if (errorMessage) errorMessage.textContent = '';
        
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
            // Store token
            localStorage.setItem('token', data.access);
            if (data.refresh) {
                localStorage.setItem('refreshToken', data.refresh);
            }
            
            // Redirect to dashboard
            window.location.href = 'index.html';
        })
        .catch(error => {
            console.error('Login error:', error);
            if (errorMessage) {
                errorMessage.textContent = 'Invalid username or password';
            } else {
                alert('Invalid username or password');
            }
        });
    });
});