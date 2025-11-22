document.addEventListener('DOMContentLoaded', function () {
    const auth = firebase.auth();
    const db = firebase.firestore();

    // --- HTML Element References ---
    const salonList = document.getElementById('salon-bookings-list');
    const fitnessList = document.getElementById('fitness-bookings-list');
    const movieList = document.getElementById('movie-bookings-list');
    const logoutButton = document.getElementById('logout-button');

    // --- Authentication Check ---
    auth.onAuthStateChanged(user => {
        if (!user) {
            window.location.href = 'index.html'; // Redirect if not logged in
        } else {
            // If logged in, fetch all bookings
            fetchAllBookings();
        }
    });

    // --- Function to Fetch and Display All Bookings ---
    function fetchAllBookings() {
        db.collection('bookings').orderBy('createdAt', 'desc').get()
            .then(querySnapshot => {
                // Clear any existing list items
                salonList.innerHTML = '';
                fitnessList.innerHTML = '';
                movieList.innerHTML = '';

                if (querySnapshot.empty) {
                    console.log('No bookings found.');
                    return;
                }

                querySnapshot.forEach(doc => {
                    const booking = doc.data();
                    
                    // Fetch the voyager's name for better display
                    db.collection('Users').doc(booking.voyagerId).get().then(userDoc => {
                        const voyagerName = userDoc.exists ? userDoc.data().fullName : 'Unknown Voyager';
                        displayBooking(booking, voyagerName);
                    });
                });
            })
            .catch(error => {
                console.error("Error fetching bookings: ", error);
            });
    }

    // --- Function to Create and Place a Booking List Item ---
    function displayBooking(booking, voyagerName) {
        const li = document.createElement('li');
        let details = `Booked by: <strong>${voyagerName}</strong>`;

        // Customize details based on service type
        if (booking.service === 'Beauty Salon') {
            const appointmentTime = new Date(booking.bookingDetails.appointmentTime).toLocaleString();
            details += ` at ${appointmentTime}`;
            salonList.appendChild(li);
        } else if (booking.service === 'Fitness Center') {
            const slotTime = new Date(booking.bookingDetails.slotTime).toLocaleString();
            details += ` at ${slotTime}`;
            fitnessList.appendChild(li);
        } else if (booking.service === 'Resort-Movie') {
            details += ` - Movie: ${booking.bookingDetails.movieName}`;
            movieList.appendChild(li);
        }
        
        li.innerHTML = details;
    }

    // --- Logout Functionality ---
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            auth.signOut().then(() => {
                window.location.href = 'index.html';
            });
        });
    }
});