// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA-nFiiU39vEYtSAe5t1Q7Q3S9AjlThJ6Y",
  authDomain: "helpalways-waitlist.firebaseapp.com",
  projectId: "helpalways-waitlist",
  storageBucket: "helpalways-waitlist.firebasestorage.app",
  messagingSenderId: "7200113048",
  appId: "1:7200113048:web:6e5666c33ac73c50a0abed",
  measurementId: "G-W8BJ0C63M2"
};

// Initialize Firebase using compat version
const app = firebase.initializeApp(firebaseConfig);
const analytics = firebase.analytics();
const db = firebase.firestore();

// Format timestamp to readable date
function formatTimestamp(timestamp) {
  if (!timestamp) return 'N/A';
  
  // Handle Firestore Timestamp
  let date;
  if (timestamp.toDate) {
    date = timestamp.toDate();
  } else if (timestamp instanceof Date) {
    date = timestamp;
  } else {
    return 'Invalid Date';
  }

  return date.toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: true
  });
}

// Load waitlist data from Firestore
async function loadWaitlistData() {
  const tableBody = document.getElementById('tableBody');
  const totalEntriesSpan = document.getElementById('totalEntries');
  const errorMessage = document.getElementById('errorMessage');

  try {
    console.log('Loading waitlist data...');
    console.log('Firebase initialized:', !!firebase);
    console.log('Database instance:', !!db);
    
    // Clear loading message
    tableBody.innerHTML = '';

    // Fetch all documents from the waitlist collection
    const querySnapshot = await db.collection("waitlist").get();
    
    console.log('Query snapshot received:', querySnapshot);
    console.log('Number of documents:', querySnapshot.size);
    
    // Update total count
    const totalCount = querySnapshot.size;
    totalEntriesSpan.textContent = totalCount;

    if (totalCount === 0) {
      tableBody.innerHTML = '<tr><td colspan="5" class="no-data">No waitlist entries found.</td></tr>';
      return;
    }

    // Convert documents to array and sort by timestamp (newest first)
    const entries = [];
    querySnapshot.forEach((doc) => {
      const data = doc.data();
      entries.push({
        id: doc.id,
        ...data
      });
    });

    // Sort by timestamp (newest first)
    entries.sort((a, b) => {
      const timeA = a.timestamp?.toDate ? a.timestamp.toDate() : (a.timestamp || new Date(0));
      const timeB = b.timestamp?.toDate ? b.timestamp.toDate() : (b.timestamp || new Date(0));
      return timeB - timeA;
    });

    // Populate table rows
    entries.forEach((entry) => {
      const row = document.createElement('tr');
      
      row.innerHTML = `
        <td>${entry.fullName || 'N/A'}</td>
        <td>${entry.email || 'N/A'}</td>
        <td>${entry.businessName || 'N/A'}</td>
        <td><span class="badge ${entry.notify ? 'badge-yes' : 'badge-no'}">${entry.notify ? 'Yes' : 'No'}</span></td>
        <td>${formatTimestamp(entry.timestamp)}</td>
      `;
      
      tableBody.appendChild(row);
    });

    // Hide error message if it was shown
    errorMessage.style.display = 'none';

  } catch (error) {
    console.error('Error loading waitlist data:', error);
    tableBody.innerHTML = '<tr><td colspan="5" class="error">Error loading data. Please check the console.</td></tr>';
    errorMessage.textContent = `Error: ${error.message}`;
    errorMessage.style.display = 'block';
  }
}

// Load data when page loads
document.addEventListener('DOMContentLoaded', () => {
  loadWaitlistData();
});

