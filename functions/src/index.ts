import { onDocumentCreated, onDocumentUpdated } from 'firebase-functions/v2/firestore'
import * as admin from 'firebase-admin'

admin.initializeApp()
const db = admin.firestore()
const APP_URL = 'https://cuidaldia.web.app'

async function getTokens(memberUids: string[]): Promise<string[]> {
  const tokens: string[] = []
  for (const uid of memberUids) {
    const snap = await db.doc(`users/${uid}`).get()
    const t: string[] = snap.data()?.fcmTokens ?? []
    tokens.push(...t)
  }
  return tokens
}

export const onMemberJoined = onDocumentUpdated(
  { document: 'profiles/{profileId}', region: 'europe-west1' },
  async (event) => {
    const before = event.data?.before.data()
    const after  = event.data?.after.data()
    if (!before || !after) return

    const oldUids = Object.keys(before.members ?? {})
    const newUids = Object.keys(after.members ?? {})
    const addedUids = newUids.filter((uid) => !oldUids.includes(uid))
    if (addedUids.length === 0) return

    for (const newUid of addedUids) {
      const newMemberName: string = after.members[newUid]?.displayName ?? 'Un familiar'
      const existingUids = oldUids
      const tokens = await getTokens(existingUids)
      if (tokens.length === 0) continue

      await admin.messaging().sendEachForMulticast({
        tokens,
        notification: {
          title: `${after.name} — Nuevo familiar`,
          body: `${newMemberName} se ha unido al grupo`,
        },
        webpush: {
          notification: { icon: '/pwa-192.svg' },
          fcmOptions: { link: `${APP_URL}/profile/${event.params.profileId}` },
        },
      })
    }
  }
)

export const onNewDailyLog = onDocumentCreated(
  { document: 'profiles/{profileId}/dailyLogs/{logId}', region: 'europe-west1' },
  async (event) => {
    const data = event.data?.data()
    if (!data) return

    const { profileId } = event.params
    const { authorId, authorName, content } = data

    const profileSnap = await db.doc(`profiles/${profileId}`).get()
    if (!profileSnap.exists) return
    const profile = profileSnap.data()!

    const otherUids = Object.keys(profile.members ?? {}).filter((uid) => uid !== authorId)
    const tokens = await getTokens(otherUids)
    if (tokens.length === 0) return

    await admin.messaging().sendEachForMulticast({
      tokens,
      notification: {
        title: `${profile.name} — Nueva anotación`,
        body: `${authorName}: ${String(content).substring(0, 120)}`,
      },
      webpush: {
        notification: { icon: '/pwa-192.svg' },
        fcmOptions: { link: `${APP_URL}/profile/${profileId}` },
      },
    })
  }
)

export const onNewAppointment = onDocumentCreated(
  { document: 'profiles/{profileId}/appointments/{appointmentId}', region: 'europe-west1' },
  async (event) => {
    const data = event.data?.data()
    if (!data) return

    const { profileId } = event.params
    const { createdBy, title, datetime } = data

    const profileSnap = await db.doc(`profiles/${profileId}`).get()
    if (!profileSnap.exists) return
    const profile = profileSnap.data()!

    const otherUids = Object.keys(profile.members ?? {}).filter((uid) => uid !== createdBy)
    const tokens = await getTokens(otherUids)
    if (tokens.length === 0) return

    let dateStr = ''
    try { dateStr = ` el ${datetime.toDate().toLocaleDateString('es-ES')}` } catch {}

    await admin.messaging().sendEachForMulticast({
      tokens,
      notification: {
        title: `${profile.name} — Nueva cita médica`,
        body: `${title}${dateStr}`,
      },
      webpush: {
        notification: { icon: '/pwa-192.svg' },
        fcmOptions: { link: `${APP_URL}/profile/${profileId}` },
      },
    })
  }
)
