// Base API URL - update this to your backend server address


document.addEventListener('DOMContentLoaded', function() {
    const signupForm = document.getElementById('signupForm');
    const errorMessage = document.getElementById('error-message');
    
    // Check if already logged in
    if (localStorage.getItem('token')) {
        window.location.href = 'index.html';
        return;
    }
    
    signupForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const username = document.getElementById('username').value;
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        // Clear previous error
        if (errorMessage) errorMessage.textContent = '';
        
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
                    throw new Error(data.message || 'Registration failed');
                });
            }
            return response.json();
        })
        .then(data => {
            // Store token if provided in response
            if (data.token) {
                localStorage.setItem('token', data.token);
                localStorage.setItem('user', JSON.stringify(data.user || {username}));
                window.location.href = 'index.html';
            } else {
                // If no token, redirect to login
                window.location.href = 'login.html?registered=true';
            }
        })
        .catch(error => {
            console.error('Signup error:', error);
            if (errorMessage) {
                errorMessage.textContent = error.message || 'Registration failed. Please try again.';
            } else {
                alert('Registration failed. Please try again.');
            }
        });
    });
});