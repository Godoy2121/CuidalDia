import { useEffect, useState } from 'react'
import { collection, query, orderBy, onSnapshot, addDoc, deleteDoc, serverTimestamp, Timestamp, doc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import { useAuth } from '../contexts/AuthContext'
import type { Appointment } from '../types'

export function useAppointments(profileId: string) {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState<Appointment[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profileId) return

    const q = query(
      collection(db, 'profiles', profileId, 'appointments'),
      orderBy('datetime', 'asc')
    )

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map((d) => {
          const raw = d.data()
          return {
            id: d.id,
            ...raw,
            datetime: (raw.datetime as Timestamp).toDate(),
            createdAt: (raw.createdAt as Timestamp).toDate(),
          } as Appointment
        })
        setAppointments(data)
        setLoading(false)
      },
      () => setLoading(false)
    )

    return unsubscribe
  }, [profileId])

  const addAppointment = async (data: Omit<Appointment, 'id' | 'createdAt' | 'createdBy'>) => {
    if (!user) return
    await addDoc(collection(db, 'profiles', profileId, 'appointments'), {
      ...data,
      datetime: Timestamp.fromDate(data.datetime),
      createdBy: user.uid,
      createdAt: serverTimestamp(),
    })
  }

  const deleteAppointment = async (appointmentId: string) => {
    await deleteDoc(doc(db, 'profiles', profileId, 'appointments', appointmentId))
  }

  return { appointments, loading, addAppointment, deleteAppointment }
}
