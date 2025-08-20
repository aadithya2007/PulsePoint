// Base API URL - update this to your backend server address
// REMOVE this line if API_BASE_URL is already declared elsewhere
// const API_BASE_URL = 'http://localhost:8000/api';

document.addEventListener('DOMContentLoaded', function() {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '../login.html';
        return;
    }
    
    // Initialize UI elements
    const activeGoalsCount = document.getElementById('active-goals-count');
    const completedGoalsCount = document.getElementById('completed-goals-count');
    const totalWorkouts = document.getElementById('total-workouts');
    const workoutsThisWeek = document.getElementById('workouts-this-week');
    const goalProgressList = document.getElementById('goal-progress-list');
    const recentWorkouts = document.getElementById('recent-workouts');
    
    // Load all data
    loadStats();
    loadGoalProgress();
    loadRecentWorkouts();
    
    // Functions to load data
    function loadStats() {
        // Fetch goals
        fetch(`${API_BASE_URL}/goals/`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        .then(response => {
            if (handleAuthError(response)) return Promise.reject('Unauthorized');
            return response.json();
        })
        .then(data => {
            const goals = normalizeApiArray(data);
            const activeGoals = goals.filter(goal => goal.status !== 'completed');
            const completedGoals = goals.filter(goal => goal.status === 'completed');
            document.getElementById('active-goals-count').textContent = activeGoals.length;
            document.getElementById('completed-goals-count').textContent = completedGoals.length;
        })
        .catch(error => {
            document.getElementById('active-goals-count').textContent = '!';
            document.getElementById('completed-goals-count').textContent = '!';
        });

        // Fetch workouts
        fetch(`${API_BASE_URL}/workouts/`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        .then(response => {
            if (handleAuthError(response)) return Promise.reject('Unauthorized');
            return response.json();
        })
        .then(data => {
            const workouts = normalizeApiArray(data);
            document.getElementById('total-workouts').textContent = workouts.length;
            // Calculate workouts this week
            const today = new Date();
            const startOfWeek = new Date(today);
            startOfWeek.setDate(today.getDate() - today.getDay());
            startOfWeek.setHours(0, 0, 0, 0);
            const thisWeekWorkouts = workouts.filter(workout => {
                const workoutDate = new Date(workout.date);
                return workoutDate >= startOfWeek;
            });
            document.getElementById('workouts-this-week').textContent = thisWeekWorkouts.length;
        })
        .catch(error => {
            document.getElementById('total-workouts').textContent = '!';
            document.getElementById('workouts-this-week').textContent = '!';
        });
    }
    
    function loadGoalProgress() {
        // Show loading indicator
        goalProgressList.innerHTML = '<div class="loading">Loading progress data...</div>';
        
        // Fetch active goals
        fetch(`${API_BASE_URL}/goals/?completed=false`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        .then(response => {
            if (handleAuthError(response)) return Promise.reject('Unauthorized');
            return response.json();
        })
        .then(goals => {
            goals = normalizeApiArray(goals);
            if (goals.length === 0) {
                goalProgressList.innerHTML = '<div class="loading">No active goals found</div>';
                return;
            }
            
            goalProgressList.innerHTML = '';
            goals.forEach(goal => {
                const progressCard = createGoalProgressCard(goal);
                goalProgressList.appendChild(progressCard);
            });
        })
        .catch(error => {
            console.error('Error loading goal progress:', error);
            goalProgressList.innerHTML = '<div class="error-message">Failed to load goal progress</div>';
        });
    }
    
    function loadRecentWorkouts() {
        // Show loading indicator
        recentWorkouts.innerHTML = '<div class="loading">Loading recent workouts...</div>';
        
        // Fetch recent workouts (limit to 5)
        fetch(`${API_BASE_URL}/workouts/`, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        .then(response => {
            if (handleAuthError(response)) return Promise.reject('Unauthorized');
            return response.json();
        })
        .then(workouts => {
            workouts = normalizeApiArray(workouts);
            if (workouts.length === 0) {
                recentWorkouts.innerHTML = '<div class="loading">No workouts found</div>';
                return;
            }
            
            // Sort by date (newest first) and limit to 5
            workouts.sort((a, b) => new Date(b.date) - new Date(a.date));
            const recentWorkoutsData = workouts.slice(0, 5);
            
            recentWorkouts.innerHTML = '';
            recentWorkoutsData.forEach(workout => {
                const workoutCard = createWorkoutCard(workout);
                recentWorkouts.appendChild(workoutCard);
            });
        })
        .catch(error => {
            console.error('Error loading recent workouts:', error);
            recentWorkouts.innerHTML = '<div class="error-message">Failed to load recent workouts</div>';
        });
    }
    
    function createGoalProgressCard(goal) {
        const card = document.createElement('div');
        card.className = 'progress-card';
        card.setAttribute('data-goal-id', goal.id);
    
        // Calculate progress percentage
        const progressPercent = Math.min(100, (goal.current_value / goal.target_value) * 100);
    
        // Format target date
        const targetDate = new Date(goal.deadline).toLocaleDateString();
    
        // Calculate days remaining
        const today = new Date();
        const targetDateObj = new Date(goal.deadline);
        const daysRemaining = Math.ceil((targetDateObj - today) / (1000 * 60 * 60 * 24));
    
        card.innerHTML = `
            <h4>${goal.title}</h4>
            <div class="goal-progress-bar">
                <div class="goal-progress-fill" style="width: ${progressPercent}%"></div>
            </div>
            <div class="goal-details">
                <p>Progress: ${goal.current_value} / ${goal.target_value} (${Math.round(progressPercent)}%)</p>
                <p>Target Date: ${targetDate}</p>
                <p>Days Remaining: ${daysRemaining > 0 ? daysRemaining : 'Overdue'}</p>
            </div>
            <button class="btn btn-primary update-progress-btn">Update Progress</button>
        `;
    
        // Add event listener to update button
        card.querySelector('.update-progress-btn').addEventListener('click', function() {
            const newProgress = prompt('Enter new progress value:', goal.current_value);
            if (newProgress !== null) {
                updateGoalProgress(goal.id, parseFloat(newProgress));
            }
        });
    
        return card;
    }
    
    function createWorkoutCard(workout) {
        const card = document.createElement('div');
        card.className = 'workout-card';
        
        // Format date
        const workoutDate = new Date(workout.date).toLocaleDateString();
        
        card.innerHTML = `
            <h4>${workout.name}</h4>
            <div class="workout-details">
                <p><strong>Type:</strong> ${workout.type}</p>
                <p><strong>Weight:</strong> ${workout.weight} kg</p>
                <p><strong>Sets:</strong> ${workout.sets}</p>
                <p><strong>Reps:</strong> ${workout.reps}</p>
                <p><strong>Day:</strong> ${workout.day}</p>
                <p><strong>Date:</strong> ${workoutDate}</p>
            </div>
        `;
        
        return card;
    }
    
    function updateGoalProgress(goalId, newProgress) {
        fetch(`${API_BASE_URL}/goals/${goalId}/`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({ 
                current_progress: newProgress,
                // If progress meets or exceeds target, mark as completed
                completed: newProgress >= parseFloat(document.querySelector(`[data-goal-id="${goalId}"] .goal-details`).textContent.match(/\d+(\.\d+)? \/ (\d+(\.\d+)?)/)[2])
            })
        })
        .then(response => {
            if (!response.ok) {
                throw new Error('Failed to update goal progress');
            }
            return response.json();
        })
        .then(data => {
            // Reload all data to reflect changes
            loadStats();
            loadGoalProgress();
            alert('Progress updated successfully!');
        })
        .catch(error => {
            console.error('Error updating goal progress:', error);
            alert('Failed to update progress. Please try again.');
        });
    }
    
    function handleAuthError(response) {
        if (response.status === 401) {
            localStorage.removeItem('token');
            window.location.href = '../login.html';
            return true;
        }
        return false;
    }
    
    function normalizeApiArray(data) {
        if (Array.isArray(data)) return data;
        if (data && Array.isArray(data.results)) return data.results;
        return [];
    }
});
