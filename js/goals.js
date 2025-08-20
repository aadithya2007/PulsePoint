// Check if API_BASE_URL is already defined


document.addEventListener('DOMContentLoaded', function() {
    // Check if user is authenticated
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '../login.html';
        return;
    }
    
    // Initialize UI elements
    const addGoalBtn = document.getElementById('add-goal-btn');
    const goalModal = document.getElementById('goal-modal');
    const closeModalBtn = document.getElementById('close-modal');
    const cancelGoalBtn = document.getElementById('cancel-goal');
    const goalForm = document.getElementById('goal-form');
    const goalsList = document.getElementById('goals-list');
    const filterCategory = document.getElementById('filter-type');
    const filterStatus = document.getElementById('filter-status');
    const successToast = document.getElementById('success-toast');
    const modalTitle = document.getElementById('modal-title');
    const goalIdInput = document.getElementById('goal-id');
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');
    
    // Set up tabs
    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            // Remove active class from all buttons
            tabButtons.forEach(btn => btn.classList.remove('active'));
            
            // Add active class to clicked button
            this.classList.add('active');
            
            // Hide all tab contents
            tabContents.forEach(content => content.classList.add('hidden'));
            
            // Show the corresponding tab content
            const tabId = this.getAttribute('data-tab');
            document.getElementById(tabId).classList.remove('hidden');
            
            // Set filters based on tab
            if (tabId === 'all-goals') {
                filterStatus.value = 'all';
            } else if (tabId === 'active-goals') {
                filterStatus.value = 'in_progress';
            } else if (tabId === 'completed-goals') {
                filterStatus.value = 'completed';
            }
            
            // Load goals for the active tab
            loadGoals();
        });
    });
    
    // Load goals on page load
    loadGoals();
    
    // Modal event listeners
    addGoalBtn.addEventListener('click', function() {
        console.log('Add Goal button clicked');
        
        // Reset form and prepare for new goal
        goalForm.reset();
        modalTitle.textContent = 'Create New Goal';
        goalIdInput.value = '';
        
        // Show modal
        goalModal.classList.remove('hidden');
        goalModal.style.display = 'flex';
        
        console.log('Modal hidden class removed:', !goalModal.classList.contains('hidden'));
        console.log('Modal display style:', goalModal.style.display);
    });
    
    closeModalBtn.addEventListener('click', function() {
        goalModal.classList.add('hidden');
        goalModal.style.display = 'none';
    });
    
    cancelGoalBtn.addEventListener('click', function() {
        goalModal.classList.add('hidden');
        goalModal.style.display = 'none';
    });
    
    // Close modal when clicking outside of it
    window.addEventListener('click', function(event) {
        if (event.target === goalModal) {
            goalModal.classList.add('hidden');
            goalModal.style.display = 'none';
        }
    });
    
    // Form submission
    goalForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const goalData = {
            title: document.getElementById('title').value,
            description: document.getElementById('description').value,
            target_value: parseFloat(document.getElementById('target-value').value),
            current_value: parseFloat(document.getElementById('current-value').value),
            unit: document.getElementById('unit').value,
            category: document.getElementById('category').value,
            deadline: document.getElementById('deadline').value,
            status: document.getElementById('status').value
        };
        
        const goalId = goalIdInput.value;
        
        if (goalId) {
            // Update existing goal
            updateGoal(goalId, goalData);
        } else {
            // Create new goal
            createGoal(goalData);
        }
    });
    
    // Filter event listeners
    filterCategory.addEventListener('change', loadGoals);
    filterStatus.addEventListener('change', loadGoals);
    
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
    
    // Functions to handle goals
    function loadGoals() {
        const categoryFilter = filterCategory.value;
        const statusFilter = filterStatus.value;
    
        let queryString = '';
        if (categoryFilter !== 'all') {
            queryString += `category=${categoryFilter}`;
        }
        if (statusFilter !== 'all') {
            if (queryString) queryString += '&';
            queryString += `status=${statusFilter}`;
        }
    
        const url = `${API_BASE_URL}/goals/${queryString ? '?' + queryString : ''}`;
    
        // Find the currently visible tab-content and its .goals-list
        const activeTab = document.querySelector('.tab-content:not(.hidden)');
        const goalsList = activeTab.querySelector('.goals-list');
    
        fetch(url, {
            headers: {
                'Authorization': `Bearer ${token}`
            }
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(goals => {
            if (goals.length === 0) {
                goalsList.innerHTML = '<div class="no-data">No goals found</div>';
                return;
            }
            
            // Clear the list
            goalsList.innerHTML = '';
            
            // Add each goal card
            goals.forEach(goal => {
                const goalCard = createGoalCard(goal);
                goalsList.appendChild(goalCard);
            });
        })
        .catch(error => {
            console.error('Error loading goals:', error);
            goalsList.innerHTML = `<div class="error-message">Failed to load goals. Please check your connection or try again later.<br>${error.message}</div>`;
        });
    }
    
    function createGoalCard(goal) {
        const card = document.createElement('div');
        card.className = 'goal-card';
        card.setAttribute('data-id', goal.id);
        
        // Calculate progress percentage
        const progressPercent = Math.min(100, Math.round((goal.current_value / goal.target_value) * 100));
        
        card.innerHTML = `
            <h4>${goal.title}</h4>
            <p>${goal.description}</p>
            <div class="goal-progress-bar">
                <div class="goal-progress-fill" style="width: ${progressPercent}%"></div>
            </div>
            <p class="goal-progress-text">${progressPercent}% Complete</p>
            <div class="goal-details">
                <p><strong>Target:</strong> ${goal.target_value} ${goal.unit}</p>
                <p><strong>Current:</strong> ${goal.current_value} ${goal.unit}</p>
                <p><strong>Category:</strong> ${goal.category}</p>
                <p><strong>Deadline:</strong> ${new Date(goal.deadline).toLocaleDateString()}</p>
                <p><strong>Status:</strong> ${goal.status.replace('_', ' ')}</p>
            </div>
            <div class="goal-actions">
                <button class="btn btn-edit">Edit</button>
                <button class="btn btn-delete">Delete</button>
                ${goal.status !== 'completed' ? '<button class="btn btn-complete">Mark Complete</button>' : ''}
                ${goal.status !== 'completed' ? '<button class="btn btn-update">Update Progress</button>' : ''}
            </div>
        `;
        
        // Add event listeners to buttons
        card.querySelector('.btn-edit').addEventListener('click', function() {
            editGoal(goal);
        });
        
        card.querySelector('.btn-delete').addEventListener('click', function() {
            deleteGoal(goal.id);
        });
        
        if (goal.status !== 'completed') {
            card.querySelector('.btn-complete').addEventListener('click', function() {
                completeGoal(goal.id);
            });
            
            card.querySelector('.btn-update').addEventListener('click', function() {
                updateProgress(goal);
            });
        }
        
        return card;
    }
    
    function editGoal(goal) {
        // Fill form with goal data
        document.getElementById('title').value = goal.title;
        document.getElementById('description').value = goal.description;
        document.getElementById('target-value').value = goal.target_value;
        document.getElementById('current-value').value = goal.current_value;
        document.getElementById('unit').value = goal.unit;
        document.getElementById('category').value = goal.category;
        document.getElementById('deadline').value = goal.deadline.split('T')[0];
        document.getElementById('status').value = goal.status;
        goalIdInput.value = goal.id;
        
        // Update modal title
        modalTitle.textContent = 'Edit Goal';
        
        // Show modal
        goalModal.classList.remove('hidden');
        goalModal.style.display = 'flex';
    }
    
    function updateProgress(goal) {
        // Create a simple modal for updating progress
        const updateModal = document.createElement('div');
        updateModal.className = 'modal';
        updateModal.style.display = 'flex';
        
        updateModal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h3>Update Progress</h3>
                    <span class="close-modal">&times;</span>
                </div>
                <form id="progress-form">
                    <div class="form-group">
                        <label for="progress-value">Current Value (${goal.unit})</label>
                        <input type="number" id="progress-value" value="${goal.current_value}" step="0.01" min="0" required>
                    </div>
                    <div class="form-actions">
                        <button type="submit" class="btn btn-primary">Update</button>
                        <button type="button" class="btn btn-secondary cancel-update">Cancel</button>
                    </div>
                </form>
            </div>
        `;
        
        document.body.appendChild(updateModal);
        
        // Add event listeners
        updateModal.querySelector('.close-modal').addEventListener('click', function() {
            document.body.removeChild(updateModal);
        });
        
        updateModal.querySelector('.cancel-update').addEventListener('click', function() {
            document.body.removeChild(updateModal);
        });
        
        updateModal.querySelector('#progress-form').addEventListener('submit', function(e) {
            e.preventDefault();
            
            const newValue = parseFloat(document.getElementById('progress-value').value);
            
            // Update the goal with new progress
            const updatedGoal = {
                ...goal,
                current_value: newValue
            };
            
            // If current value >= target value, mark as completed
            if (newValue >= goal.target_value) {
                updatedGoal.status = 'completed';
            }
            
            updateGoal(goal.id, updatedGoal);
            
            // Remove the modal
            document.body.removeChild(updateModal);
        });
        
        // Close modal when clicking outside of it
        updateModal.addEventListener('click', function(event) {
            if (event.target === updateModal) {
                document.body.removeChild(updateModal);
            }
        });
    }
    
    // Set this to 'Bearer' or 'Token' depending on your backend
    const AUTH_SCHEME = 'Bearer'; // Change to 'Token' if your backend expects 'Token <token>'

    function createGoal(goalData) {
        fetch(`${API_BASE_URL}/goals/`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `${AUTH_SCHEME} ${token}`
            },
            body: JSON.stringify(goalData)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            // Hide modal
            goalModal.classList.add('hidden');
            goalModal.style.display = 'none';
            
            // Reload goals
            loadGoals();
            
            // Show success toast
            showSuccessToast('Goal created successfully!');
        })
        .catch(error => {
            console.error('Error creating goal:', error);
            alert('Failed to create goal. Please try again.');
        });
    }
    
    function updateGoal(id, goalData) {
        fetch(`${API_BASE_URL}/goals/${id}/`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `${AUTH_SCHEME} ${token}`
            },
            body: JSON.stringify(goalData)
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            // Hide modal
            goalModal.classList.add('hidden');
            goalModal.style.display = 'none';
            
            // Reload goals
            loadGoals();
            
            // Show success toast
            showSuccessToast('Goal updated successfully!');
        })
        .catch(error => {
            console.error('Error updating goal:', error);
            alert('Failed to update goal. Please try again.');
        });
    }
    
    function completeGoal(id) {
        fetch(`${API_BASE_URL}/goals/${id}/`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `${AUTH_SCHEME} ${token}`
            },
            body: JSON.stringify({
                status: 'completed'
            })
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            return response.json();
        })
        .then(data => {
            // Reload goals
            loadGoals();
            
            // Show success toast
            showSuccessToast('Goal marked as complete!');
        })
        .catch(error => {
            console.error('Error completing goal:', error);
            alert('Failed to complete goal. Please try again.');
        });
    }
    
    function deleteGoal(id) {
        if (!confirm('Are you sure you want to delete this goal?')) {
            return;
        }
        
        fetch(`${API_BASE_URL}/goals/${id}/`, {
            method: 'DELETE',
            headers: {
                'Authorization': `${AUTH_SCHEME} ${token}`
            }
        })
        .then(response => {
            if (!response.ok) {
                throw new Error(`HTTP error! Status: ${response.status}`);
            }
            
            // Reload goals
            loadGoals();
            
            // Show success toast
            showSuccessToast('Goal deleted successfully!');
        })
        .catch(error => {
            console.error('Error deleting goal:', error);
            alert('Failed to delete goal. Please try again.');
        });
    }
});