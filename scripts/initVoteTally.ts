/**
 * Script untuk initialize voteTally collection di Firestore
 * Run dengan: npx ts-node scripts/initVoteTally.ts
 */

import { initializeApp } from 'firebase/app';
import { doc, getFirestore, setDoc } from 'firebase/firestore';

// Firebase config - sama dengan yang di app.json
const firebaseConfig = {
  apiKey: "AIzaSyC-MOWfn-6s2fPCP22QTDIOcgkfgavy9fI",
  authDomain: "tugas1pbp.firebaseapp.com",
  projectId: "tugas1pbp",
  storageBucket: "tugas1pbp.firebasestorage.app",
  messagingSenderId: "724135102646",
  appId: "1:724135102646:web:e9074544797e80c37f3e17",
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

async function initVoteTally() {
  try {
    console.log('Initializing voteTally collection...');

    // Candidate 1: Favian Hanindito
    await setDoc(doc(db, 'voteTally', 'candidate1'), {
      candidateId: 1,
      candidateName: 'Favian Hanindito',
      count: 0,
    });
    console.log('✅ Created candidate1 with count: 0');

    // Candidate 2: Fakhri Ali Izadi
    await setDoc(doc(db, 'voteTally', 'candidate2'), {
      candidateId: 2,
      candidateName: 'Fakhri Ali Izadi',
      count: 0,
    });
    console.log('✅ Created candidate2 with count: 0');

    console.log('\n🎉 voteTally collection initialized successfully!');
    console.log('You can now vote and see real-time updates.');
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error initializing voteTally:', error);
    process.exit(1);
  }
}

initVoteTally();
