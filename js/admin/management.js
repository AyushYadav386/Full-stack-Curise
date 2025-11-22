document.addEventListener('DOMContentLoaded', function () {
    // Initialize Firebase services
    const auth = firebase.auth();
    const db = firebase.firestore();

    // --- References for Voyager Management ---
    const registerForm = document.getElementById('register-voyager-form');
    const voyagerNameInput = document.getElementById('voyager-name');
    const voyagerEmailInput = document.getElementById('voyager-email');
    const voyagerPasswordInput = document.getElementById('voyager-password');
    const registerMessage = document.getElementById('register-message');
    const voyagerList = document.getElementById('voyager-list'); // <-- ADD THIS LINE

    // --- References for Item Management ---
    const addItemForm = document.getElementById('add-item-form');
    const itemNameInput = document.getElementById('item-name');
    const itemCategoryInput = document.getElementById('item-category');
    const itemPriceInput = document.getElementById('item-price');
    const itemMessage = document.getElementById('item-message');
    const itemList = document.getElementById('item-list');

    // --- General Elements ---
    const logoutButton = document.getElementById('logout-button');

    // --- Check User Auth State ---
    auth.onAuthStateChanged(user => {
        if (!user) {
            window.location.href = '../index.html';
        } else {
            // If logged in, fetch data
            fetchItems();
            fetchVoyagers(); // <-- ADD THIS LINE
        }
    });
    
    // --- Event Listener for Voyager Registration ---
    if (registerForm) {
        registerForm.addEventListener('submit', function (event) {
            event.preventDefault();
            const fullName = voyagerNameInput.value;
            const email = voyagerEmailInput.value;
            const password = voyagerPasswordInput.value;

            auth.createUserWithEmailAndPassword(email, password)
                .then(userCredential => {
                    const user = userCredential.user;
                    return db.collection('Users').doc(user.uid).set({
                        fullName: fullName,
                        email: email,
                        role: 'voyager',
                        createdAt: firebase.firestore.FieldValue.serverTimestamp()
                    });
                })
                .then(() => {
                    registerMessage.textContent = 'Voyager registered successfully!';
                    registerMessage.style.color = 'green';
                    registerForm.reset();
                    fetchVoyagers(); // <-- ADD THIS LINE to refresh the list
                })
                .catch(error => {
                    registerMessage.textContent = error.message;
                    registerMessage.style.color = 'red';
                });
        });
    }

    // --- Event Listener for Adding a New Item ---
    if (addItemForm) {
        addItemForm.addEventListener('submit', function (event) {
            event.preventDefault();
            const itemName = itemNameInput.value;
            const itemCategory = itemCategoryInput.value;
            const itemPrice = parseFloat(itemPriceInput.value);

            db.collection('items').add({
                name: itemName,
                category: itemCategory,
                price: itemPrice,
                inStock: true,
                createdAt: firebase.firestore.FieldValue.serverTimestamp()
            })
            .then(() => {
                itemMessage.textContent = 'Item added successfully!';
                itemMessage.style.color = 'green';
                addItemForm.reset();
                fetchItems();
            })
            .catch(error => {
                console.error("Error adding item: ", error);
                itemMessage.textContent = 'Error adding item. Please try again.';
                itemMessage.style.color = 'red';
            });
        });
    }
    
    // --- Function to Fetch and Display Items ---
    function fetchItems() {
        db.collection('items').orderBy('createdAt', 'desc').get()
            .then(querySnapshot => {
                itemList.innerHTML = '';
                querySnapshot.forEach(doc => {
                    const item = doc.data();
                    const li = document.createElement('li');
                    li.textContent = `${item.name} - $${item.price.toFixed(2)} (${item.category})`;
                    itemList.appendChild(li);
                });
            });
    }
    
    // --- START: NEW FUNCTION TO FETCH VOYAGERS ---
    function fetchVoyagers() {
        // Query the 'Users' collection for documents where the role is 'voyager'
        db.collection('Users').where('role', '==', 'voyager').get()
            .then(querySnapshot => {
                voyagerList.innerHTML = ''; // Clear the current list
                querySnapshot.forEach(doc => {
                    const voyager = doc.data();
                    const li = document.createElement('li');
                    li.textContent = `${voyager.fullName} - ${voyager.email}`;
                    voyagerList.appendChild(li);
                });
            })
            .catch(error => {
                console.error("Error fetching voyagers: ", error);
            });
    }
    // --- END: NEW FUNCTION TO FETCH VOYAGERS ---

    // --- Event Listener for Logout Button ---
    if (logoutButton) {
        logoutButton.addEventListener('click', function () {
            auth.signOut().then(() => {
                window.location.href = '../index.html';
            });
        });
    }
});