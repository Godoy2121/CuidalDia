import { useEffect } from 'react'
import { getMessaging, getToken, isSupported } from 'firebase/messaging'
import { doc, setDoc, arrayUnion } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { initializeApp, getApps } from 'firebase/app'

const VAPID_KEY = import.meta.env.VITE_VAPID_KEY as string | undefined

const firebaseConfig = {
  apiKey: 'AIzaSyBx1S90y2VJuoVXhV3qicwApPK_4GEA3ns',
  authDomain: 'cuidaldia.firebaseapp.com',
  projectId: 'cuidaldia',
  storageBucket: 'cuidaldia.firebasestorage.app',
  messagingSenderId: '342831117769',
  appId: '1:342831117769:web:58609765f1998b3f49a418',
}

export function usePushNotifications(uid: string | null) {
  useEffect(() => {
    if (!uid) return
    if (!VAPID_KEY) return

    const setup = async () => {
      try {
        const supported = await isSupported()
        if (!supported) return

        const permission = await Notification.requestPermission()
        if (permission !== 'granted') return

        const app = getApps()[0] ?? initializeApp(firebaseConfig)
        const messaging = getMessaging(app)
        const token = await getToken(messaging, { vapidKey: VAPID_KEY })

        if (token) {
          await setDoc(
            doc(db, 'users', uid),
            { fcmTokens: arrayUnion(token) },
            { merge: true }
          )
        }
      } catch {
        // Si el navegador no soporta FCM, se ignora silenciosamente
      }
    }

    setup()
  }, [uid])
}
