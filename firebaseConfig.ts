      import { initializeApp } from 'firebase/app';
      import { getAuth } from 'firebase/auth';
      import { getFirestore } from 'firebase/firestore';
      import { getStorage } from 'firebase/storage';
      import { getDatabase } from 'firebase/database';
      
      // Your web app's Firebase configuration
      const firebaseConfig = {
        apiKey: "AIzaSyAO9E3VtOoWOSnsk3wuAmbKsG7N9ZFnMUE",
        authDomain: "flashcard-7a39f.firebaseapp.com",
        projectId: "flashcard-7a39f",
        storageBucket: "flashcard-7a39f.firebasestorage.app",
        messagingSenderId: "70707645204",
        appId: "1:70707645204:web:ecd444b7dc0729c7299001",
        databaseURL: "https://flashcard-7a39f-default-rtdb.firebaseio.com/"
      };
      
      // Initialize Firebase
      const app = initializeApp(firebaseConfig);
      export const FIREBASE_AUTH = getAuth(app);
      export const FIREBASE_DB = getFirestore(app);
      export const FIREBASE_STORAGE = getStorage(app);
      export const FIREBASE_REALTIME_DB = getDatabase(app);
