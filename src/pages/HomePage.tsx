import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Plus, Heart, Clock, Users, ChevronRight, LogOut, Download, X } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useProfiles } from '../hooks/useProfiles'
import { useFontSize } from '../hooks/useFontSize'
import { useInstallPrompt } from '../hooks/useInstallPrompt'
import { Button } from '../components/ui/Button'
import { Card } from '../components/ui/Card'
import { Modal } from '../components/ui/Modal'
import { Input } from '../components/ui/Input'
import { formatDistanceToNow } from 'date-fns'
import { es } from 'date-fns/locale'

export function HomePage() {
  const { user, logout } = useAuth()
  const { profiles, loading, createProfile } = useProfiles()
  const { increase, decrease, isMin, isMax } = useFontSize()
  const { canInstall, install, dismiss } = useInstallPrompt()
  const navigate = useNavigate()

  const [showNew, setShowNew] = useState(false)
  const [newName, setNewName] = useState('')
  const [newNotes, setNewNotes] = useState('')
  const [creating, setCreating] = useState(false)

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newName.trim()) return
    setCreating(true)
    const id = await createProfile(newName.trim(), newNotes.trim())
    setCreating(false)
    setShowNew(false)
    setNewName('')
    setNewNotes('')
    if (id) navigate(`/profile/${id}`)
  }

  const avatarLetter = (name: string) => name.charAt(0).toUpperCase()

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-emerald-600 rounded-lg flex items-center justify-center">
              <Heart size={16} className="text-white" fill="white" />
            </div>
            <span className="font-bold text-gray-900">CuidalDía</span>
          </div>

          <div className="flex items-center gap-1">
            {/* Control de tamaño de fuente */}
            <div className="flex items-center gap-0.5 bg-gray-100 rounded-xl p-1 mr-1">
              <button
                onClick={decrease}
                disabled={isMin}
                aria-label="Reducir texto"
                title="Texto más pequeño"
                className="px-2 py-1 rounded-lg text-gray-600 text-xs font-bold hover:bg-white hover:shadow-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed min-h-0"
              >
                A−
              </button>
              <button
                onClick={increase}
                disabled={isMax}
                aria-label="Aumentar texto"
                title="Texto más grande"
                className="px-2 py-1 rounded-lg text-gray-600 text-base font-bold hover:bg-white hover:shadow-sm transition-all disabled:opacity-30 disabled:cursor-not-allowed min-h-0"
              >
                A+
              </button>
            </div>

            <div className="w-8 h-8 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-semibold text-sm">
              {user?.displayName?.charAt(0).toUpperCase() ?? '?'}
            </div>
            <button
              onClick={logout}
              aria-label="Cerrar sesión"
              className="p-1.5 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
            >
              <LogOut size={18} />
            </button>
          </div>
        </div>
      </header>

      {/* Banner instalar app */}
      {canInstall && (
        <div className="bg-emerald-600 text-white">
          <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
            <Download size={20} className="shrink-0" />
            <div className="flex-1 min-w-0">
              <p className="font-medium text-sm">Instalar CuidalDía</p>
              <p className="text-xs text-emerald-100">Accede más rápido desde la pantalla de inicio</p>
            </div>
            <button
              onClick={install}
              className="bg-white text-emerald-700 font-semibold text-sm px-3 py-1.5 rounded-lg shrink-0"
            >
              Instalar
            </button>
            <button onClick={dismiss} aria-label="Cerrar" className="text-emerald-200 hover:text-white p-1 shrink-0">
              <X size={18} />
            </button>
          </div>
        </div>
      )}

      <main className="max-w-lg mx-auto px-4 py-6">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-gray-900">
            Hola, {user?.displayName?.split(' ')[0] ?? 'familiar'} 👋
          </h2>
          <p className="text-gray-500 text-sm mt-0.5">
            {profiles.length === 0
              ? 'Empieza añadiendo a quien quieres cuidar'
              : `Tienes ${profiles.length} perfil${profiles.length > 1 ? 'es' : ''} activo${profiles.length > 1 ? 's' : ''}`}
          </p>
        </div>

        {loading ? (
          <div className="flex flex-col gap-3">
            {[1, 2].map((i) => (
              <div key={i} className="bg-white rounded-2xl h-24 animate-pulse border border-gray-100" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {profiles.map((profile) => (
              <Card key={profile.id} onClick={() => navigate(`/profile/${profile.id}`)}>
                <div className="p-4 flex items-center gap-4">
                  <div className="w-14 h-14 rounded-2xl bg-emerald-100 flex items-center justify-center text-emerald-700 text-2xl font-bold shrink-0">
                    {avatarLetter(profile.name)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold text-gray-900 text-base truncate">{profile.name}</h3>
                    {profile.notes && (
                      <p className="text-sm text-gray-500 truncate mt-0.5">{profile.notes}</p>
                    )}
                    <div className="flex items-center gap-3 mt-1.5">
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Users size={12} />
                        Familia
                      </span>
                      <span className="flex items-center gap-1 text-xs text-gray-400">
                        <Clock size={12} />
                        {profile.createdAt
                          ? formatDistanceToNow(profile.createdAt instanceof Date ? profile.createdAt : new Date(), { addSuffix: true, locale: es })
                          : 'Reciente'}
                      </span>
                    </div>
                  </div>
                  <ChevronRight size={20} className="text-gray-300 shrink-0" />
                </div>
              </Card>
            ))}

            <button
              onClick={() => setShowNew(true)}
              className="flex items-center gap-3 p-4 rounded-2xl border-2 border-dashed border-gray-200 text-gray-400 hover:border-emerald-300 hover:text-emerald-600 transition-colors"
            >
              <div className="w-14 h-14 rounded-2xl bg-gray-50 flex items-center justify-center">
                <Plus size={24} />
              </div>
              <div className="text-left">
                <p className="font-medium">Añadir persona</p>
                <p className="text-sm">Registra un nuevo familiar o ser querido</p>
              </div>
            </button>
          </div>
        )}
      </main>

      <Modal open={showNew} onClose={() => setShowNew(false)} title="Añadir persona a cuidar">
        <form onSubmit={handleCreate} className="flex flex-col gap-4">
          <Input
            label="Nombre"
            placeholder="Ej: Abuela Carmen"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
            autoFocus
          />
          <Input
            label="Notas (opcional)"
            placeholder="Ej: Ingresada en Residencia El Pinar"
            value={newNotes}
            onChange={(e) => setNewNotes(e.target.value)}
          />
          <Button type="submit" loading={creating} size="lg" className="w-full">
            Crear perfil
          </Button>
        </form>
      </Modal>
    </div>
  )
}
