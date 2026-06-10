import { useEffect, useState } from 'react'
import { collection, query, where, onSnapshot, addDoc, serverTimestamp, doc, updateDoc } from 'firebase/firestore'
import { db } from '../lib/firebase'
import type { Medication } from '../types'

export function useMedications(profileId: string) {
  const [medications, setMedications] = useState<Medication[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profileId) return

    const q = query(
      collection(db, 'profiles', profileId, 'medications'),
      where('active', '==', true)
    )

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const data = snap.docs.map((d) => ({ id: d.id, ...d.data() } as Medication))
        setMedications(data)
        setLoading(false)
      },
      () => setLoading(false)
    )

    return unsubscribe
  }, [profileId])

  const addMedication = async (data: Omit<Medication, 'id' | 'createdAt' | 'profileId'>) => {
    await addDoc(collection(db, 'profiles', profileId, 'medications'), {
      ...data,
      profileId,
      active: true,
      createdAt: serverTimestamp(),
    })
  }

  const deactivateMedication = async (medicationId: string) => {
    await updateDoc(doc(db, 'profiles', profileId, 'medications', medicationId), {
      active: false,
    })
  }

  const updateMedicationPhoto = async (medicationId: string, photoURL: string) => {
    await updateDoc(doc(db, 'profiles', profileId, 'medications', medicationId), { photoURL })
  }

  return { medications, loading, addMedication, deactivateMedication, updateMedicationPhoto }
}
