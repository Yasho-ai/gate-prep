import { useMemo, useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'
import { sections } from '../convex/syllabus'

const DAY = 86400000
const iso = (d: Date) => d.toLocaleDateString('en-CA')
const fmt = (s: string) =>
  new Date(s + 'T00:00:00').toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
const pct = (done: number, total: number) => (total === 0 ? 0 : Math.round((done / total) * 100))

type DateKey = 'learnStart' | 'learnEnd' | 'revStart' | 'revEnd' | 'mockStart' | 'mockEnd'
type S = {
  start: string
  year: string
  hours: string
  learnStart?: string
  learnEnd?: string
  revStart?: string
  revEnd?: string
  mockStart?: string
  mockEnd?: string
}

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

  const s: S = { start: today, year: '2028', hours: '1.5', ...(settings ?? {}) }
  const exam = Date.parse(`${s.year}-02-01`)
  const daysLeft = Math.max(0, Math.round((exam - Date.parse(today)) / DAY))
  const totalAll = sections.reduce((n, x) => n + x.topics.length, 0)
  const doneAll = sections.reduce((n, x) => n + x.topics.filter((t) => doneNames.has(t)).length, 0)

  const before = (days: number) => iso(new Date(exam - days * DAY))

  // Editable phases use saved dates, or the default windows
  const phases = [
    {
      name: '1. Learning',
      goal: 'Cover new topics. Take topic and subject tests.',
      start: s.learnStart ?? s.start,
      end: s.learnEnd ?? before(91),
      keys: { start: 'learnStart', end: 'learnEnd' } as const,
    },
    {
      name: '2. Revision',
      goal: 'Revise weak topics. Build formula sheets.',
      start: s.revStart ?? before(90),
      end: s.revEnd ?? before(61),
      keys: { start: 'revStart', end: 'revEnd' } as const,
    },
    {
      name: '3. Mock tests',
      goal: 'Take full 3-hour mocks. Analyse every mistake.',
      start: s.mockStart ?? before(60),
      end: s.mockEnd ?? before(31),
      keys: { start: 'mockStart', end: 'mockEnd' } as const,
    },
    {
      name: 'Locked',
      goal: 'No new topics. Revise and rest.',
      start: before(30),
      end: before(0),
      keys: null,
    },
  ]

  const currentIndex = phases.findIndex((p) => today >= p.start && today <= p.end)
  const current = phases[currentIndex === -1 ? 0 : currentIndex]

  const saveDate = (key: DateKey, value: string) => {
    saveSettings({ [key]: value } as Partial<Record<DateKey, string>>)
  }

  const q = search.trim().toLowerCase()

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
        {phases.map((p, i) => (
          <div
            key={p.name}
            className={`rounded border p-3 ${i === currentIndex ? 'border-2 border-blue-600 bg-blue-50' : 'bg-white'}`}
          >
            <p className="font-semibold">
              {p.name} {i === currentIndex && <span className="text-sm text-blue-600">(you are here)</span>}
            </p>
            <p className="text-sm text-slate-600">{p.goal}</p>
            {p.keys ? (
              <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                <label className="text-xs text-slate-500">
                  Start date
                  <input
                    type="date"
                    className="mt-1 block w-full rounded border p-2 text-sm text-slate-900"
                    value={p.start}
                    onChange={(e) => saveDate(p.keys!.start, e.target.value)}
                  />
                </label>
                <label className="text-xs text-slate-500">
                  End date
                  <input
                    type="date"
                    className="mt-1 block w-full rounded border p-2 text-sm text-slate-900"
                    value={p.end}
                    onChange={(e) => saveDate(p.keys!.end, e.target.value)}
                  />
                </label>
              </div>
            ) : (
              <p className="mt-1 text-xs text-slate-500">{fmt(p.start)} to {fmt(p.end)}</p>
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
        {sections.map((x) => {
          const matches = x.topics.filter(
            (t) => !q || t.toLowerCase().includes(q) || x.name.toLowerCase().includes(q),
          )
          if (matches.length === 0) return null
          const done = x.topics.filter((t) => doneNames.has(t)).length
          const isOpen = openId === x.id || q !== ''
          return (
            <div key={x.id} className="rounded border bg-white">
              <button className="w-full p-3 text-left" onClick={() => setOpenId(isOpen && !q ? null : x.id)}>
                <div className="flex justify-between">
                  <span className="text-sm font-semibold">{x.name}</span>
                  <span className="text-sm">{pct(done, x.topics.length)}%</span>
                </div>
                <div className="mt-2 h-1.5 w-full rounded bg-slate-200">
                  <div className="h-1.5 rounded bg-green-600" style={{ width: `${pct(done, x.topics.length)}%` }} />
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
                              checked
                                ? unmark({ name: t })
                                : markDone({ sectionId: x.id, name: t, doneOn: today })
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