import { initializeApp } from 'firebase/app'
import { getAuth } from 'firebase/auth'
import { getFirestore } from 'firebase/firestore'
import { getStorage } from 'firebase/storage'

const firebaseConfig = {
  apiKey: 'AIzaSyBx1S90y2VJuoVXhV3qicwApPK_4GEA3ns',
  authDomain: 'cuidaldia.firebaseapp.com',
  projectId: 'cuidaldia',
  storageBucket: 'cuidaldia.firebasestorage.app',
  messagingSenderId: '342831117769',
  appId: '1:342831117769:web:58609765f1998b3f49a418',
  measurementId: 'G-ZV29MS87K0',
}

const app = initializeApp(firebaseConfig)

export const auth = getAuth(app)
export const db = getFirestore(app)
export const storage = getStorage(app)
