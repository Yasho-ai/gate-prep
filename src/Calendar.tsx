import { useState } from 'react'
import { useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'

const DAY = 86400000
const iso = (d: Date) => d.toLocaleDateString('en-CA')
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']

export default function Calendar() {
  const topics = useQuery(api.topics.list)
  const settings = useQuery(api.settings.get)
  const now = new Date()
  const [month, setMonth] = useState(new Date(now.getFullYear(), now.getMonth(), 1))
  const [picked, setPicked] = useState('')

  const events: Record<string, string[]> = {}
  const add = (day: string, label: string) => {
    events[day] = [...(events[day] ?? []), label]
  }

  topics?.forEach((t) => {
    for (const gap of [3, 7, 30]) {
      add(iso(new Date(Date.parse(t.doneOn) + gap * DAY)), `Revise: ${t.name} (${gap}-day)`)
    }
  })

  if (settings) {
    const exam = Date.parse(`${settings.year}-02-01`)
    add(settings.start, 'Start date')
    add(iso(new Date(exam - 90 * DAY)), 'Phase: Revision starts')
    add(iso(new Date(exam - 60 * DAY)), 'Phase: Mock tests start')
    add(iso(new Date(exam - 30 * DAY)), 'Phase: Locked, no new topics')
    add(iso(new Date(exam)), 'GATE exam (target)')
  }

  const year = month.getFullYear()
  const m = month.getMonth()
  const blanks = month.getDay()
  const days = new Date(year, m + 1, 0).getDate()
  const cells: (number | null)[] = [...Array(blanks).fill(null), ...Array.from({ length: days }, (_, i) => i + 1)]
  const key = (d: number) => iso(new Date(year, m, d))
  const today = iso(now)

  return (
    <div className="space-y-3 rounded bg-white p-3">
      <div className="flex items-center justify-between">
        <button className="rounded border px-2 py-1 text-sm" onClick={() => setMonth(new Date(year, m - 1, 1))}>‹</button>
        <span className="font-semibold">{month.toLocaleDateString('en-IN', { month: 'long', year: 'numeric' })}</span>
        <button className="rounded border px-2 py-1 text-sm" onClick={() => setMonth(new Date(year, m + 1, 1))}>›</button>
      </div>

      <div className="grid grid-cols-7 gap-1 text-center text-xs text-slate-500">
        {weekdays.map((w) => <span key={w}>{w}</span>)}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {cells.map((d, i) => {
          if (d === null) return <span key={`b${i}`} />
          const k = key(d)
          const has = (events[k] ?? []).length > 0
          return (
            <button
              key={k}
              onClick={() => setPicked(k)}
              className={`relative rounded py-1 text-sm ${picked === k ? 'bg-blue-600 text-white' : 'bg-slate-50'} ${k === today ? 'ring-2 ring-blue-400' : ''}`}
            >
              {d}
              {has && <span className={`absolute bottom-0.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full ${picked === k ? 'bg-white' : 'bg-red-500'}`} />}
            </button>
          )
        })}
      </div>

      <div className="text-sm">
        {!picked && <p className="text-slate-500">Tap a day to see what's due.</p>}
        {picked && (events[picked] ?? []).length === 0 && <p className="text-slate-500">Nothing on {picked}.</p>}
        {picked && (
          <ul className="list-disc space-y-1 pl-5">
            {(events[picked] ?? []).map((e, i) => <li key={i}>{e}</li>)}
          </ul>
        )}
      </div>
    </div>
  )
}