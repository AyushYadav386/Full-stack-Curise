document.addEventListener('DOMContentLoaded', function () {
    const auth = firebase.auth();
    const db = firebase.firestore();

    const loginForm = document.getElementById('login-form');
    const emailInput = document.getElementById('email');
    const passwordInput = document.getElementById('password');
    const errorMessage = document.getElementById('error-message');

    loginForm.addEventListener('submit', function (event) {
        event.preventDefault();
        const email = emailInput.value;
        const password = passwordInput.value;
        errorMessage.textContent = '';

        auth.signInWithEmailAndPassword(email, password)
            .then((userCredential) => {
                const user = userCredential.user;
                return db.collection('Users').doc(user.uid).get();
            })
            .then((doc) => {
                if (doc.exists) {
                    const userRole = doc.data().role;
                    console.log('User role is:', userRole);

                    // --- START: UPDATED REDIRECTION LOGIC ---
                    if (userRole === 'admin') {
                        window.location.href = 'admin-dashboard.html';
                    } else if (userRole === 'voyager') {
                        window.location.href = 'voyager-dashboard.html';
                    } else if (userRole === 'head-cook' || userRole === 'supervisor') {
                        window.location.href = 'staff-dashboard.html';
                    } else if (userRole === 'manager') { // <-- Add this new condition
                        window.location.href = 'manager-dashboard.html';
                    } else {
                        alert('Your role is not configured for redirection.');
                    }
                    // --- END: UPDATED REDIRECTION LOGIC ---

                } else {
                    throw new Error('No user data found in Firestore.');
                }
            })
            .catch((error) => {
                console.error('Login or redirect error:', error);
                errorMessage.textContent = getFriendlyErrorMessage(error.code);
            });
    });

    function getFriendlyErrorMessage(errorCode) {
        switch (errorCode) {
            case 'auth/user-not-found':
                return 'No account found with this email address.';
            case 'auth/wrong-password':
                return 'Incorrect password. Please try again.';
            case 'auth/invalid-email':
                return 'Please enter a valid email address.';
            default:
                return 'An unexpected error occurred. Please try again.';
        }
    }
});