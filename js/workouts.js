// Base API URL - update this to your backend server address

document.addEventListener('DOMContentLoaded', function() {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '../login.html';
        return;
    }
    
    // Initialize UI elements
    const addWorkoutBtn = document.getElementById('add-workout-btn');
    const workoutModal = document.getElementById('workout-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const cancelWorkoutBtn = document.getElementById('cancel-workout');
    const workoutForm = document.getElementById('workout-form');
    const workoutsList = document.getElementById('workouts-list');
    const filterType = document.getElementById('filter-type');
    const filterDay = document.getElementById('filter-day');
    const successToast = document.getElementById('success-toast');
    const modalTitle = document.getElementById('modal-title');
    const workoutIdInput = document.getElementById('workout-id');
    
    // Set this to 'Bearer' or 'Token' depending on your backend
    const AUTH_SCHEME = 'Bearer'; // Change to 'Token' if your backend expects 'Token <token>'

    // Load workouts on page load
    loadWorkouts();
    
    // Modal event listeners
    addWorkoutBtn.addEventListener('click', function() {
        // Reset form and prepare for new workout
        workoutForm.reset();
        modalTitle.textContent = 'Log New Workout';
        workoutIdInput.value = '';
        
        // Show modal
        workoutModal.classList.remove('hidden');
        workoutModal.style.display = 'flex';
    });
    
    closeModalBtn.addEventListener('click', function() {
        workoutModal.classList.add('hidden');
        workoutModal.style.display = 'none';
    });
    
    cancelWorkoutBtn.addEventListener('click', function() {
        workoutModal.classList.add('hidden');
        workoutModal.style.display = 'none';
    });
    
    // Close modal when clicking outside of it
    window.addEventListener('click', function(event) {
        if (event.target === workoutModal) {
            workoutModal.classList.add('hidden');
            workoutModal.style.display = 'none';
        }
    });
    
    // Form submission
    workoutForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const workoutData = {
            name: document.getElementById('name').value,
            weight: parseFloat(document.getElementById('weight').value),
            sets: parseInt(document.getElementById('sets').value),
            reps: parseInt(document.getElementById('reps').value),
            day: document.getElementById('day').value,
            type: document.getElementById('type').value,
            date: new Date().toISOString().split('T')[0] // Add today's date
        };
        
        const workoutId = workoutIdInput.value;
        
        if (workoutId) {
            // Update existing workout
            updateWorkout(workoutId, workoutData);
        } else {
            // Create new workout
            createWorkout(workoutData);
        }
    });
    
    // Filter event listeners
    filterType.addEventListener('change', loadWorkouts);
    filterDay.addEventListener('change', loadWorkouts);
    
    // Show success toast function
    function showSuccessToast(message) {
        const toastMessage = document.querySelector('.toast-message');
        toastMessage.textContent = message;
        
        successToast.classList.remove('hidden');
        
        // Hide toast after 3 seconds
        setTimeout(() => {
            successToast.classList.add('hidden');
        }, 3000);
    }
    
    // Functions to handle workouts
    function loadWorkouts() {
        // Get filter values
        const typeFilter = filterType.value;
        const dayFilter = filterDay.value;
        
        // Show loading indicator
        workoutsList.innerHTML = '<div class="loading">Loading workouts...</div>';
        
        // Build query string for filters
        let queryString = '';
        if (typeFilter !== 'all') {
            queryString += `type=${typeFilter}`;
        }
        if (dayFilter !== 'all') {
            if (queryString) queryString += '&';
            queryString += `day=${dayFilter}`;
        }
        
        const url = `${API_BASE_URL}/workouts/${queryString ? '?' + queryString : ''}`;
        
        fetch(url, {
            headers: {
                'Authorization': `${AUTH_SCHEME} ${token}`
            }
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(workouts => {
            if (workouts.length === 0) {
                workoutsList.innerHTML = '<div class="no-data">No workouts found</div>';
                return;
            }
            
            // Group workouts by day
            const workoutsByDay = {};
            workouts.forEach(workout => {
                if (!workoutsByDay[workout.day]) {
                    workoutsByDay[workout.day] = [];
                }
                workoutsByDay[workout.day].push(workout);
            });
            
            // Clear the list
            workoutsList.innerHTML = '';
            
            // Create a section for each day with workouts
            const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
            
            days.forEach(day => {
                if (workoutsByDay[day] && workoutsByDay[day].length > 0) {
                    // Create day section
                    const daySection = document.createElement('div');
                    daySection.className = 'day-section';
                    daySection.id = `day-${day.toLowerCase()}`;
                    
                    // Create day header
                    const dayHeader = document.createElement('h3');
                    dayHeader.className = 'day-header';
                    dayHeader.textContent = day;
                    daySection.appendChild(dayHeader);
                    
                    // Create workouts container for this day
                    const dayWorkouts = document.createElement('div');
                    dayWorkouts.className = 'day-workouts';
                    
                    // Add each workout card
                    workoutsByDay[day].forEach(workout => {
                        const workoutCard = createWorkoutCard(workout);
                        dayWorkouts.appendChild(workoutCard);
                    });
                    
                    daySection.appendChild(dayWorkouts);
                    workoutsList.appendChild(daySection);
                }
            });
            
            // If a day filter is active, scroll to that day section
            if (dayFilter !== 'all') {
                const daySectionElement = document.getElementById(`day-${dayFilter.toLowerCase()}`);
                if (daySectionElement) {
                    daySectionElement.scrollIntoView({ behavior: 'smooth' });
                }
            }
        })
        .catch(error => {
            console.error('Error loading workouts:', error);
            workoutsList.innerHTML = '<div class="error-message">Failed to load workouts</div>';
        });
    }
    
    function createWorkoutCard(workout) {
        const card = document.createElement('div');
        card.className = 'workout-card';
        card.setAttribute('data-id', workout.id);
        
        card.innerHTML = `
            <h4>${workout.name}</h4>
            <div class="workout-details">
                <p><strong>Type:</strong> ${workout.type}</p>
                <p><strong>Weight:</strong> ${workout.weight} kg</p>
                <p><strong>Sets:</strong> ${workout.sets}</p>
                <p><strong>Reps:</strong> ${workout.reps}</p>
            </div>
            <div class="workout-actions">
                <button class="btn btn-edit">Edit</button>
                <button class="btn btn-delete">Delete</button>
            </div>
        `;
        
        // Add event listeners to buttons
        card.querySelector('.btn-edit').addEventListener('click', function() {
            editWorkout(workout);
        });
        
        card.querySelector('.btn-delete').addEventListener('click', function() {
            deleteWorkout(workout.id);
        });
        
        return card;
    }
    
    function editWorkout(workout) {
        // Fill form with workout data
        document.getElementById('name').value = workout.name;
        document.getElementById('type').value = workout.type;
        document.getElementById('day').value = workout.day;
        document.getElementById('weight').value = workout.weight;
        document.getElementById('sets').value = workout.sets;
        document.getElementById('reps').value = workout.reps;
        workoutIdInput.value = workout.id;
        
        // Update modal title
        modalTitle.textContent = 'Edit Workout';
        
        // Show modal
        workoutModal.classList.remove('hidden');
        workoutModal.style.display = 'flex';
    }
    
    function createWorkout(workoutData) {
        fetch(`${API_BASE_URL}/workouts/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `${AUTH_SCHEME} ${token}`
            },
            body: JSON.stringify(workoutData)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            // Hide modal
            workoutModal.classList.add('hidden');
            workoutModal.style.display = 'none';
            
            // Set the day filter to show the day of the new workout
            filterDay.value = workoutData.day;
            
            // Reload workouts with the day filter applied
            loadWorkouts();
            
            // Show success toast
            showSuccessToast('Workout added successfully!');
            
            // Scroll to the day section after a short delay
            setTimeout(() => {
                const daySectionElement = document.getElementById(`day-${workoutData.day.toLowerCase()}`);
                if (daySectionElement) {
                    daySectionElement.scrollIntoView({ behavior: 'smooth' });
                }
            }, 300);
        })
        .catch(error => {
            console.error('Error creating workout:', error);
            alert('Failed to add workout. Please try again.');
        });
    }
    
    function updateWorkout(id, workoutData) {
        fetch(`${API_BASE_URL}/workouts/${id}/`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `${AUTH_SCHEME} ${token}`
            },
            body: JSON.stringify(workoutData)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            // Hide modal
            workoutModal.classList.add('hidden');
            workoutModal.style.display = 'none';
            
            // Set the day filter to show the day of the updated workout
            filterDay.value = workoutData.day;
            
            // Reload workouts
            loadWorkouts();
            
            // Show success toast
            showSuccessToast('Workout updated successfully!');
            
            // Scroll to the day section after a short delay
            setTimeout(() => {
                const daySectionElement = document.getElementById(`day-${workoutData.day.toLowerCase()}`);
                if (daySectionElement) {
                    daySectionElement.scrollIntoView({ behavior: 'smooth' });
                }
            }, 300);
        })
        .catch(error => {
            console.error('Error updating workout:', error);
            alert('Failed to update workout. Please try again.');
        });
    }
    
    function deleteWorkout(id) {
        if (!confirm('Are you sure you want to delete this workout?')) {
            return;
        }
        
        fetch(`${API_BASE_URL}/workouts/${id}/`, {
            method: 'DELETE',
            headers: {
                'Authorization': `${AUTH_SCHEME} ${token}`
            }
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            
            // Reload workouts
            loadWorkouts();
            
            // Show success toast
            showSuccessToast('Workout deleted successfully!');
        })
        .catch(error => {
            console.error('Error deleting workout:', error);
            alert('Failed to delete workout. Please try again.');
        });
    }
});
