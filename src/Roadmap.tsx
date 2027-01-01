import { useMemo, useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'
import { sections } from '../convex/syllabus'
import Panel from './Panel'

const DAY = 86400000
const iso = (d: Date) => d.toLocaleDateString('en-CA')
const fmt = (s: string) =>
  new Date(s + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const pct = (done: number, total: number) => (total === 0 ? 0 : Math.round((done / total) * 100))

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
    <div className="mt-4 grid max-w-4xl grid-cols-1 gap-3 md:grid-cols-3">
      <Panel title="Days to exam" className="md:col-span-1">
        <p className="text-5xl font-bold">{daysLeft}</p>
        <p className="mt-1 text-xs text-slate-500">Target: 1 Feb {settings?.year ?? '2028'}</p>
      </Panel>

      <Panel title="Syllabus done" className="md:col-span-1">
        <p className="text-5xl font-bold">{pct(doneAll, totalAll)}%</p>
        <p className="mt-1 text-xs text-slate-500">{doneAll} of {totalAll} topics</p>
      </Panel>

      <Panel title="Current phase" tone="olive" className="md:col-span-1">
        <p className="text-2xl font-bold">{current.name}</p>
        <p className="mt-2 text-xs text-sage">{current.goal}</p>
        <p className="mt-3 text-[11px] text-sage/80">
          {fmt(current.start)} to {fmt(current.end)}
        </p>
      </Panel>

      <Panel title="Timeline" className="md:col-span-3">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {windows.map((w, i) => {
            const isCurrent = i === currentIndex
            return (
              <div
                key={w.name}
                className={`rounded-sm border p-3 ${isCurrent ? 'border-olive bg-sage' : 'border-line'}`}
              >
                <p className="text-sm font-semibold">{w.name}</p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {fmt(w.start)} to {fmt(w.end)}
                </p>
              </div>
            )
          })}
        </div>
      </Panel>

      <Panel title="Subjects" className="md:col-span-3">
        <input
          className="mb-3 w-full rounded-sm border border-line bg-white px-3 py-2 text-sm"
          placeholder="Search topics"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <div className="grid grid-cols-1 gap-2 md:grid-cols-2">
          {sections.map((s) => {
            const matches = s.topics.filter(
              (t) => !q || t.toLowerCase().includes(q) || s.name.toLowerCase().includes(q),
            )
            if (matches.length === 0) return null

            const done = s.topics.filter((t) => doneNames.has(t)).length
            const isOpen = openId === s.id || q !== ''

            return (
              <div key={s.id} className="rounded-sm border border-line bg-white md:col-span-1">
                <button
                  className="w-full p-3 text-left"
                  onClick={() => setOpenId(isOpen && !q ? null : s.id)}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-sm font-semibold">{s.name}</p>
                      <p className="text-[11px] uppercase tracking-wide text-slate-500">
                        {s.track === 'daily' ? 'Every day' : 'Core'} · {done}/{s.topics.length}
                      </p>
                    </div>
                    <span className="text-lg font-bold">{pct(done, s.topics.length)}%</span>
                  </div>
                  <div className="mt-2 h-1.5 w-full bg-slate-200">
                    <div className="h-1.5 bg-olive" style={{ width: `${pct(done, s.topics.length)}%` }} />
                  </div>
                </button>

                {isOpen && (
                  <ul className="divide-y border-t border-line">
                    {matches.map((t) => {
                      const checked = doneNames.has(t)
                      return (
                        <li key={t}>
                          <label className="flex cursor-pointer items-start gap-3 px-3 py-2 hover:bg-sage/40">
                            <input
                              type="checkbox"
                              className="mt-0.5 h-4 w-4 accent-olive"
                              checked={checked}
                              onChange={() =>
                                checked
                                  ? unmark({ name: t })
                                  : markDone({ sectionId: s.id, name: t, doneOn: today })
                              }
                            />
                            <span className={`text-xs ${checked ? 'text-slate-400 line-through' : 'text-slate-800'}`}>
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
        </div>
      </Panel>
    </div>
  )
}