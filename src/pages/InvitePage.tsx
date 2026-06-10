import { useEffect, useState, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Heart, Check, AlertCircle, Loader } from 'lucide-react'
import { useAuth } from '../contexts/AuthContext'
import { useProfiles } from '../hooks/useProfiles'
import { Button } from '../components/ui/Button'

function SuccessScreen({ profileId }: { profileId: string | null }) {
  const navigate = useNavigate()
  const [seconds, setSeconds] = useState(3)
  const go = useCallback(() => navigate(profileId ? `/profile/${profileId}` : '/'), [profileId, navigate])

  useEffect(() => {
    if (seconds === 0) { go(); return }
    const t = setTimeout(() => setSeconds((s) => s - 1), 1000)
    return () => clearTimeout(t)
  }, [seconds, go])

  return (
    <div className="flex flex-col items-center gap-4">
      <div className="w-16 h-16 bg-emerald-100 rounded-full flex items-center justify-center">
        <Check size={30} className="text-emerald-600" />
      </div>
      <div>
        <h2 className="text-xl font-bold text-gray-900 mb-1">¡Ya eres parte del grupo!</h2>
        <p className="text-gray-500 text-sm">Ahora puedes ver y anotar los cuidados.</p>
      </div>
      <Button onClick={go} size="lg" className="w-full">
        Entrar a la app ({seconds})
      </Button>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
      <path d="M17.64 9.205c0-.639-.057-1.252-.164-1.841H9v3.481h4.844a4.14 4.14 0 0 1-1.796 2.716v2.259h2.908c1.702-1.567 2.684-3.875 2.684-6.615Z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.18l-2.908-2.259c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18Z" fill="#34A853"/>
      <path d="M3.964 10.71A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.71V4.958H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.042l3.007-2.332Z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.958L3.964 7.29C4.672 5.163 6.656 3.58 9 3.58Z" fill="#EA4335"/>
    </svg>
  )
}

export function InvitePage() {
  const { inviteId } = useParams<{ inviteId: string }>()
  const { user, loginWithGoogle } = useAuth()
  const { joinProfile } = useProfiles()
  const navigate = useNavigate()

  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [googleLoading, setGoogleLoading] = useState(false)
  const [error, setError] = useState('')
  const [profileId, setProfileId] = useState<string | null>(null)

  // En cuanto hay usuario y el invite está pendiente, procesar
  useEffect(() => {
    if (user && inviteId && status === 'idle') {
      handleJoin()
    }
  }, [user, inviteId, status])

  const handleJoin = async () => {
    if (!inviteId) return
    setStatus('loading')
    try {
      const id = await joinProfile(inviteId)
      setProfileId(id ?? null)
      setStatus('success')
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Error al unirse')
      setStatus('error')
    }
  }

  const handleGoogle = async () => {
    setGoogleLoading(true)
    try {
      await loginWithGoogle()
      // onAuthStateChanged actualiza user → el useEffect de arriba dispara handleJoin
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : ''
      if (!msg.includes('popup-closed-by-user') && !msg.includes('cancelled-popup-request')) {
        setError('No se pudo iniciar sesión. Inténtalo de nuevo.')
      }
    } finally {
      setGoogleLoading(false)
    }
  }

  // No logueado → mostrar pantalla de invitación con Google inline
  if (!user && status === 'idle') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center p-4">
        <div className="w-full max-w-xs">
          <div className="text-center mb-8">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-600 rounded-2xl mb-4 shadow-lg">
              <Heart size={30} className="text-white" fill="white" />
            </div>
            <h1 className="text-2xl font-bold text-gray-900">CuidalDía</h1>
            <p className="text-gray-500 text-sm mt-1">Te han invitado a un grupo de cuidado</p>
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 flex flex-col gap-3">
            <p className="text-sm text-gray-600 text-center">
              Entra con tu cuenta de Google para unirte
            </p>
            <button
              onClick={handleGoogle}
              disabled={googleLoading}
              className="w-full flex items-center justify-center gap-3 px-4 py-3.5 rounded-xl border border-gray-200 bg-white text-sm font-medium text-gray-700 hover:bg-gray-50 transition-colors disabled:opacity-50 shadow-sm"
            >
              {googleLoading ? (
                <svg className="animate-spin h-4 w-4 text-gray-400" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"/>
                </svg>
              ) : <GoogleIcon />}
              Continuar con Google
            </button>
            {error && <p className="text-xs text-red-500 text-center">{error}</p>}
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-teal-100 flex items-center justify-center p-4">
      <div className="w-full max-w-xs text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-600 rounded-2xl mb-6 shadow-lg">
          <Heart size={30} className="text-white" fill="white" />
        </div>

        {(status === 'loading' || status === 'idle') && (
          <div className="flex flex-col items-center gap-3">
            <Loader size={28} className="text-emerald-600 animate-spin" />
            <p className="text-gray-600">Uniéndose al grupo...</p>
          </div>
        )}

        {status === 'success' && (
          <SuccessScreen profileId={profileId} />
        )}

        {status === 'error' && (
          <div className="flex flex-col items-center gap-4">
            <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
              <AlertCircle size={30} className="text-red-500" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-gray-900 mb-1">Enlace no válido</h2>
              <p className="text-red-500 text-sm">{error}</p>
            </div>
            <Button onClick={() => navigate('/')} variant="secondary" size="lg" className="w-full">
              Ir al inicio
            </Button>
          </div>
        )}
      </div>
    </div>
  )
}
