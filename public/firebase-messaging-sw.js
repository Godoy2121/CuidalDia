importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-app-compat.js')
importScripts('https://www.gstatic.com/firebasejs/10.12.0/firebase-messaging-compat.js')

firebase.initializeApp({
  apiKey: 'AIzaSyBx1S90y2VJuoVXhV3qicwApPK_4GEA3ns',
  authDomain: 'cuidaldia.firebaseapp.com',
  projectId: 'cuidaldia',
  storageBucket: 'cuidaldia.firebasestorage.app',
  messagingSenderId: '342831117769',
  appId: '1:342831117769:web:58609765f1998b3f49a418',
})

const messaging = firebase.messaging()

messaging.onBackgroundMessage((payload) => {
  const title = payload.notification?.title ?? 'CuidalDía'
  const body = payload.notification?.body ?? ''
  self.registration.showNotification(title, {
    body,
    icon: '/pwa-192.svg',
    badge: '/pwa-192.svg',
  })
})
