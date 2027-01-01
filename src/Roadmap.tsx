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
  { name: '1. Learning', startBefore: null, endBefore: 91, goal: 'Cover new topics. Take topic and subject tests.' },
  { name: '2. Revision', startBefore: 90, endBefore: 61, goal: 'Revise weak topics. Build formula sheets.' },
  { name: '3. Mock tests', startBefore: 60, endBefore: 31, goal: 'Take full 3-hour mocks. Analyse every mistake.' },
  { name: 'Locked', startBefore: 30, endBefore: 0, goal: 'No new topics. Revise and rest.' },
]

export default function Roadmap() {
  const topics = useQuery(api.topics.list)
  const settings = useQuery(api.settings.get)
  const saveSettings = useMutation(api.settings.save)
  const markDone = useMutation(api.topics.markDone)
  const unmark = useMutation(api.topics.unmark)
  const [search, setSearch] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)

  const today = iso(new Date())
  const doneNames = useMemo(() => new Set((topics ?? []).map((t) => t.name)), [topics])

  if (topics === undefined || settings === undefined) {
    return <p className="mt-4 text-slate-500">Loading...</p>
  }

  const s0 = settings ?? { start: today, year: '2028', hours: '1.5', learnStart: undefined, learnEnd: undefined }
  const exam = Date.parse(`${s0.year}-02-01`)
  const daysLeft = Math.max(0, Math.round((exam - Date.parse(today)) / DAY))
  const totalAll = sections.reduce((n, s) => n + s.topics.length, 0)
  const doneAll = sections.reduce((n, s) => n + s.topics.filter((t) => doneNames.has(t)).length, 0)

  const learnStart = s0.learnStart ?? s0.start
  const learnEnd = s0.learnEnd ?? iso(new Date(exam - 91 * DAY))

  const windows = phases.map((p, i) => ({
    ...p,
    start: i === 0 ? learnStart : iso(new Date(exam - (p.startBefore as number) * DAY)),
    end: i === 0 ? learnEnd : iso(new Date(exam - p.endBefore * DAY)),
  }))
  const currentIndex = windows.findIndex((w) => today >= w.start && today <= w.end)
  const current = windows[currentIndex === -1 ? 0 : currentIndex]

  const q = search.trim().toLowerCase()

  const saveLearn = (field: 'learnStart' | 'learnEnd', value: string) => {
    saveSettings({
      start: s0.start,
      year: s0.year,
      hours: s0.hours,
      learnStart: field === 'learnStart' ? value : learnStart,
      learnEnd: field === 'learnEnd' ? value : learnEnd,
    })
  }

  return (
    <div className="mt-4 max-w-3xl space-y-6">
      <section className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded border bg-white p-3">
          <p className="text-xs text-slate-500">Days to exam</p>
          <p className="text-2xl font-bold">{daysLeft}</p>
        </div>
        <div className="rounded border bg-white p-3">
          <p className="text-xs text-slate-500">Syllabus done</p>
          <p className="text-2xl font-bold">{pct(doneAll, totalAll)}%</p>
          <p className="text-xs text-slate-500">{doneAll} of {totalAll} topics</p>
        </div>
        <div className="rounded border bg-white p-3">
          <p className="text-xs text-slate-500">Current phase</p>
          <p className="text-lg font-bold">{current.name}</p>
        </div>
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Phases</h3>
        {windows.map((w, i) => (
          <div
            key={w.name}
            className={`rounded border p-3 ${i === currentIndex ? 'border-2 border-blue-600 bg-blue-50' : 'bg-white'}`}
          >
            <p className="font-semibold">
              {w.name} {i === currentIndex && <span className="text-sm text-blue-600">(you are here)</span>}
            </p>
            <p className="text-sm text-slate-600">{w.goal}</p>
            {i === 0 ? (
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <label className="text-xs text-slate-500">
                  Start date
                  <input
                    type="date"
                    className="mt-1 block w-full rounded border p-2 text-sm text-slate-900"
                    value={learnStart}
                    onChange={(e) => saveLearn('learnStart', e.target.value)}
                  />
                </label>
                <label className="text-xs text-slate-500">
                  End date
                  <input
                    type="date"
                    className="mt-1 block w-full rounded border p-2 text-sm text-slate-900"
                    value={learnEnd}
                    onChange={(e) => saveLearn('learnEnd', e.target.value)}
                  />
                </label>
              </div>
            ) : (
              <p className="mt-1 text-xs text-slate-500">{fmt(w.start)} to {fmt(w.end)}</p>
            )}
          </div>
        ))}
      </section>

      <section className="space-y-2">
        <h3 className="text-sm font-semibold">Subjects</h3>
        <input
          className="w-full rounded border bg-white p-2 text-sm"
          placeholder="Search topics"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        {sections.map((s) => {
          const matches = s.topics.filter(
            (t) => !q || t.toLowerCase().includes(q) || s.name.toLowerCase().includes(q),
          )
          if (matches.length === 0) return null
          const done = s.topics.filter((t) => doneNames.has(t)).length
          const isOpen = openId === s.id || q !== ''
          return (
            <div key={s.id} className="rounded border bg-white">
              <button className="w-full p-3 text-left" onClick={() => setOpenId(isOpen && !q ? null : s.id)}>
                <div className="flex justify-between">
                  <span className="text-sm font-semibold">{s.name}</span>
                  <span className="text-sm">{pct(done, s.topics.length)}%</span>
                </div>
                <div className="mt-2 h-1.5 w-full rounded bg-slate-200">
                  <div className="h-1.5 rounded bg-green-600" style={{ width: `${pct(done, s.topics.length)}%` }} />
                </div>
              </button>
              {isOpen && (
                <ul className="divide-y border-t">
                  {matches.map((t) => {
                    const checked = doneNames.has(t)
                    return (
                      <li key={t}>
                        <label className="flex cursor-pointer items-start gap-3 p-2">
                          <input
                            type="checkbox"
                            className="mt-0.5"
                            checked={checked}
                            onChange={() =>
                              checked ? unmark({ name: t }) : markDone({ sectionId: s.id, name: t, doneOn: today })
                            }
                          />
                          <span className={`text-xs ${checked ? 'text-slate-400 line-through' : ''}`}>{t}</span>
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