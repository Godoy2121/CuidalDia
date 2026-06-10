import { useEffect, useState } from 'react'
import { collection, query, where, onSnapshot, doc, setDoc, serverTimestamp, getDoc, deleteDoc, Timestamp } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useAuth } from '../contexts/AuthContext'
import type { Profile } from '../types'

export function useProfiles() {
  const { user } = useAuth()
  const [profiles, setProfiles] = useState<Profile[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user) {
      setProfiles([])
      setLoading(false)
      return
    }

    const q = query(
      collection(db, 'profiles'),
      where(`members.${user.uid}`, '!=', null)
    )

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map((d) => {
          const raw = d.data()
          return {
            id: d.id,
            ...raw,
            createdAt: raw.createdAt instanceof Timestamp ? raw.createdAt.toDate() : new Date(),
          } as Profile
        })
        setProfiles(data)
        setLoading(false)
      },
      () => setLoading(false)
    )

    return unsubscribe
  }, [user])

  const createProfile = async (name: string, notes?: string) => {
    if (!user) return
    const ref = doc(collection(db, 'profiles'))
    await setDoc(ref, {
      name,
      notes: notes ?? '',
      createdBy: user.uid,
      createdAt: serverTimestamp(),
      members: {
        [user.uid]: {
          uid: user.uid,
          displayName: user.displayName ?? 'Usuario',
          email: user.email ?? '',
          role: 'admin',
          joinedAt: serverTimestamp(),
        },
      },
    })
    return ref.id
  }

  const joinProfile = async (inviteId: string) => {
    if (!user) return
    const inviteRef = doc(db, 'invites', inviteId)
    const inviteSnap = await getDoc(inviteRef)
    if (!inviteSnap.exists()) throw new Error('Invitación no válida')
    const invite = inviteSnap.data()
    if (invite.used) throw new Error('Esta invitación ya fue usada')
    if (invite.expiresAt.toDate() < new Date()) throw new Error('La invitación ha expirado')

    const profileRef = doc(db, 'profiles', invite.profileId)
    await setDoc(profileRef, {
      members: {
        [user.uid]: {
          uid: user.uid,
          displayName: user.displayName ?? 'Usuario',
          email: user.email ?? '',
          role: 'editor',
          joinedAt: serverTimestamp(),
        },
      },
    }, { merge: true })

    await setDoc(inviteRef, { used: true }, { merge: true })
    return invite.profileId as string
  }

  const deleteProfile = async (profileId: string) => {
    await deleteDoc(doc(db, 'profiles', profileId))
  }

  return { profiles, loading, createProfile, joinProfile, deleteProfile }
}
