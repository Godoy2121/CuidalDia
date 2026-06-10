import { useEffect, useState } from 'react'
import { collection, query, where, orderBy, onSnapshot, addDoc, serverTimestamp } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useAuth } from '../contexts/AuthContext'
import type { DailyLog } from '../types'

export function useDailyLogs(profileId: string, date: string) {
  const { user } = useAuth()
  const [logs, setLogs] = useState<DailyLog[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profileId || !date) return

    setLogs([])
    setLoading(true)

    const q = query(
      collection(db, 'profiles', profileId, 'dailyLogs'),
      where('date', '==', date),
      orderBy('createdAt', 'desc')
    )

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as DailyLog))
        setLogs(data)
        setLoading(false)
      },
      () => setLoading(false)
    )

    return unsubscribe
  }, [profileId, date])

  const addLog = async (
    type: DailyLog['type'],
    content: string
  ) => {
    if (!user) return
    await addDoc(collection(db, 'profiles', profileId, 'dailyLogs'), {
      profileId,
      date,
      authorId: user.uid,
      authorName: user.displayName ?? 'Usuario',
      type,
      content,
      createdAt: serverTimestamp(),
    })
  }

  return { logs, loading, addLog }
}
