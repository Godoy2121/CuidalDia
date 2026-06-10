import { useRef, useState } from 'react'
import { Camera, Image, X, Trash2, NotebookPen } from 'lucide-react'
import { useMedicationPhotos } from '../../hooks/useMedicationPhotos'
import type { MedicationPhoto } from '../../hooks/useMedicationPhotos'

interface Props {
  profileId: string
  subcollection: string
  emptyTitle: string
  emptySubtitle: string
}

export function MedicationsTab({ profileId, subcollection, emptyTitle, emptySubtitle }: Props) {
  const { photos, loading, addPhoto, removePhoto } = useMedicationPhotos(profileId, subcollection)
  const cameraInputRef = useRef<HTMLInputElement>(null)
  const galleryInputRef = useRef<HTMLInputElement>(null)

  const [pending, setPending] = useState<{ file: File; preview: string } | null>(null)
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [viewing, setViewing] = useState<MedicationPhoto | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setPending({ file, preview: URL.createObjectURL(file) })
    setNote('')
    e.target.value = ''
  }

  const handleSave = async () => {
    if (!pending) return
    setSaving(true)
    await addPhoto(pending.file, note)
    URL.revokeObjectURL(pending.preview)
    setPending(null)
    setNote('')
    setSaving(false)
  }

  const handleCancel = () => {
    if (pending) URL.revokeObjectURL(pending.preview)
    setPending(null)
    setNote('')
  }

  const formatDate = (date: unknown) => {
    try {
      const d = date instanceof Date ? date : new Date((date as { seconds: number }).seconds * 1000)
      return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' })
    } catch { return '' }
  }

  if (loading) {
    return (
      <div className="flex flex-col gap-3">
        {[1, 2].map((i) => <div key={i} className="bg-white rounded-2xl h-40 animate-pulse border border-gray-100" />)}
      </div>
    )
  }

  return (
    <div className="flex flex-col gap-4">

      {/* Estado vacío */}
      {photos.length === 0 && !pending && (
        <div className="flex flex-col items-center justify-center py-10 gap-5">
          <div className="text-center">
            <p className="font-semibold text-gray-800 text-lg">{emptyTitle}</p>
            <p className="text-sm text-gray-500 mt-0.5">{emptySubtitle}</p>
          </div>
          <div className="flex gap-3 w-full max-w-xs">
            <button
              onClick={() => cameraInputRef.current?.click()}
              className="flex-1 flex flex-col items-center gap-2 py-5 rounded-2xl border-2 border-dashed border-emerald-200 bg-emerald-50 hover:bg-emerald-100 hover:border-emerald-400 transition-colors active:scale-95"
            >
              <Camera size={28} className="text-emerald-600" />
              <span className="text-sm font-medium text-emerald-700">Hacer foto</span>
            </button>
            <button
              onClick={() => galleryInputRef.current?.click()}
              className="flex-1 flex flex-col items-center gap-2 py-5 rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 hover:bg-gray-100 hover:border-gray-300 transition-colors active:scale-95"
            >
              <Image size={28} className="text-gray-500" />
              <span className="text-sm font-medium text-gray-600">Galería</span>
            </button>
          </div>
        </div>
      )}

      {/* Lista de fotos */}
      {photos.length > 0 && !pending && (
        <>
          <div className="flex gap-2">
            <button
              onClick={() => cameraInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed border-emerald-200 text-emerald-700 hover:border-emerald-400 hover:bg-emerald-50 transition-colors font-medium"
            >
              <Camera size={17} />
              Hacer foto
            </button>
            <button
              onClick={() => galleryInputRef.current?.click()}
              className="flex-1 flex items-center justify-center gap-2 py-3 rounded-2xl border-2 border-dashed border-gray-200 text-gray-600 hover:border-gray-300 hover:bg-gray-50 transition-colors font-medium"
            >
              <Image size={17} />
              Galería
            </button>
          </div>

          <div className="flex flex-col gap-3">
            {photos.map((photo) => (
              <div key={photo.id} className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
                <button className="w-full block" onClick={() => setViewing(photo)}>
                  <img src={photo.photoURL} alt="" className="w-full object-cover max-h-64" />
                </button>
                <div className="px-4 py-3 flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <p className="text-xs text-gray-400">{formatDate(photo.createdAt)}</p>
                    {photo.note && (
                      <p className="text-sm text-gray-700 mt-0.5 flex items-start gap-1.5">
                        <NotebookPen size={13} className="text-gray-400 mt-0.5 shrink-0" />
                        {photo.note}
                      </p>
                    )}
                  </div>
                  <button
                    onClick={() => removePhoto(photo)}
                    aria-label="Eliminar foto"
                    className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Vista previa antes de guardar */}
      {pending && (
        <div className="flex flex-col gap-3">
          <div className="bg-white rounded-2xl overflow-hidden border border-gray-100 shadow-sm">
            <img src={pending.preview} alt="Vista previa" className="w-full object-cover max-h-72" />
            <div className="p-4 flex flex-col gap-3">
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Nota opcional…"
                rows={2}
                className="w-full text-sm border border-gray-200 rounded-xl px-3 py-2 resize-none focus:outline-none focus:ring-2 focus:ring-emerald-400 placeholder:text-gray-400"
              />
              <div className="flex gap-2">
                <button
                  onClick={handleCancel}
                  className="flex-1 py-2.5 rounded-xl border border-gray-200 text-gray-600 font-medium hover:bg-gray-50 transition-colors"
                >
                  Cancelar
                </button>
                <button
                  onClick={handleSave}
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-700 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                >
                  {saving
                    ? <><div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />Guardando…</>
                    : 'Guardar foto'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Cámara trasera */}
      <input ref={cameraInputRef} type="file" accept="image/*" capture="environment" className="hidden" onChange={handleFileChange} />
      {/* Galería */}
      <input ref={galleryInputRef} type="file" accept="image/*" className="hidden" onChange={handleFileChange} />

      {/* Visor pantalla completa */}
      {viewing && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col" onClick={() => setViewing(null)}>
          <div className="flex items-center justify-between px-4 py-3 bg-black/60">
            <p className="text-white text-sm">{formatDate(viewing.createdAt)}</p>
            <button className="p-2 text-white"><X size={22} /></button>
          </div>
          <div className="flex-1 flex items-center justify-center p-2">
            <img
              src={viewing.photoURL}
              alt=""
              className="max-w-full max-h-full object-contain rounded-lg"
              onClick={(e) => e.stopPropagation()}
            />
          </div>
          {viewing.note && (
            <div className="px-4 py-3 bg-black/60">
              <p className="text-white text-sm">{viewing.note}</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
