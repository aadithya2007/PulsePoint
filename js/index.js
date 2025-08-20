// Add this at the top of the file if it's not already there
const token = localStorage.getItem('token');

function fetchUserStats() {
    const activeGoalsElement = document.getElementById('active-goals');
    const workoutsLoggedElement = document.getElementById('workouts-logged');
    
    if (!activeGoalsElement || !workoutsLoggedElement) return;
    
    // Fetch active goals count
    fetch(`${API_BASE_URL}/goals/?completed=false`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => response.json())
    .then(data => {
        activeGoalsElement.textContent = data.length || 0;
    })
    .catch(error => {
        console.error('Error fetching active goals:', error);
        activeGoalsElement.textContent = 0;
    });
    
    // Fetch workouts count
    fetch(`${API_BASE_URL}/workouts/`, {
        headers: {
            'Authorization': `Bearer ${token}`
        }
    })
    .then(response => response.json())
    .then(data => {
        workoutsLoggedElement.textContent = data.length || 0;
    })
    .catch(error => {
        console.error('Error fetching workouts count:', error);
        workoutsLoggedElement.textContent = 0;
    });
}

// Update the Get Started button based on authentication
function updateGetStartedButton() {
    const getStartedBtn = document.getElementById('get-started-btn');
    if (!getStartedBtn) return;
    
    // If user is logged in, direct to workouts page
    // If not logged in, keep the signup page as destination
    if (token) {
        getStartedBtn.href = 'pages/workouts.html';
    } else {
        getStartedBtn.href = 'signup.html';
    }
}

// Call the function when the page loads
document.addEventListener('DOMContentLoaded', function() {
    // Check if user is logged in
    if (token) {
        fetchUserStats();
        updateGetStartedButton();
    } else {
        updateGetStartedButton();
    }
});