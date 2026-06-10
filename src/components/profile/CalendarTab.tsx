import { useState } from 'react'
import { format, startOfMonth, endOfMonth, eachDayOfInterval, getDay, isToday, isSameDay, addMonths, subMonths } from 'date-fns'
import { es } from 'date-fns/locale'
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react'
import { useMonthLogs } from '../../hooks/useMonthLogs'
import { useAppointments } from '../../hooks/useAppointments'
import type { DailyLog, Appointment } from '../../types'

const DOT_COLORS: Record<DailyLog['type'], string> = {
  medication: 'bg-blue-500',
  meal:       'bg-orange-400',
  hygiene:    'bg-cyan-400',
  mood:       'bg-yellow-400',
  incident:   'bg-red-500',
  general:    'bg-gray-400',
}

const TYPE_LABELS: Record<DailyLog['type'], string> = {
  medication: 'Medicación',
  meal:       'Comida',
  hygiene:    'Higiene',
  mood:       'Estado de ánimo',
  incident:   'Incidencia',
  general:    'Nota general',
}

const WEEKDAYS = ['L', 'M', 'X', 'J', 'V', 'S', 'D']

interface Props {
  profileId: string
  selectedDate: Date
  onSelectDate: (date: Date) => void
}

export function CalendarTab({ profileId, selectedDate, onSelectDate }: Props) {
  const [viewMonth, setViewMonth] = useState(() => startOfMonth(new Date()))
  const { logMap } = useMonthLogs(profileId, viewMonth)
  const { appointments } = useAppointments(profileId)

  // Set de fechas con citas → "yyyy-MM-dd"
  const appointmentDates = new Set(
    appointments.map((a) => format(a.datetime, 'yyyy-MM-dd'))
  )

  // Citas del mes visible
  const monthStart = format(startOfMonth(viewMonth), 'yyyy-MM-dd')
  const monthEnd   = format(endOfMonth(viewMonth), 'yyyy-MM-dd')
  const appointmentsThisMonth = appointments.filter((a) => {
    const d = format(a.datetime, 'yyyy-MM-dd')
    return d >= monthStart && d <= monthEnd
  })

  const days = eachDayOfInterval({ start: startOfMonth(viewMonth), end: endOfMonth(viewMonth) })
  const firstDayOfWeek = (getDay(days[0]) + 6) % 7

  return (
    <div className="flex flex-col gap-4">
      {/* Calendario */}
      <div className="bg-white rounded-2xl border border-gray-100 overflow-hidden">
        {/* Cabecera mes */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-gray-50">
          <button onClick={() => setViewMonth((m) => startOfMonth(subMonths(m, 1)))}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center">
            <ChevronLeft size={20} />
          </button>
          <h3 className="font-semibold text-gray-900 capitalize">
            {format(viewMonth, 'MMMM yyyy', { locale: es })}
          </h3>
          <button onClick={() => setViewMonth((m) => startOfMonth(addMonths(m, 1)))}
            className="p-2 rounded-xl hover:bg-gray-100 text-gray-500 transition-colors min-w-[44px] min-h-[44px] flex items-center justify-center">
            <ChevronRight size={20} />
          </button>
        </div>

        <div className="p-3">
          {/* Días de la semana */}
          <div className="grid grid-cols-7 mb-1">
            {WEEKDAYS.map((d) => (
              <div key={d} className="text-center text-sm font-semibold text-gray-400 py-1">
                {d}
              </div>
            ))}
          </div>

          {/* Grid de días */}
          <div className="grid grid-cols-7 gap-y-1">
            {Array.from({ length: firstDayOfWeek }).map((_, i) => <div key={`pad-${i}`} />)}

            {days.map((day) => {
              const dateStr     = format(day, 'yyyy-MM-dd')
              const types       = logMap[dateStr] ?? []
              const hasAppt     = appointmentDates.has(dateStr)
              const isSelected  = isSameDay(day, selectedDate)
              const today       = isToday(day)

              return (
                <button
                  key={dateStr}
                  onClick={() => onSelectDate(day)}
                  className={`
                    flex flex-col items-center py-1.5 rounded-xl transition-all min-h-[44px] justify-center
                    ${isSelected ? 'bg-emerald-600' : today ? 'bg-emerald-50' : 'hover:bg-gray-50'}
                  `}
                >
                  <span className={`text-base font-medium leading-none
                    ${isSelected ? 'text-white' : today ? 'text-emerald-700' : 'text-gray-700'}
                  `}>
                    {format(day, 'd')}
                  </span>

                  {/* Puntos: logs + cita */}
                  <div className="flex gap-0.5 mt-1 h-2 items-center justify-center">
                    {types.slice(0, 2).map((type, i) => (
                      <div key={i} className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-white/80' : DOT_COLORS[type]}`} />
                    ))}
                    {hasAppt && (
                      <div className={`w-1.5 h-1.5 rounded-sm ${isSelected ? 'bg-white/80' : 'bg-amber-500'}`} />
                    )}
                  </div>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Citas del mes */}
      {appointmentsThisMonth.length > 0 && (
        <div className="bg-white rounded-2xl border border-gray-100 p-4">
          <div className="flex items-center gap-2 mb-3">
            <div className="w-2.5 h-2.5 rounded-sm bg-amber-500 shrink-0" />
            <p className="font-semibold text-gray-900">
              Citas este mes ({appointmentsThisMonth.length})
            </p>
          </div>
          <div className="flex flex-col gap-2">
            {appointmentsThisMonth.map((apt) => (
              <button
                key={apt.id}
                onClick={() => onSelectDate(apt.datetime)}
                className="flex items-start gap-3 text-left hover:bg-gray-50 rounded-xl p-2 transition-colors"
              >
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center shrink-0">
                  <Calendar size={18} className="text-amber-600" />
                </div>
                <div>
                  <p className="text-base font-medium text-gray-900">{apt.title}</p>
                  <p className="text-sm text-amber-700 capitalize">
                    {format(apt.datetime, "EEEE d 'de' MMMM, HH:mm", { locale: es })}
                  </p>
                  {apt.doctor && <p className="text-sm text-gray-400">{apt.doctor}</p>}
                </div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Leyenda */}
      <div className="bg-white rounded-2xl border border-gray-100 p-4">
        <p className="text-sm font-semibold text-gray-500 uppercase tracking-wide mb-3">Leyenda</p>
        <div className="grid grid-cols-2 gap-2">
          {(Object.entries(DOT_COLORS) as [DailyLog['type'], string][]).map(([type, color]) => (
            <div key={type} className="flex items-center gap-2">
              <div className={`w-3 h-3 rounded-full shrink-0 ${color}`} />
              <span className="text-sm text-gray-600">{TYPE_LABELS[type]}</span>
            </div>
          ))}
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-sm shrink-0 bg-amber-500" />
            <span className="text-sm text-gray-600">Cita médica</span>
          </div>
        </div>
      </div>

      {/* Resumen del día seleccionado */}
      <SelectedDaySummary
        date={selectedDate}
        logMap={logMap}
        appointments={appointments}
        onGoToLog={() => onSelectDate(selectedDate)}
      />
    </div>
  )
}

function SelectedDaySummary({
  date, logMap, appointments, onGoToLog
}: {
  date: Date
  logMap: Record<string, DailyLog['type'][]>
  appointments: Appointment[]
  onGoToLog: () => void
}) {
  const dateStr  = format(date, 'yyyy-MM-dd')
  const types    = logMap[dateStr] ?? []
  const dayApts  = appointments.filter((a) => format(a.datetime, 'yyyy-MM-dd') === dateStr)
  const today    = isToday(date)
  const isEmpty  = types.length === 0 && dayApts.length === 0

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-4">
      <div className="flex items-center justify-between mb-3">
        <div>
          <p className="font-semibold text-gray-900 capitalize">
            {today ? 'Hoy' : format(date, "EEEE d 'de' MMMM", { locale: es })}
          </p>
        </div>
        <button onClick={onGoToLog} className="text-sm text-emerald-600 font-medium hover:text-emerald-700 min-h-[44px] flex items-center">
          Ver notas →
        </button>
      </div>

      {isEmpty ? (
        <p className="text-base text-gray-400">Sin anotaciones ni citas</p>
      ) : (
        <div className="flex flex-col gap-2">
          {types.length > 0 && (
            <div className="flex flex-wrap gap-1.5">
              {types.map((type) => (
                <span key={type} className="inline-flex items-center gap-1.5 text-sm bg-gray-50 border border-gray-100 text-gray-600 px-2.5 py-1 rounded-full">
                  <div className={`w-2 h-2 rounded-full ${DOT_COLORS[type]}`} />
                  {TYPE_LABELS[type]}
                </span>
              ))}
            </div>
          )}
          {dayApts.map((apt) => (
            <div key={apt.id} className="flex items-center gap-2 bg-amber-50 rounded-xl px-3 py-2">
              <div className="w-2 h-2 rounded-sm bg-amber-500 shrink-0" />
              <div>
                <p className="text-sm font-medium text-amber-800">{apt.title}</p>
                <p className="text-sm text-amber-600">{format(apt.datetime, 'HH:mm')}{apt.doctor ? ` · ${apt.doctor}` : ''}</p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
