document.addEventListener('DOMContentLoaded', function () {
    const auth = firebase.auth();
    const db = firebase.firestore();

    // --- HTML Element References ---
    const dashboardTitle = document.getElementById('dashboard-title');
    const cateringSection = document.getElementById('catering-orders-section');
    const stationerySection = document.getElementById('stationery-orders-section');
    const cateringList = document.getElementById('catering-orders-list');
    const stationeryList = document.getElementById('stationery-orders-list');
    const logoutButton = document.getElementById('logout-button');

    // --- Authentication Check ---
    auth.onAuthStateChanged(user => {
        if (!user) {
            window.location.href = '../index.html';
        } else {
            getUserRoleAndFetchOrders(user.uid);
        }
    });

    // --- Fetch User Role and then Fetch Orders ---
    function getUserRoleAndFetchOrders(uid) {
        db.collection('Users').doc(uid).get().then(doc => {
            if (doc.exists) {
                const userRole = doc.data().role;
                if (userRole === 'head-cook') {
                    dashboardTitle.textContent = 'Head Cook Dashboard';
                    cateringSection.classList.remove('hidden');
                    fetchOrders('catering');
                } else if (userRole === 'supervisor') {
                    dashboardTitle.textContent = 'Supervisor Dashboard';
                    stationerySection.classList.remove('hidden');
                    fetchOrders('stationery');
                }
            }
        });
    }

    // --- Fetch Orders Based on Category ---
    function fetchOrders(categoryPrefix) {
        db.collection('orders')
          .where('category', '>=', categoryPrefix)
          .where('category', '<=', categoryPrefix + '\uf8ff')
          // --- START: CORRECTED ORDERBY ---
          .orderBy('category') // First, order by the field we are filtering
          .orderBy('createdAt', 'desc') // Then, order by time
          // --- END: CORRECTED ORDERBY ---
          .get()
          .then(querySnapshot => {
              const orderList = (categoryPrefix === 'catering') ? cateringList : stationeryList;
              orderList.innerHTML = ''; 

              if (querySnapshot.empty) {
                  orderList.innerHTML = '<p>No pending orders.</p>';
                  return;
              }

              querySnapshot.forEach(doc => {
                  const order = doc.data();
                  db.collection('Users').doc(order.voyagerId).get().then(userDoc => {
                      const voyagerName = userDoc.exists ? userDoc.data().fullName : 'Unknown Voyager';
                      const orderCard = `
                          <div class="order-card">
                              <p><strong>Item:</strong> ${order.itemName}</p>
                              <p><strong>Ordered By:</strong> ${voyagerName}</p>
                              <p><strong>Time:</strong> ${new Date(order.createdAt.seconds * 1000).toLocaleTimeString()}</p>
                          </div>
                      `;
                      orderList.innerHTML += orderCard;
                  });
              });
          }).catch(error => {
              // This catch block is important for the next step!
              console.error("Error fetching orders:", error);
          });
    }

    // --- Logout Functionality ---
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            auth.signOut().then(() => {
                window.location.href = '../index.html';
            });
        });
    }
});