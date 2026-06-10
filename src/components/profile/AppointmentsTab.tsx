import { useState } from 'react'
import { Calendar, Plus, MapPin, User, Clock, Trash2 } from 'lucide-react'
import { format, isPast } from 'date-fns'
import { es } from 'date-fns/locale'
import { useAppointments } from '../../hooks/useAppointments'
import { Button } from '../ui/Button'
import { Input } from '../ui/Input'
import { Modal } from '../ui/Modal'
import { Card } from '../ui/Card'

interface Props {
  profileId: string
}

export function AppointmentsTab({ profileId }: Props) {
  const { appointments, loading, addAppointment, deleteAppointment } = useAppointments(profileId)
  const [showModal, setShowModal] = useState(false)
  const [title, setTitle] = useState('')
  const [datetime, setDatetime] = useState('')
  const [doctor, setDoctor] = useState('')
  const [location, setLocation] = useState('')
  const [notes, setNotes] = useState('')
  const [saving, setSaving] = useState(false)

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim() || !datetime) return
    setSaving(true)
    await addAppointment({
      profileId,
      title: title.trim(),
      datetime: new Date(datetime),
      doctor: doctor.trim(),
      location: location.trim(),
      notes: notes.trim(),
    })
    setSaving(false)
    setTitle(''); setDatetime(''); setDoctor(''); setLocation(''); setNotes('')
    setShowModal(false)
  }

  const upcoming = appointments.filter((a) => !isPast(a.datetime))
  const past = appointments.filter((a) => isPast(a.datetime))

  return (
    <div className="flex flex-col gap-4">
      <Button onClick={() => setShowModal(true)} className="w-full">
        <Plus size={18} />
        Añadir cita médica
      </Button>

      {loading ? (
        <div className="flex flex-col gap-2">
          {[1, 2].map((i) => <div key={i} className="bg-white rounded-xl h-20 animate-pulse border border-gray-100" />)}
        </div>
      ) : appointments.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <Calendar size={40} className="mx-auto mb-2 opacity-30" />
          <p className="font-medium">Sin citas registradas</p>
          <p className="text-sm">Añade revisiones y consultas</p>
        </div>
      ) : (
        <div className="flex flex-col gap-4">
          {upcoming.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Próximas</h3>
              <div className="flex flex-col gap-2">
                {upcoming.map((apt) => (
                  <AppointmentCard key={apt.id} appointment={apt} onDelete={() => deleteAppointment(apt.id)} />
                ))}
              </div>
            </div>
          )}
          {past.length > 0 && (
            <div>
              <h3 className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Pasadas</h3>
              <div className="flex flex-col gap-2 opacity-60">
                {past.slice(0, 5).map((apt) => (
                  <AppointmentCard key={apt.id} appointment={apt} onDelete={() => deleteAppointment(apt.id)} />
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      <Modal open={showModal} onClose={() => setShowModal(false)} title="Nueva cita médica">
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <Input
            label="Especialidad / Motivo"
            placeholder="Ej: Revisión cardiología"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            autoFocus
          />
          <Input
            label="Fecha y hora"
            type="datetime-local"
            value={datetime}
            onChange={(e) => setDatetime(e.target.value)}
            required
          />
          <Input
            label="Médico (opcional)"
            placeholder="Ej: Dr. García"
            value={doctor}
            onChange={(e) => setDoctor(e.target.value)}
          />
          <Input
            label="Centro / Lugar (opcional)"
            placeholder="Ej: Hospital La Paz"
            value={location}
            onChange={(e) => setLocation(e.target.value)}
          />
          <Input
            label="Notas (opcional)"
            placeholder="Ej: Llevar últimas analíticas"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
          />
          <Button type="submit" loading={saving} className="w-full">
            Guardar cita
          </Button>
        </form>
      </Modal>
    </div>
  )
}

function AppointmentCard({ appointment, onDelete }: { appointment: import('../../types').Appointment; onDelete: () => void }) {
  return (
    <Card>
      <div className="p-4 flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center shrink-0">
          <Calendar size={18} className="text-emerald-600" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="font-semibold text-gray-900">{appointment.title}</p>
          <div className="flex items-center gap-1 text-sm text-emerald-700 mt-0.5">
            <Clock size={13} />
            <span className="capitalize">
              {format(appointment.datetime, "EEEE d 'de' MMMM, HH:mm", { locale: es })}
            </span>
          </div>
          {appointment.doctor && (
            <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
              <User size={11} />
              {appointment.doctor}
            </div>
          )}
          {appointment.location && (
            <div className="flex items-center gap-1 text-xs text-gray-400">
              <MapPin size={11} />
              {appointment.location}
            </div>
          )}
          {appointment.notes && (
            <p className="text-xs text-gray-400 mt-1">{appointment.notes}</p>
          )}
        </div>
        <button
          onClick={onDelete}
          aria-label="Eliminar cita"
          className="p-1.5 text-gray-300 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors shrink-0"
        >
          <Trash2 size={16} />
        </button>
      </div>
    </Card>
  )
}
