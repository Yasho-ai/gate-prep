import { useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'
import { sections } from '../convex/syllabus'

const DAY = 86400000

export default function Roadmap() {
  const saved = useQuery(api.settings.get)
  if (saved === undefined) return <p className="mt-4">Loading...</p>
  if (saved === null) return <p className="mt-4">Set your start date and year on the Today tab first.</p>

  const exam = Date.parse(`${saved.year}-02-01`)
  const date = (daysBefore: number) => new Date(exam - daysBefore * DAY).toLocaleDateString('en-IN')
  const phases = [
    { name: '1. Learning', from: date(Math.round((exam - Date.parse(saved.start)) / DAY)), to: date(90), note: 'New topics. Topic and subject tests.' },
    { name: '2. Revision', from: date(90), to: date(60), note: 'Weak topics and formula sheets.' },
    { name: '3. Mock tests', from: date(60), to: date(30), note: 'Full 3-hour mocks and analysis.' },
    { name: 'Locked', from: date(30), to: date(0), note: 'No new topics. Revise only.' },
  ]
  const core = sections.filter((s) => s.track === 'core')
  const daily = sections.filter((s) => s.track === 'daily')

  return (
    <div className="mt-4 max-w-xl space-y-6">
      <section>
        <h2 className="text-lg font-semibold">Phases</h2>
        {phases.map((p) => (
          <p key={p.name} className="mt-2"><b>{p.name}</b> ({p.from} to {p.to}): {p.note}</p>
        ))}
      </section>
      <section>
        <h2 className="text-lg font-semibold">Every day</h2>
        <ul className="list-disc pl-5">{daily.map((s) => <li key={s.id}>{s.name}</li>)}</ul>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Core subjects ({core.length})</h2>
        <ul className="list-disc pl-5">{core.map((s) => <li key={s.id}>{s.name}</li>)}</ul>
      </section>
    </div>
  )
}