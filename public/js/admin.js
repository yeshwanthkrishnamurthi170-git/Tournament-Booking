// Admin Panel functionality
document.addEventListener('DOMContentLoaded', function() {
    loadAdminStats();
    loadTournamentsForAdmin();
    setupAdminEventListeners();
});

// Load admin statistics
async function loadAdminStats() {
    try {
        const response = await fetch('/api/admin/stats');
        const stats = await response.json();
        
        document.getElementById('totalRevenue').textContent = `₹${stats.totalRevenue}`;
        document.getElementById('totalTournaments').textContent = stats.totalTournaments;
        document.getElementById('totalBookings').textContent = stats.totalBookings;
        document.getElementById('upcomingTournaments').textContent = stats.upcomingTournaments;
    } catch (error) {
        console.error('Error loading admin stats:', error);
    }
}

// Load tournaments for admin management
async function loadTournamentsForAdmin() {
    try {
        const response = await fetch('/api/tournaments');
        const tournaments = await response.json();
        displayTournamentsForAdmin(tournaments);
    } catch (error) {
        console.error('Error loading tournaments:', error);
    }
}

// Display tournaments in admin panel
function displayTournamentsForAdmin(tournaments) {
    const container = document.getElementById('tournamentsList');
    
    if (tournaments.length === 0) {
        container.innerHTML = '<p>No tournaments found. Create your first tournament!</p>';
        return;
    }
    
    container.innerHTML = tournaments.map(tournament => `
        <div class="tournament-card admin-tournament">
            <div class="tournament-header">
                <div class="tournament-name">${tournament.name}</div>
                <div class="tournament-actions">
                    <select onchange="updateTournamentStatus('${tournament.id}', this.value)">
                        <option value="upcoming" ${tournament.status === 'upcoming' ? 'selected' : ''}>Upcoming</option>
                        <option value="live" ${tournament.status === 'live' ? 'selected' : ''}>Live</option>
                        <option value="completed" ${tournament.status === 'completed' ? 'selected' : ''}>Completed</option>
                    </select>
                </div>
            </div>
            <div class="tournament-details">
                <div class="detail-item">
                    <span>Game:</span>
                    <span>${tournament.game}</span>
                </div>
                <div class="detail-item">
                    <span>Format:</span>
                    <span>${formatTournamentFormat(tournament.format)}</span>
                </div>
                <div class="detail-item">
                    <span>Date:</span>
                    <span>${new Date(tournament.date).toLocaleDateString()}</span>
                </div>
                <div class="detail-item">
                    <span>Players:</span>
                    <span>${tournament.registeredPlayers}/${tournament.maxPlayers}</span>
                </div>
                <div class="detail-item">
                    <span>Revenue:</span>
                    <span>₹${tournament.registeredPlayers * tournament.price}</span>
                </div>
            </div>
            <div class="tournament-venue">
                <i class="fas fa-map-marker-alt"></i>
                <strong>Venue:</strong> ${tournament.venue}
            </div>
        </div>
    `).join('');
}

// Update tournament status
async function updateTournamentStatus(tournamentId, status) {
    try {
        const response = await fetch(`/api/tournaments/${tournamentId}/status`, {
            method: 'PUT',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ status })
        });
        
        if (response.ok) {
            loadAdminStats();
        } else {
            throw new Error('Failed to update status');
        }
    } catch (error) {
        console.error('Error updating tournament status:', error);
        alert('Error updating tournament status');
    }
}

// Setup admin event listeners
function setupAdminEventListeners() {
    document.getElementById('createTournamentForm').addEventListener('submit', handleCreateTournament);
}

// Handle create tournament form submission
async function handleCreateTournament(event) {
    event.preventDefault();
    
    const name = document.getElementById('tournamentName').value;
    const game = document.getElementById('tournamentGame').value;
    const format = document.getElementById('tournamentFormat').value;
    const maxPlayers = parseInt(document.getElementById('maxPlayers').value);
    const date = document.getElementById('tournamentDate').value;
    const price = parseInt(document.getElementById('tournamentPrice').value);
    const venue = document.getElementById('tournamentVenue').value;
    const address = document.getElementById('tournamentAddress').value;
    const venueDetails = document.getElementById('venueDetails').value;
    
    const timeSlots = Array.from(document.querySelectorAll('.time-slot'))
        .map(input => ({
            time: input.value,
            available: true
        }))
        .filter(slot => slot.time);
    
    if (timeSlots.length === 0) {
        alert('Please add at least one time slot');
        return;
    }
    
    try {
        const response = await fetch('/api/tournaments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                name,
                game,
                format,
                maxPlayers,
                date,
                price,
                venue,
                address,
                venueDetails,
                timeSlots
            })
        });
        
        if (response.ok) {
            alert('Tournament created successfully!');
            document.getElementById('createTournamentForm').reset();
            loadTournamentsForAdmin();
            loadAdminStats();
            openTab('tournaments');
        } else {
            throw new Error('Failed to create tournament');
        }
    } catch (error) {
        console.error('Error creating tournament:', error);
        alert('Error creating tournament');
    }
}

// Add time slot field
function addTimeSlot() {
    const container = document.getElementById('timeSlotsContainer');
    const div = document.createElement('div');
    div.className = 'time-slot-entry';
    div.innerHTML = `
        <input type="time" class="time-slot" required>
        <button type="button" onclick="removeTimeSlot(this)">Remove</button>
    `;
    container.appendChild(div);
}

// Remove time slot field
function removeTimeSlot(button) {
    const entries = document.querySelectorAll('.time-slot-entry');
    if (entries.length > 1) {
        button.parentElement.remove();
    } else {
        alert('At least one time slot is required');
    }
}

// Tab navigation
function openTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => {
        tab.classList.remove('active');
    });
    
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(tabName).classList.add('active');
    event.currentTarget.classList.add('active');
    
    if (tabName === 'dashboard') {
        loadAdminStats();
    } else if (tabName === 'tournaments') {
        loadTournamentsForAdmin();
    }
}

// Format tournament format for display
function formatTournamentFormat(format) {
    const formats = {
        'single-elimination': 'Single Elimination',
        'double-elimination': 'Double Elimination',
        'round-robin': 'Round Robin'
    };
    return formats[format] || format;
}