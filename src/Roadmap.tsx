import { useMutation, useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'
import { sections } from '../convex/syllabus'

const DAY = 86400000
const iso = (d: Date) => d.toLocaleDateString('en-CA')

export default function Roadmap() {
  const topics = useQuery(api.topics.list)
  const settings = useQuery(api.settings.get)
  const markDone = useMutation(api.topics.markDone)
  const unmark = useMutation(api.topics.unmark)

  if (topics === undefined || settings === undefined) return <p className="mt-4">Loading...</p>

  const today = iso(new Date())
  const doneNames = new Set(topics.map((t) => t.name))
  const totalAll = sections.reduce((n, s) => n + s.topics.length, 0)
  const doneAll = sections.reduce((n, s) => n + s.topics.filter((t) => doneNames.has(t)).length, 0)
  const pct = (done: number, total: number) => (total === 0 ? 0 : Math.round((done / total) * 100))

  // Days before the exam (1 February of the target year) when each phase starts and ends
  const exam = Date.parse(`${settings?.year ?? '2028'}-02-01`)
  const daysLeft = Math.round((exam - Date.parse(today)) / DAY)
  const phases = [
    { name: '1. Learning', startDaysBefore: 91, endDaysBefore: 91, note: 'New topics, topic and subject tests' },
    { name: '2. Revision', startDaysBefore: 90, endDaysBefore: 61, note: 'Weak topics, formula sheets' },
    { name: '3. Mock tests', startDaysBefore: 60, endDaysBefore: 31, note: 'Full 3-hour mocks and analysis' },
    { name: 'Locked', startDaysBefore: 30, endDaysBefore: 0, note: 'No new topics, revise only' },
  ]
  const current = daysLeft > 90 ? 0 : daysLeft > 60 ? 1 : daysLeft > 30 ? 2 : 3

  return (
    <div className="mt-4 max-w-2xl space-y-6">
      <section className="space-y-2 rounded bg-white p-3">
        <h2 className="text-lg font-semibold">
          Overall: {pct(doneAll, totalAll)}% ({doneAll}/{totalAll})
        </h2>
        <div className="h-2 w-full rounded bg-slate-200">
          <div className="h-2 rounded bg-blue-600" style={{ width: `${pct(doneAll, totalAll)}%` }} />
        </div>
      </section>

      <section className="space-y-2">
        <h2 className="text-lg font-semibold">Phases</h2>
        {phases.map((p, i) => (
          <div
            key={p.name}
            className={`rounded p-3 ${i === current ? 'border-2 border-blue-600 bg-blue-50' : 'bg-white'}`}
          >
            <p className="font-semibold">
              {p.name} {i === current && <span className="text-sm text-blue-600">(you are here)</span>}
            </p>
            <p className="text-sm text-slate-600">
              {iso(new Date(exam - p.startDaysBefore * DAY))} to {iso(new Date(exam - p.endDaysBefore * DAY))}: {p.note}
            </p>
          </div>
        ))}
      </section>

      {sections.map((s) => {
        const done = s.topics.filter((t) => doneNames.has(t)).length
        return (
          <section key={s.id} className="space-y-2 rounded bg-white p-3">
            <h2 className="font-semibold">
              {s.name}{' '}
              <span className="text-sm text-slate-500">
                ({s.track === 'daily' ? 'every day' : 'core'}) · {pct(done, s.topics.length)}%
              </span>
            </h2>
            <div className="h-1.5 w-full rounded bg-slate-200">
              <div className="h-1.5 rounded bg-green-600" style={{ width: `${pct(done, s.topics.length)}%` }} />
            </div>
            <ul className="space-y-1">
              {s.topics.map((t) => {
                const checked = doneNames.has(t)
                return (
                  <li key={t}>
                    <label className="flex items-center gap-2">
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => {
                          if (checked) unmark({ name: t })
                          else markDone({ sectionId: s.id, name: t, doneOn: today })
                        }}
                      />
                      <span className={checked ? 'text-slate-400 line-through' : ''}>{t}</span>
                    </label>
                  </li>
                )
              })}
            </ul>
          </section>
        )
      })}
    </div>
  )
}