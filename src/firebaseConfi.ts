// src/firebaseConfig.ts

import { initializeApp } from 'firebase/app';
import { getAuth } from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

// Your web app's Firebase configuration
// For Firebase JavaScript SDK v7.20.0 and later, measurementId is optional
const firebaseConfig = {
  apiKey: 'AIzaSyDVuVeJE8NFsGNwExqsWz6QRJvPR59Z17Q',
  authDomain: 'lastmile-2c14e.firebaseapp.com',
  projectId: 'lastmile-2c14e',
  storageBucket: 'lastmile-2c14e.firebasestorage.app',
  messagingSenderId: '762338421711',
  appId: '1:762338421711:web:04a7b47f4915a85bb300ba',
  measurementId: 'G-WG9W1H84C0',
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

export { auth, db };

/*
To set up Firebase:
1. Go to Firebase Console (console.firebase.google.com).
2. Create a new project.
3. Add a web app to your project.
4. Copy your Firebase config object and paste it into `firebaseConfig.ts`.
5. Enable Authentication:
   - Go to "Authentication" -> "Sign-in method".
   - Enable "Email/Password".
6. Enable Firestore Database:
   - Go to "Firestore Database" -> "Create database".
   - Start in test mode (for quick setup) or locked mode (for production with proper security rules).
7. Update `firebaseConfig.ts` with your actual config.
*/
