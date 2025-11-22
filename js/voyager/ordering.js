document.addEventListener('DOMContentLoaded', function () {
    // Initialize Firebase services
    const auth = firebase.auth();
    const db = firebase.firestore();
    let currentUser = null; // Variable to store the current user

    // Get references to HTML elements
    const cateringContainer = document.getElementById('catering-items');
    const stationeryContainer = document.getElementById('stationery-items');
    const logoutButton = document.getElementById('logout-button');

    // Check user's authentication state
    auth.onAuthStateChanged(user => {
        if (!user) {
            window.location.href = '../index.html';
        } else {
            currentUser = user; // Store the logged-in user object
            fetchAndDisplayItems();
        }
    });

    // Function to fetch items from Firestore and display them
    function fetchAndDisplayItems() {
        db.collection('items').orderBy('createdAt', 'desc').get()
            .then(querySnapshot => {
                cateringContainer.innerHTML = '';
                stationeryContainer.innerHTML = '';

                querySnapshot.forEach(doc => {
                    const item = doc.data();
                    const itemId = doc.id;

                    const itemCard = `
                    <div class="item-card">
                        <img src="${item.imageUrl}" alt="${item.name}" class="item-image">
                            <h3>${item.name}</h3>
                            <p class="price">$${item.price.toFixed(2)}</p>
                            <button data-id="${itemId}" class="order-btn">Order Now</button>
                    </div>
                `;

                    if (item.category.startsWith('catering')) {
                        cateringContainer.innerHTML += itemCard;
                    } else if (item.category.startsWith('stationery')) {
                        stationeryContainer.innerHTML += itemCard;
                    }
                });
            })
            .catch(error => {
                console.error("Error fetching items: ", error);
            });
    }

    // --- START: NEW LOGIC FOR PLACING ORDERS ---

    // Using event delegation on the main container to handle all "Order Now" clicks
    document.body.addEventListener('click', function(event) {
        // Check if a button with the class 'order-btn' was clicked
        if (event.target && event.target.classList.contains('order-btn')) {
            const itemId = event.target.dataset.id;
            
            if (!currentUser) {
                alert('You must be logged in to place an order.');
                return;
            }

            // Get the item details from Firestore to ensure data is accurate
            db.collection('items').doc(itemId).get().then(doc => {
                if (doc.exists) {
                    const itemData = doc.data();
                    
                    // Create a new document in the 'orders' collection
                    db.collection('orders').add({
                        voyagerId: currentUser.uid,
                        itemId: itemId,
                        itemName: itemData.name,
                        itemPrice: itemData.price,
                        category: itemData.category,
                        status: 'placed', // Initial status of the order
                        createdAt: firebase.firestore.FieldValue.serverTimestamp()
                    }).then(() => {
                        alert(`Order for "${itemData.name}" has been placed successfully!`);
                    }).catch(error => {
                        console.error("Error placing order: ", error);
                        alert('There was an issue placing your order. Please try again.');
                    });
                } else {
                    console.error("No such item found!");
                }
            });
        }
    });
    // --- END: NEW LOGIC FOR PLACING ORDERS ---


    // Event listener for the logout button
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            auth.signOut().then(() => {
                window.location.href = '../index.html';
            });
        });
    }
});