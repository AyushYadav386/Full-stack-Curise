const auth = firebase.auth();
const db = firebase.firestore();
let currentUser = null;

// --- Get references to ALL HTML elements ---
const bookSalonBtn = document.getElementById('book-salon-btn');
const bookFitnessBtn = document.getElementById('book-fitness-btn');
const bookMovieBtn = document.getElementById('book-movie-btn');
const bookPartyHallBtn = document.getElementById('book-party-hall-btn');

auth.onAuthStateChanged(user => {
    if (user) {
        currentUser = user;
    }
});

function createBooking(serviceName, details) {
    if (!currentUser) { alert('You must be logged in to book.'); return; }
    db.collection('bookings').add({
        voyagerId: currentUser.uid,
        service: serviceName,
        bookingDetails: details,
        status: 'confirmed',
        createdAt: firebase.firestore.FieldValue.serverTimestamp()
    })
    .then(() => alert(`Your booking for "${serviceName}" has been confirmed!`))
    .catch(error => console.error("Error creating booking: ", error));
}

// --- Attach all Event Listeners Safely ---
if (bookSalonBtn) bookSalonBtn.addEventListener('click', () => { 
    const timeInput = document.getElementById('salon-time'); 
    if (!timeInput.value) { alert('Please select a time.'); return; } 
    createBooking('Beauty Salon', { appointmentTime: timeInput.value }); 
});

if (bookFitnessBtn) bookFitnessBtn.addEventListener('click', () => { 
    const timeInput = document.getElementById('fitness-time'); 
    if (!timeInput.value) { alert('Please select a time.'); return; } 
    createBooking('Fitness Center', { slotTime: timeInput.value }); 
});

if (bookPartyHallBtn) bookPartyHallBtn.addEventListener('click', () => { 
    const select = document.getElementById('party-hall-select'); 
    createBooking('Party Hall', { eventType: select.value }); 
});

if (bookMovieBtn) bookMovieBtn.addEventListener('click', () => {
    const movieSelect = document.getElementById('movie-select');
    createBooking('Resort-Movie', {
        movieName: movieSelect.value,
        tickets: 1 // Simplified booking
    });
});