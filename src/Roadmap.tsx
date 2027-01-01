import { useMemo, useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'
import { sections } from '../convex/syllabus'

const DAY = 86400000
const iso = (d: Date) => d.toLocaleDateString('en-CA')
const fmt = (s: string) =>
  new Date(s + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const pct = (done: number, total: number) => (total === 0 ? 0 : Math.round((done / total) * 100))

const phases = [
  { name: 'Learning', startBefore: null, endBefore: 91, goal: 'Cover new topics. Topic and subject tests.', color: 'bg-blue-600' },
  { name: 'Revision', startBefore: 90, endBefore: 61, goal: 'Revise weak topics and build formula sheets.', color: 'bg-amber-500' },
  { name: 'Mock tests', startBefore: 60, endBefore: 31, goal: 'Full 3-hour mocks, then analyse every mistake.', color: 'bg-purple-600' },
  { name: 'Locked', startBefore: 30, endBefore: 0, goal: 'No new topics. Revise and rest.', color: 'bg-red-600' },
]

export default function Roadmap() {
  const topics = useQuery(api.topics.list)
  const settings = useQuery(api.settings.get)
  const markDone = useMutation(api.topics.markDone)
  const unmark = useMutation(api.topics.unmark)
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState<Record<string, boolean>>({})

  const today = iso(new Date())
  const doneNames = useMemo(() => new Set((topics ?? []).map((t) => t.name)), [topics])

  if (topics === undefined || settings === undefined) {
    return <p className="mt-4 text-slate-500">Loading your roadmap...</p>
  }

  const exam = Date.parse(`${settings?.year ?? '2028'}-02-01`)
  const startDate = settings?.start ?? today
  const daysLeft = Math.max(0, Math.round((exam - Date.parse(today)) / DAY))
  const totalAll = sections.reduce((n, s) => n + s.topics.length, 0)
  const doneAll = sections.reduce((n, s) => n + s.topics.filter((t) => doneNames.has(t)).length, 0)

  // Phase windows, calculated from the exam date
  const windows = phases.map((p) => ({
    ...p,
    start: p.startBefore === null ? startDate : iso(new Date(exam - p.startBefore * DAY)),
    end: iso(new Date(exam - p.endBefore * DAY)),
  }))
  const currentIndex = windows.findIndex((w) => today >= w.start && today <= w.end)
  const current = currentIndex === -1 ? windows[0] : windows[currentIndex]

  const q = query.trim().toLowerCase()

  return (
    <div className="mt-4 max-w-3xl space-y-6">
      {/* Summary */}
      <section className="grid grid-cols-3 gap-3">
        <Stat label="Days left" value={String(daysLeft)} />
        <Stat label="Syllabus done" value={`${pct(doneAll, totalAll)}%`} sub={`${doneAll} of ${totalAll} topics`} />
        <Stat label="Current phase" value={current.name} />
      </section>

      {/* Current phase hero */}
      <section className="rounded-xl bg-white p-4 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">You are in</p>
        <p className="mt-1 text-xl font-bold">{current.name}</p>
        <p className="text-sm text-slate-600">{current.goal}</p>
        <p className="mt-2 text-xs text-slate-500">{fmt(current.start)} to {fmt(current.end)}</p>
      </section>

      {/* Phase timeline */}
      <section className="rounded-xl bg-white p-4 shadow-sm">
        <h2 className="mb-3 font-semibold">Timeline</h2>
        <div className="flex gap-1">
          {windows.map((w, i) => (
            <div key={w.name} className="flex-1">
              <div className={`h-2 rounded-full ${i <= currentIndex ? w.color : 'bg-slate-200'}`} />
              <p className={`mt-2 text-xs ${i === currentIndex ? 'font-semibold text-slate-900' : 'text-slate-500'}`}>
                {w.name}
              </p>
              <p className="text-[11px] text-slate-400">{fmt(w.end)}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Search */}
      <input
        className="w-full rounded-xl border bg-white p-3 text-sm shadow-sm"
        placeholder="Search topics or subjects"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      {/* Subjects */}
      <section className="space-y-3">
        {sections.map((s) => {
          const matches = s.topics.filter((t) => !q || t.toLowerCase().includes(q) || s.name.toLowerCase().includes(q))
          if (matches.length === 0) return null
          const done = s.topics.filter((t) => doneNames.has(t)).length
          const isOpen = open[s.id] ?? q !== ''
          return (
            <div key={s.id} className="rounded-xl bg-white shadow-sm">
              <button
                className="flex w-full items-center justify-between gap-3 p-4 text-left"
                onClick={() => setOpen({ ...open, [s.id]: !isOpen })}
              >
                <div className="min-w-0">
                  <p className="font-semibold">
                    {s.name}
                    {s.track === 'daily' && (
                      <span className="ml-2 rounded-full bg-green-100 px-2 py-0.5 text-[11px] text-green-700">Daily</span>
                    )}
                  </p>
                  <p className="text-xs text-slate-500">{done} of {s.topics.length} done</p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-sm font-semibold">{pct(done, s.topics.length)}%</span>
                  <span className="text-slate-400">{isOpen ? '▲' : '▼'}</span>
                </div>
              </button>
              <div className="px-4 pb-3">
                <div className="h-1.5 w-full rounded-full bg-slate-200">
                  <div className="h-1.5 rounded-full bg-green-600 transition-all" style={{ width: `${pct(done, s.topics.length)}%` }} />
                </div>
              </div>
              {isOpen && (
                <ul className="space-y-1 border-t p-4">
                  {matches.map((t) => {
                    const checked = doneNames.has(t)
                    return (
                      <li key={t}>
                        <label className="flex cursor-pointer items-start gap-3 rounded-lg p-2 hover:bg-slate-50">
                          <input
                            type="checkbox"
                            className="mt-1 h-4 w-4"
                            checked={checked}
                            onChange={() =>
                              checked ? unmark({ name: t }) : markDone({ sectionId: s.id, name: t, doneOn: today })
                            }
                          />
                          <span className={`text-sm ${checked ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{t}</span>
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

function Stat({ label, value, sub }: { label: string; value: string; sub?: string }) {
  return (
    <div className="rounded-xl bg-white p-4 shadow-sm">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 truncate text-lg font-bold">{value}</p>
      {sub && <p className="text-[11px] text-slate-400">{sub}</p>}
    </div>
  )
}