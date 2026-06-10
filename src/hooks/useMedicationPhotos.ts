import { useEffect, useState } from 'react'
import { collection, query, orderBy, onSnapshot, addDoc, serverTimestamp, deleteDoc, doc } from 'firebase/firestore'
import { ref as sRef, uploadBytes, getDownloadURL, deleteObject } from 'firebase/storage'
import { db, storage } from '../lib/firebase'
import { useAuth } from '../contexts/AuthContext'

export interface MedicationPhoto {
  id: string
  photoURL: string
  storagePath: string
  note?: string
  authorName: string
  createdAt: Date
}

export function useMedicationPhotos(profileId: string, subcollection = 'medicationPhotos') {
  const { user } = useAuth()
  const [photos, setPhotos] = useState<MedicationPhoto[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profileId) return
    const q = query(
      collection(db, 'profiles', profileId, subcollection),
      orderBy('createdAt', 'desc')
    )
    const unsub = onSnapshot(q, (snap) => {
      setPhotos(snap.docs.map((d) => ({ id: d.id, ...d.data() } as MedicationPhoto)))
      setLoading(false)
    }, () => setLoading(false))
    return unsub
  }, [profileId])

  const addPhoto = async (file: File, note: string) => {
    if (!user) return
    const path = `profiles/${profileId}/medicationPhotos/${Date.now()}_${file.name}`
    await uploadBytes(sRef(storage, path), file)
    const photoURL = await getDownloadURL(sRef(storage, path))
    await addDoc(collection(db, 'profiles', profileId, subcollection), {
      photoURL,
      storagePath: path,
      note: note.trim(),
      authorId: user.uid,
      authorName: user.displayName ?? 'Usuario',
      createdAt: serverTimestamp(),
    })
  }

  const removePhoto = async (photo: MedicationPhoto) => {
    await deleteDoc(doc(db, 'profiles', profileId, subcollection, photo.id))
    try { await deleteObject(sRef(storage, photo.storagePath)) } catch {}
  }

  return { photos, loading, addPhoto, removePhoto }
}
