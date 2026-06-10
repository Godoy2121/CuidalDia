import { useEffect, useState } from 'react'
import { doc, onSnapshot, Timestamp } from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { Profile } from '../types'

export function useProfile(profileId: string) {
  const [profile, setProfile] = useState<Profile | null>(null)

  useEffect(() => {
    if (!profileId) return
    const unsub = onSnapshot(
      doc(db, 'profiles', profileId),
      (snap) => {
        if (snap.exists()) {
          const raw = snap.data()
          setProfile({
            id: snap.id,
            ...raw,
            createdAt: raw.createdAt instanceof Timestamp ? raw.createdAt.toDate() : new Date(),
          } as Profile)
        }
      },
      () => {}
    )
    return unsub
  }, [profileId])

  return profile
}
