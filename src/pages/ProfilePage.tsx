import { useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { ArrowLeft, ClipboardList, Camera, Calendar, Users, CalendarDays, Trash2, Pill } from 'lucide-react'
import { DailyLogTab } from '../components/profile/DailyLogTab'
import { MedicationsTab } from '../components/profile/MedicationsTab'
import { AppointmentsTab } from '../components/profile/AppointmentsTab'
import { MembersTab } from '../components/profile/MembersTab'
import { CalendarTab } from '../components/profile/CalendarTab'
import { useProfile } from '../hooks/useProfile'
import { useProfiles } from '../hooks/useProfiles'
import { useAuth } from '../contexts/AuthContext'

type Tab = 'log' | 'appointments' | 'historial' | 'medications' | 'calendar' | 'members'

const TABS: { id: Tab; label: string; icon: typeof ClipboardList }[] = [
  { id: 'log',          label: 'Notas',          icon: ClipboardList },
  { id: 'appointments', label: 'Citas',          icon: Calendar },
  { id: 'historial',    label: 'Historial',      icon: Camera },
  { id: 'medications',  label: 'Medicamentos',   icon: Pill },
  { id: 'calendar',     label: 'Calendario',     icon: CalendarDays },
  { id: 'members',      label: 'Familia',        icon: Users },
]

export function ProfilePage() {
  const { profileId } = useParams<{ profileId: string }>()
  const navigate = useNavigate()
  const [activeTab, setActiveTab] = useState<Tab>('log')
  const [selectedDate, setSelectedDate] = useState(new Date())
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false)
  const [deleting, setDeleting] = useState(false)
  const profile = useProfile(profileId ?? '')
  const { deleteProfile } = useProfiles()
  const { user } = useAuth()

  const isAdmin = !!profile && !!user && profile.createdBy === user.uid

  const handleDelete = async () => {
    if (!profileId) return
    setDeleting(true)
    await deleteProfile(profileId)
    navigate('/')
  }

  if (!profileId) return null

  const handleCalendarSelectDate = (date: Date) => {
    setSelectedDate(date)
    setActiveTab('log')
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      <header className="bg-white border-b border-gray-100 sticky top-0 z-10">
        <div className="max-w-lg mx-auto px-4 py-3 flex items-center gap-3">
          <button
            onClick={() => navigate('/')}
            className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
          >
            <ArrowLeft size={20} />
          </button>
          <div className="flex-1 min-w-0">
            <h1 className="font-bold text-gray-900 truncate">
              {profile?.name ?? 'Cuidados'}
            </h1>
          </div>
          {isAdmin && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              aria-label="Eliminar perfil"
              className="p-1.5 rounded-lg text-gray-300 hover:text-red-500 hover:bg-red-50 transition-colors"
            >
              <Trash2 size={18} />
            </button>
          )}
        </div>

        {/* Tabs — scroll horizontal en móvil */}
        <div className="max-w-lg mx-auto overflow-x-auto">
          <div className="flex min-w-max px-4">
            {TABS.map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex flex-col items-center gap-1 py-2.5 px-3 text-xs font-medium border-b-2 transition-colors whitespace-nowrap
                    ${activeTab === tab.id
                      ? 'border-emerald-600 text-emerald-700'
                      : 'border-transparent text-gray-400 hover:text-gray-600'
                    }`}
                >
                  <Icon size={18} />
                  {tab.label}
                </button>
              )
            })}
          </div>
        </div>
      </header>

      <div className="flex-1 max-w-lg mx-auto w-full px-4 py-4">
        {activeTab === 'log' && (
          <DailyLogTab
            profileId={profileId}
            selectedDate={selectedDate}
            onDateChange={setSelectedDate}
          />
        )}
        {activeTab === 'calendar' && (
          <CalendarTab
            profileId={profileId}
            selectedDate={selectedDate}
            onSelectDate={handleCalendarSelectDate}
          />
        )}
        {activeTab === 'historial' && (
          <MedicationsTab
            profileId={profileId}
            subcollection="historialPhotos"
            emptyTitle="Fotografiar historial médico"
            emptySubtitle="Informes, analíticas, recetas…"
          />
        )}
        {activeTab === 'medications' && (
          <MedicationsTab
            profileId={profileId}
            subcollection="medicationPhotos"
            emptyTitle="Fotografiar medicamentos"
            emptySubtitle="Haz una foto a la lista de medicación"
          />
        )}
        {activeTab === 'appointments' && <AppointmentsTab profileId={profileId} />}
        {activeTab === 'members' && <MembersTab profileId={profileId} />}
      </div>

      {/* Confirmación borrar perfil */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-black/50 flex items-end sm:items-center justify-center p-4">
          <div className="bg-white rounded-2xl w-full max-w-sm p-6 flex flex-col gap-4">
            <div className="flex flex-col gap-1">
              <h2 className="font-bold text-gray-900 text-lg">¿Eliminar perfil?</h2>
              <p className="text-gray-500 text-sm">
                Se eliminará <strong>{profile?.name}</strong> y toda su información. Esta acción no se puede deshacer.
              </p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-3 rounded-xl border border-gray-200 font-medium text-gray-700 hover:bg-gray-50 transition-colors"
              >
                Cancelar
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 py-3 rounded-xl bg-red-600 font-medium text-white hover:bg-red-700 transition-colors disabled:opacity-50"
              >
                {deleting ? 'Eliminando…' : 'Eliminar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
