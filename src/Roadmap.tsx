import { useMemo, useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'
import { sections } from '../convex/syllabus'

const DAY = 86400000
const iso = (d: Date) => d.toLocaleDateString('en-CA')
const fmt = (s: string) =>
  new Date(s + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const pct = (done: number, total: number) => (total === 0 ? 0 : Math.round((done / total) * 100))

// Days before the exam when each phase starts (null = your start date) and ends
const phases = [
  { name: 'Learning', startBefore: null, endBefore: 91, goal: 'Cover new topics. Take topic and subject tests.' },
  { name: 'Revision', startBefore: 90, endBefore: 61, goal: 'Revise weak topics. Build formula sheets.' },
  { name: 'Mock tests', startBefore: 60, endBefore: 31, goal: 'Take full 3-hour mocks. Analyse every mistake.' },
  { name: 'Locked', startBefore: 30, endBefore: 0, goal: 'No new topics. Revise and rest.' },
]

export default function Roadmap() {
  const topics = useQuery(api.topics.list)
  const settings = useQuery(api.settings.get)
  const markDone = useMutation(api.topics.markDone)
  const unmark = useMutation(api.topics.unmark)
  const [search, setSearch] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)

  const today = iso(new Date())
  const doneNames = useMemo(() => new Set((topics ?? []).map((t) => t.name)), [topics])

  if (topics === undefined || settings === undefined) {
    return <p className="mt-4 text-slate-500">Loading...</p>
  }

  const exam = Date.parse(`${settings?.year ?? '2028'}-02-01`)
  const startDate = settings?.start ?? today
  const daysLeft = Math.max(0, Math.round((exam - Date.parse(today)) / DAY))
  const totalAll = sections.reduce((n, s) => n + s.topics.length, 0)
  const doneAll = sections.reduce((n, s) => n + s.topics.filter((t) => doneNames.has(t)).length, 0)

  const windows = phases.map((p) => ({
    ...p,
    start: p.startBefore === null ? startDate : iso(new Date(exam - p.startBefore * DAY)),
    end: iso(new Date(exam - p.endBefore * DAY)),
  }))
  const currentIndex = windows.findIndex((w) => today >= w.start && today <= w.end)
  const current = windows[currentIndex === -1 ? 0 : currentIndex]

  const q = search.trim().toLowerCase()

  return (
    <div className="mt-4 max-w-2xl space-y-8">
      {/* Layer 1: header */}
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-4xl font-bold text-slate-900">{daysLeft}</p>
          <p className="text-sm text-slate-500">days to the exam</p>
        </div>
        <div className="min-w-[180px] flex-1 sm:max-w-xs">
          <div className="flex justify-between text-sm">
            <span className="text-slate-500">Syllabus</span>
            <span className="font-medium text-slate-900">{doneAll} of {totalAll} topics</span>
          </div>
          <div className="mt-2 h-2 w-full rounded-full bg-slate-200">
            <div className="h-2 rounded-full bg-slate-900" style={{ width: `${pct(doneAll, totalAll)}%` }} />
          </div>
        </div>
      </header>

      {/* Layer 2: current phase */}
      <section className="rounded-lg border bg-white p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-slate-500">Current phase</p>
        <h2 className="mt-1 text-xl font-semibold text-slate-900">{current.name}</h2>
        <p className="mt-1 text-sm text-slate-600">{current.goal}</p>
        <p className="mt-3 text-xs text-slate-500">
          {fmt(current.start)} to {fmt(current.end)}
        </p>
      </section>

      {/* Layer 3: timeline */}
      <section>
        <h3 className="mb-3 text-sm font-semibold text-slate-900">Timeline</h3>
        <ol className="divide-y rounded-lg border bg-white">
          {windows.map((w, i) => {
            const isCurrent = i === currentIndex
            const isPast = currentIndex !== -1 && i < currentIndex
            return (
              <li key={w.name} className="flex items-center justify-between gap-3 p-4">
                <div className="flex items-center gap-3">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      isCurrent ? 'bg-slate-900' : isPast ? 'bg-slate-400' : 'bg-slate-200'
                    }`}
                  />
                  <span className={`text-sm ${isCurrent ? 'font-semibold text-slate-900' : 'text-slate-700'}`}>
                    {w.name}
                  </span>
                </div>
                <span className="text-xs text-slate-500">
                  {fmt(w.start)} to {fmt(w.end)}
                </span>
              </li>
            )
          })}
        </ol>
      </section>

      {/* Layer 4 and 5: subjects and topics */}
      <section className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-sm font-semibold text-slate-900">Subjects</h3>
          <input
            className="w-full rounded-md border px-3 py-1.5 text-sm sm:w-64"
            placeholder="Search topics"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        {sections.map((s) => {
          const matches = s.topics.filter(
            (t) => !q || t.toLowerCase().includes(q) || s.name.toLowerCase().includes(q),
          )
          if (matches.length === 0) return null

          const done = s.topics.filter((t) => doneNames.has(t)).length
          const isOpen = openId === s.id || q !== ''

          return (
            <div key={s.id} className="rounded-lg border bg-white">
              <button
                className="w-full p-4 text-left"
                onClick={() => setOpenId(isOpen && !q ? null : s.id)}
              >
                <div className="flex items-center justify-between gap-3">
                  <div>
                    <p className="font-medium text-slate-900">
                      {s.name}
                      {s.track === 'daily' && (
                        <span className="ml-2 text-xs font-normal text-slate-500">Every day</span>
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {done} of {s.topics.length} done
                    </p>
                  </div>
                  <span className="text-sm font-medium text-slate-900">{pct(done, s.topics.length)}%</span>
                </div>
                <div className="mt-3 h-1.5 w-full rounded-full bg-slate-200">
                  <div className="h-1.5 rounded-full bg-slate-900" style={{ width: `${pct(done, s.topics.length)}%` }} />
                </div>
              </button>

              {isOpen && (
                <ul className="divide-y border-t">
                  {matches.map((t) => {
                    const checked = doneNames.has(t)
                    return (
                      <li key={t}>
                        <label className="flex cursor-pointer items-start gap-3 px-4 py-3 hover:bg-slate-50">
                          <input
                            type="checkbox"
                            className="mt-0.5 h-4 w-4 accent-slate-900"
                            checked={checked}
                            onChange={() =>
                              checked
                                ? unmark({ name: t })
                                : markDone({ sectionId: s.id, name: t, doneOn: today })
                            }
                          />
                          <span className={`text-sm ${checked ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
                            {t}
                          </span>
                        </label>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </section>
    </div>
  )
}