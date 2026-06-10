import { useState } from 'react'
import { format } from 'date-fns'
import { es } from 'date-fns/locale'
import { Plus, Pill, Utensils, Droplets, Smile, AlertTriangle, MessageSquare, ChevronLeft, ChevronRight } from 'lucide-react'
import { useDailyLogs } from '../../hooks/useDailyLogs'
import { Button } from '../ui/Button'
import { Modal } from '../ui/Modal'
import type { DailyLog } from '../../types'

const LOG_TYPES: { id: DailyLog['type']; label: string; icon: typeof Pill; color: string }[] = [
  { id: 'medication', label: 'Medicación', icon: Pill, color: 'text-blue-600 bg-blue-50' },
  { id: 'meal', label: 'Comida', icon: Utensils, color: 'text-orange-600 bg-orange-50' },
  { id: 'hygiene', label: 'Higiene', icon: Droplets, color: 'text-cyan-600 bg-cyan-50' },
  { id: 'mood', label: 'Estado', icon: Smile, color: 'text-yellow-600 bg-yellow-50' },
  { id: 'incident', label: 'Incidencia', icon: AlertTriangle, color: 'text-red-600 bg-red-50' },
  { id: 'general', label: 'Nota', icon: MessageSquare, color: 'text-gray-600 bg-gray-100' },
]

function getTypeStyle(type: DailyLog['type']) {
  return LOG_TYPES.find((t) => t.id === type) ?? LOG_TYPES[5]
}

interface Props {
  profileId: string
  selectedDate: Date
  onDateChange: (date: Date) => void
}

export function DailyLogTab({ profileId, selectedDate, onDateChange }: Props) {
  const dateStr = format(selectedDate, 'yyyy-MM-dd')
  const { logs, loading, addLog } = useDailyLogs(profileId, dateStr)

  const [showModal, setShowModal] = useState(false)
  const [selectedType, setSelectedType] = useState<DailyLog['type']>('general')
  const [content, setContent] = useState('')
  const [saving, setSaving] = useState(false)

  const prevDay = () => {
    const n = new Date(selectedDate)
    n.setDate(n.getDate() - 1)
    onDateChange(n)
  }
  const nextDay = () => {
    const n = new Date(selectedDate)
    n.setDate(n.getDate() + 1)
    onDateChange(n)
  }

  const isToday = format(selectedDate, 'yyyy-MM-dd') === format(new Date(), 'yyyy-MM-dd')

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!content.trim()) return
    setSaving(true)
    await addLog(selectedType, content.trim())
    setSaving(false)
    setContent('')
    setShowModal(false)
  }

  return (
    <div className="flex flex-col gap-4">
      {/* Date navigator */}
      <div className="flex items-center justify-between bg-white rounded-2xl p-3 border border-gray-100">
        <button onClick={prevDay} className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors">
          <ChevronLeft size={20} />
        </button>
        <div className="text-center">
          <p className="font-semibold text-gray-900 capitalize">
            {isToday ? 'Hoy' : format(selectedDate, 'EEEE', { locale: es })}
          </p>
          <p className="text-sm text-gray-400">
            {format(selectedDate, "d 'de' MMMM", { locale: es })}
          </p>
        </div>
        <button
          onClick={nextDay}
          className="p-2 rounded-lg hover:bg-gray-100 text-gray-500 transition-colors"
        >
          <ChevronRight size={20} />
        </button>
      </div>

      <Button onClick={() => setShowModal(true)} className="w-full">
        <Plus size={18} />
        Añadir anotación
      </Button>

      {loading ? (
        <div className="flex flex-col gap-2">
          {[1, 2, 3].map((i) => <div key={i} className="bg-white rounded-xl h-16 animate-pulse border border-gray-100" />)}
        </div>
      ) : logs.length === 0 ? (
        <div className="text-center py-12 text-gray-400">
          <MessageSquare size={40} className="mx-auto mb-2 opacity-30" />
          <p className="font-medium">Sin anotaciones {isToday ? 'hoy' : 'este día'}</p>
          <p className="text-sm">Añade la primera para este día</p>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          {logs.map((log) => {
            const type = getTypeStyle(log.type)
            const Icon = type.icon
            return (
              <div key={log.id} className="bg-white rounded-xl p-3.5 border border-gray-100 flex items-start gap-3 animate-in fade-in slide-in-from-top-1 duration-200">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${type.color}`}>
                  <Icon size={16} />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-gray-500">{type.label}</span>
                    <span className="text-xs text-gray-400 shrink-0">
                      {log.createdAt
                        ? format(log.createdAt instanceof Date ? log.createdAt : (log.createdAt as { toDate(): Date }).toDate?.() ?? new Date(), 'HH:mm')
                        : format(new Date(), 'HH:mm')}
                    </span>
                  </div>
                  <p className="text-sm text-gray-800 mt-0.5">{log.content}</p>
                  <p className="text-xs text-gray-400 mt-1">— {log.authorName}</p>
                </div>
              </div>
            )
          })}
        </div>
      )}

      <Modal open={showModal} onClose={() => { setShowModal(false); setSelectedType('general') }} title="Nueva anotación">
        <form onSubmit={handleSave} className="flex flex-col gap-4">
          <div>
            <p className="text-sm font-medium text-gray-700 mb-2">Tipo</p>
            <div className="grid grid-cols-3 gap-2">
              {LOG_TYPES.map((t) => {
                const Icon = t.icon
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setSelectedType(t.id)}
                    className={`flex flex-col items-center gap-1 p-3 rounded-xl border-2 text-xs font-medium transition-all
                      ${selectedType === t.id ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-gray-200 text-gray-500 hover:border-gray-300'}`}
                  >
                    <Icon size={18} />
                    {t.label}
                  </button>
                )
              })}
            </div>
          </div>
          <div>
            <label className="text-sm font-medium text-gray-700 block mb-1">Descripción</label>
            <textarea
              className="w-full px-4 py-2.5 rounded-xl border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-transparent resize-none"
              rows={3}
              placeholder="Describe lo que ha pasado..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              required
              autoFocus
            />
          </div>
          <Button type="submit" loading={saving} className="w-full">
            Guardar
          </Button>
        </form>
      </Modal>
    </div>
  )
}
