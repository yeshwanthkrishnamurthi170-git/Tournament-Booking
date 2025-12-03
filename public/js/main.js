// Global variables
let currentTournament = null;
let currentBooking = null;

// DOM Content Loaded
document.addEventListener('DOMContentLoaded', function() {
    loadTournaments();
    setupEventListeners();
});

// Load tournaments from API
async function loadTournaments() {
    try {
        const response = await fetch('/api/tournaments');
        const tournaments = await response.json();
        displayTournaments(tournaments);
    } catch (error) {
        console.error('Error loading tournaments:', error);
    }
}

// Display tournaments in grid
function displayTournaments(tournaments) {
    const container = document.getElementById('tournamentsList');
    container.innerHTML = '';

    tournaments.forEach(tournament => {
        const card = createTournamentCard(tournament);
        container.appendChild(card);
    });
}

// Create tournament card HTML
function createTournamentCard(tournament) {
    const card = document.createElement('div');
    card.className = 'tournament-card';
    
    const isFull = tournament.registeredPlayers >= tournament.maxPlayers;
    const availableSlots = tournament.maxPlayers - tournament.registeredPlayers;
    
    card.innerHTML = `
        <div class="tournament-header">
            <div class="tournament-name">${tournament.name}</div>
            <div class="tournament-price">₹${tournament.price}</div>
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
                <span>Available Slots:</span>
                <span>${availableSlots}</span>
            </div>
        </div>
        <div class="tournament-venue">
            <i class="fas fa-map-marker-alt"></i>
            <strong>Venue:</strong> ${tournament.venue}
        </div>
        <button class="book-btn" onclick="openBookingModal('${tournament.id}')" 
                ${isFull ? 'disabled' : ''}>
            ${isFull ? 'Tournament Full' : 'Book Now'}
        </button>
    `;
    
    return card;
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

// Setup event listeners
function setupEventListeners() {
    // Modal close buttons
    document.querySelectorAll('.close').forEach(closeBtn => {
        closeBtn.addEventListener('click', closeModals);
    });
    
    // Close modal when clicking outside
    window.addEventListener('click', function(event) {
        const modals = document.querySelectorAll('.modal');
        modals.forEach(modal => {
            if (event.target === modal) {
                closeModals();
            }
        });
    });
    
    // Booking form submission
    document.getElementById('bookingForm').addEventListener('submit', handleBookingSubmit);
    
    // Payment method selection
    document.querySelectorAll('.payment-option').forEach(option => {
        option.addEventListener('click', function() {
            document.querySelectorAll('.payment-option').forEach(opt => {
                opt.classList.remove('active');
            });
            this.classList.add('active');
        });
    });
    
    // Pay now button
    document.getElementById('payNowBtn').addEventListener('click', processPayment);
    
    // Filters
    document.getElementById('gameFilter').addEventListener('change', filterTournaments);
    document.getElementById('formatFilter').addEventListener('change', filterTournaments);
}

// Filter tournaments
function filterTournaments() {
    const gameFilter = document.getElementById('gameFilter').value;
    const formatFilter = document.getElementById('formatFilter').value;
    
    loadTournaments().then(() => {
        const tournaments = Array.from(document.querySelectorAll('.tournament-card'));
        tournaments.forEach(card => {
            const game = card.querySelector('.detail-item:nth-child(1) span:last-child').textContent;
            const format = card.querySelector('.detail-item:nth-child(2) span:last-child').textContent;
            
            const gameMatch = !gameFilter || game === gameFilter;
            const formatMatch = !formatFilter || format === formatFilter;
            
            card.style.display = (gameMatch && formatMatch) ? 'block' : 'none';
        });
    });
}

// Open booking modal
async function openBookingModal(tournamentId) {
    try {
        const response = await fetch(`/api/tournaments/${tournamentId}`);
        currentTournament = await response.json();
        
        document.getElementById('tournamentInfo').innerHTML = `
            <h4>${currentTournament.name}</h4>
            <p>Game: ${currentTournament.game} | Format: ${formatTournamentFormat(currentTournament.format)}</p>
            <p>Date: ${new Date(currentTournament.date).toLocaleDateString()}</p>
            <p>Price: ₹${currentTournament.price}</p>
            <div class="tournament-venue">
                <i class="fas fa-map-marker-alt"></i>
                <strong>Venue:</strong> ${currentTournament.venue}<br>
                <strong>Address:</strong> ${currentTournament.address}
            </div>
        `;
        
        const timeSlotSelect = document.getElementById('timeSlot');
        timeSlotSelect.innerHTML = '<option value="">Choose a time slot</option>';
        
        currentTournament.timeSlots.forEach(slot => {
            if (slot.available) {
                const option = document.createElement('option');
                option.value = slot.id;
                option.textContent = slot.time;
                timeSlotSelect.appendChild(option);
            }
        });
        
        document.getElementById('bookingModal').style.display = 'block';
    } catch (error) {
        console.error('Error opening booking modal:', error);
        alert('Error loading tournament details');
    }
}

// Handle booking form submission
function handleBookingSubmit(event) {
    event.preventDefault();
    
    const timeSlotId = document.getElementById('timeSlot').value;
    const playerName = document.getElementById('playerName').value;
    const email = document.getElementById('email').value;
    const phone = document.getElementById('phone').value;
    
    if (!timeSlotId) {
        alert('Please select a time slot');
        return;
    }
    
    // Create booking
    createBooking(timeSlotId, playerName, email, phone);
}

// Create booking via API
async function createBooking(timeSlotId, playerName, email, phone) {
    try {
        const response = await fetch('/api/bookings', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                tournamentId: currentTournament.id,
                timeSlotId: timeSlotId,
                playerName: playerName,
                email: email,
                phone: phone
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error);
        }
        
        currentBooking = await response.json();
        openPaymentModal();
        
    } catch (error) {
        console.error('Error creating booking:', error);
        alert('Error creating booking: ' + error.message);
    }
}

// Open payment modal
function openPaymentModal() {
    document.getElementById('bookingModal').style.display = 'none';
    
    document.getElementById('paymentInfo').innerHTML = `
        <div class="payment-summary">
            <h4>Payment Summary</h4>
            <p>Tournament: ${currentTournament.name}</p>
            <p>Amount: ₹${currentBooking.amount}</p>
            <p>Booking ID: ${currentBooking.id}</p>
        </div>
    `;
    
    document.getElementById('paymentModal').style.display = 'block';
}

// Process payment
async function processPayment() {
    const selectedMethod = document.querySelector('.payment-option.active').dataset.method;
    
    try {
        const response = await fetch('/api/payments', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                bookingId: currentBooking.id,
                paymentMethod: selectedMethod,
                transactionId: 'TXN_' + Date.now()
            })
        });
        
        if (!response.ok) {
            const error = await response.json();
            throw new Error(error.error);
        }
        
        const result = await response.json();
        
        if (result.success) {
            showConfirmation(result);
        } else {
            throw new Error('Payment failed');
        }
        
    } catch (error) {
        console.error('Payment error:', error);
        alert('Payment failed: ' + error.message);
    }
}

// Show confirmation with venue details
function showConfirmation(result) {
    document.getElementById('paymentModal').style.display = 'none';
    
    const confirmationDetails = document.getElementById('confirmationDetails');
    confirmationDetails.innerHTML = `
        <div class="booking-success">
            <p><strong>Booking ID:</strong> ${result.booking.id}</p>
            <p><strong>Tournament:</strong> ${result.tournament.name}</p>
            <p><strong>Date:</strong> ${new Date(result.tournament.date).toLocaleDateString()}</p>
            <p><strong>Time:</strong> ${result.tournament.timeSlot.time}</p>
            <p><strong>Amount Paid:</strong> ₹${result.payment.amount}</p>
        </div>
        
        <div class="venue-details">
            <h4><i class="fas fa-map-marker-alt"></i> Event Venue Details</h4>
            <div class="venue-info">
                <div class="venue-item">
                    <i class="fas fa-building"></i>
                    <div>
                        <strong>Venue:</strong> ${result.tournament.venue}
                    </div>
                </div>
                <div class="venue-item">
                    <i class="fas fa-map-pin"></i>
                    <div>
                        <strong>Address:</strong> ${result.tournament.address}
                    </div>
                </div>
                <div class="venue-item">
                    <i class="fas fa-info-circle"></i>
                    <div>
                        <strong>Details:</strong> ${result.tournament.venueDetails}
                    </div>
                </div>
            </div>
        </div>
        
        <div class="important-notes">
            <h4><i class="fas fa-exclamation-circle"></i> Important Information</h4>
            <ul>
                <li>Please arrive 30 minutes before your scheduled time</li>
                <li>Bring valid ID proof for verification</li>
                <li>Keep this confirmation for entry</li>
                <li>Contact support if you have any questions</li>
            </ul>
        </div>
    `;
    
    document.getElementById('confirmationModal').style.display = 'block';
}

// Close confirmation modal
function closeConfirmation() {
    document.getElementById('confirmationModal').style.display = 'none';
    resetForms();
    loadTournaments(); // Refresh tournaments to update availability
}

// Go to dashboard
function goToDashboard() {
    window.location.href = '/dashboard';
}

// Close all modals
function closeModals() {
    document.querySelectorAll('.modal').forEach(modal => {
        modal.style.display = 'none';
    });
}

// Reset forms
function resetForms() {
    document.getElementById('bookingForm').reset();
    document.getElementById('playerName').value = '';
    document.getElementById('email').value = '';
    document.getElementById('phone').value = '';
    currentTournament = null;
    currentBooking = null;
}

// Scroll to tournaments section
function scrollToTournaments() {
    document.getElementById('tournaments').scrollIntoView({ 
        behavior: 'smooth' 
    });
}