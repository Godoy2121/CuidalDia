import { useEffect, useState } from 'react'
import { collection, query, where, onSnapshot } from 'firebase/firestore'
import { format, startOfMonth, endOfMonth } from 'date-fns'
import { db } from '../lib/firebase'
import type { DailyLog } from '../types'

export type MonthLogMap = Record<string, DailyLog['type'][]>

export function useMonthLogs(profileId: string, month: Date) {
  const [logMap, setLogMap] = useState<MonthLogMap>({})
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!profileId) return

    setLogMap({})
    setLoading(true)

    const start = format(startOfMonth(month), 'yyyy-MM-dd')
    const end = format(endOfMonth(month), 'yyyy-MM-dd')

    const q = query(
      collection(db, 'profiles', profileId, 'dailyLogs'),
      where('date', '>=', start),
      where('date', '<=', end)
    )

    const unsubscribe = onSnapshot(
      q,
      (snap) => {
        const map: MonthLogMap = {}
        snap.docs.forEach((d) => {
          const data = d.data() as DailyLog
          if (!map[data.date]) map[data.date] = []
          if (!map[data.date].includes(data.type)) {
            map[data.date].push(data.type)
          }
        })
        setLogMap(map)
        setLoading(false)
      },
      () => setLoading(false)
    )

    return unsubscribe
  }, [profileId, format(month, 'yyyy-MM')])

  return { logMap, loading }
}
