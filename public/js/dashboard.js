// User Dashboard functionality
document.addEventListener('DOMContentLoaded', function() {
    loadUserBookings();
});

// Load user bookings
async function loadUserBookings() {
    try {
        const demoEmail = 'user@example.com';
        const response = await fetch(`/api/bookings/user/${demoEmail}`);
        const bookings = await response.json();
        
        displayBookings(bookings);
        updateStats(bookings);
    } catch (error) {
        console.error('Error loading bookings:', error);
    }
}

// Display bookings in the list
function displayBookings(bookings) {
    const container = document.getElementById('bookingsContainer');
    
    if (bookings.length === 0) {
        container.innerHTML = '<p>No bookings found. <a href="/">Book your first tournament!</a></p>';
        return;
    }
    
    container.innerHTML = bookings.map(booking => `
        <div class="booking-item">
            <div class="booking-info">
                <h4>${booking.tournament.name}</h4>
                <p>Date: ${new Date(booking.tournament.date).toLocaleDateString()}</p>
                <p>Amount: ₹${booking.amount}</p>
                <p>Booked on: ${new Date(booking.createdAt).toLocaleDateString()}</p>
                <div class="booking-venue">
                    <h4><i class="fas fa-map-marker-alt"></i> Venue Details</h4>
                    <p><strong>Location:</strong> ${booking.tournament.venue}</p>
                    <p><strong>Address:</strong> ${booking.tournament.address}</p>
                    <p><strong>Details:</strong> ${booking.tournament.venueDetails}</p>
                </div>
            </div>
            <div class="booking-status">
                <span class="status-badge status-${booking.status}">
                    ${booking.status.charAt(0).toUpperCase() + booking.status.slice(1)}
                </span>
            </div>
        </div>
    `).join('');
}

// Update dashboard statistics
function updateStats(bookings) {
    const totalBookings = bookings.length;
    const confirmedBookings = bookings.filter(b => b.status === 'confirmed').length;
    const totalSpent = bookings.reduce((sum, booking) => sum + booking.amount, 0);
    
    document.getElementById('totalBookings').textContent = totalBookings;
    document.getElementById('confirmedBookings').textContent = confirmedBookings;
    document.getElementById('totalSpent').textContent = `₹${totalSpent}`;
}