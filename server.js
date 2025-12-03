const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser.json());
app.use(express.static('public'));

// Simple user database
let users = [
    { id: '1', email: 'user@example.com', password: 'password123', name: 'John User', role: 'user' },
    { id: '2', email: 'admin@example.com', password: 'admin123', name: 'Admin User', role: 'admin' }
];

let contactMessages = [];

// Tournaments with venue details
let tournaments = [
    {
        id: '1',
        name: 'Summer Chess Championship',
        game: 'Chess',
        format: 'single-elimination',
        maxPlayers: 16,
        price: 500,
        date: '2024-08-15',
        venue: 'City Convention Center, Hall A',
        address: '123 Main Street, Downtown City',
        venueDetails: 'Air-conditioned hall with chess boards provided. Free parking available.',
        registeredPlayers: 8,
        status: 'upcoming',
        timeSlots: [
            { id: '1', time: '10:00 AM', available: true },
            { id: '2', time: '2:00 PM', available: true }
        ]
    },
    {
        id: '2',
        name: 'FIFA Gaming Tournament',
        game: 'FIFA 24',
        format: 'double-elimination',
        maxPlayers: 32,
        price: 800,
        date: '2024-08-20',
        venue: 'Gaming Arena Pro',
        address: '456 Gaming Lane, Tech Park',
        venueDetails: 'Professional gaming setup with PS5 consoles. Food court available.',
        registeredPlayers: 25,
        status: 'upcoming',
        timeSlots: [
            { id: '1', time: '11:00 AM', available: true },
            { id: '2', time: '3:00 PM', available: false }
        ]
    },
    {
        id: '3',
        name: 'Valorant City Clash',
        game: 'Valorant',
        format: 'single-elimination',
        maxPlayers: 20,
        price: 600,
        date: '2024-09-05',
        venue: 'Esports Stadium',
        address: '789 Esports Boulevard',
        venueDetails: 'Dedicated gaming PCs with high-speed internet. Spectator seating available.',
        registeredPlayers: 12,
        status: 'upcoming',
        timeSlots: [
            { id: '1', time: '12:00 PM', available: true },
            { id: '2', time: '4:00 PM', available: true }
        ]
    },
    {
        id: '4',
        name: 'Tekken 8 Masters',
        game: 'Tekken 8',
        format: 'double-elimination',
        maxPlayers: 24,
        price: 400,
        date: '2024-08-25',
        venue: 'Fighting Game Dojo',
        address: '321 Arcade Street, Game District',
        venueDetails: 'Arcade-style setup with fight sticks available. Snack bar on site.',
        registeredPlayers: 18,
        status: 'upcoming',
        timeSlots: [
            { id: '1', time: '1:00 PM', available: true },
            { id: '2', time: '5:00 PM', available: true }
        ]
    },
    {
        id: '5',
        name: 'Call of Duty Warzone',
        game: 'Call of Duty',
        format: 'round-robin',
        maxPlayers: 40,
        price: 700,
        date: '2024-09-10',
        venue: 'Battle Arena X',
        address: '654 Warzone Road, Military Base',
        venueDetails: 'Large venue with multiple gaming zones. Team rooms available.',
        registeredPlayers: 32,
        status: 'upcoming',
        timeSlots: [
            { id: '1', time: '10:00 AM', available: true },
            { id: '2', time: '2:00 PM', available: true }
        ]
    },
    {
        id: '6',
        name: 'Rocket League Championship',
        game: 'Rocket League',
        format: 'single-elimination',
        maxPlayers: 16,
        price: 450,
        date: '2024-08-30',
        venue: 'Sports Gaming Complex',
        address: '987 Stadium Avenue, Sports City',
        venueDetails: 'Large screens for spectators. Comfortable gaming chairs provided.',
        registeredPlayers: 10,
        status: 'upcoming',
        timeSlots: [
            { id: '1', time: '11:00 AM', available: true },
            { id: '2', time: '3:00 PM', available: true }
        ]
    }
];

let bookings = [];
let payments = [];

// Routes
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.get('/login', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'login.html'));
});

app.get('/contact', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'contact.html'));
});

app.get('/dashboard', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'dashboard.html'));
});

app.get('/admin', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'admin.html'));
});

// API Routes
app.post('/api/login', (req, res) => {
    const { email, password } = req.body;
    const user = users.find(u => u.email === email && u.password === password);
    if (user) {
        res.json({ success: true, user });
    } else {
        res.status(401).json({ error: 'Invalid credentials' });
    }
});

app.post('/api/contact', (req, res) => {
    const { name, email, subject, message } = req.body;
    contactMessages.push({ 
        id: uuidv4(), 
        name, 
        email, 
        subject, 
        message, 
        date: new Date().toISOString() 
    });
    res.json({ success: true, message: 'Message sent successfully' });
});

app.get('/api/tournaments', (req, res) => {
    res.json(tournaments);
});

app.get('/api/tournaments/:id', (req, res) => {
    const tournament = tournaments.find(t => t.id === req.params.id);
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });
    res.json(tournament);
});

app.post('/api/tournaments', (req, res) => {
    const { name, game, format, maxPlayers, price, date, venue, address, venueDetails, timeSlots } = req.body;
    
    const newTournament = {
        id: uuidv4(),
        name,
        game,
        format,
        maxPlayers,
        price,
        date,
        venue: venue || 'To be announced',
        address: address || 'To be announced',
        venueDetails: venueDetails || 'Details will be shared soon',
        timeSlots: timeSlots.map(slot => ({ ...slot, id: uuidv4(), available: true })),
        registeredPlayers: 0,
        status: 'upcoming',
        createdAt: new Date().toISOString()
    };
    
    tournaments.push(newTournament);
    res.status(201).json(newTournament);
});

app.post('/api/bookings', (req, res) => {
    const { tournamentId, timeSlotId, playerName, email, phone } = req.body;
    
    const tournament = tournaments.find(t => t.id === tournamentId);
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });
    
    const timeSlot = tournament.timeSlots.find(ts => ts.id === timeSlotId);
    if (!timeSlot || !timeSlot.available) {
        return res.status(400).json({ error: 'Time slot not available' });
    }
    
    if (tournament.registeredPlayers >= tournament.maxPlayers) {
        return res.status(400).json({ error: 'Tournament is full' });
    }
    
    const booking = {
        id: uuidv4(),
        tournamentId,
        timeSlotId,
        playerName,
        email,
        phone,
        amount: tournament.price,
        status: 'pending',
        createdAt: new Date().toISOString()
    };
    
    bookings.push(booking);
    res.status(201).json(booking);
});

app.post('/api/payments', (req, res) => {
    const { bookingId, paymentMethod, transactionId } = req.body;
    
    const booking = bookings.find(b => b.id === bookingId);
    if (!booking) return res.status(404).json({ error: 'Booking not found' });
    
    const tournament = tournaments.find(t => t.id === booking.tournamentId);
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });
    
    // Simulate payment processing
    const payment = {
        id: uuidv4(),
        bookingId,
        amount: booking.amount,
        paymentMethod,
        transactionId,
        status: 'completed',
        paidAt: new Date().toISOString()
    };
    
    payments.push(payment);
    
    // Update booking status
    booking.status = 'confirmed';
    booking.paymentId = payment.id;
    
    // Update tournament registration
    tournament.registeredPlayers += 1;
    
    // Mark time slot as booked if tournament is full
    if (tournament.registeredPlayers >= tournament.maxPlayers) {
        tournament.timeSlots.forEach(slot => {
            slot.available = false;
        });
    }
    
    res.json({ 
        success: true, 
        payment, 
        booking,
        tournament: {
            name: tournament.name,
            date: tournament.date,
            venue: tournament.venue,
            address: tournament.address,
            venueDetails: tournament.venueDetails,
            timeSlot: tournament.timeSlots.find(ts => ts.id === booking.timeSlotId)
        }
    });
});

app.get('/api/bookings/user/:email', (req, res) => {
    const userBookings = bookings.filter(b => b.email === req.params.email)
        .map(booking => {
            const tournament = tournaments.find(t => t.id === booking.tournamentId);
            return { ...booking, tournament };
        });
    
    res.json(userBookings);
});

app.get('/api/admin/stats', (req, res) => {
    const totalRevenue = payments.reduce((sum, payment) => sum + payment.amount, 0);
    const totalTournaments = tournaments.length;
    const totalBookings = bookings.length;
    const completedPayments = payments.filter(p => p.status === 'completed').length;
    
    res.json({
        totalRevenue,
        totalTournaments,
        totalBookings,
        completedPayments,
        upcomingTournaments: tournaments.filter(t => t.status === 'upcoming').length
    });
});

app.put('/api/tournaments/:id/status', (req, res) => {
    const tournament = tournaments.find(t => t.id === req.params.id);
    if (!tournament) return res.status(404).json({ error: 'Tournament not found' });
    
    tournament.status = req.body.status;
    res.json(tournament);
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});