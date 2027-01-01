import { useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'
import { sections } from '../convex/syllabus'

const DAY = 86400000

export default function Reviews() {
  const topics = useQuery(api.topics.list)
  const markDone = useMutation(api.topics.markDone)
  const [sectionId, setSectionId] = useState('')
  const [topic, setTopic] = useState('')
  const today = new Date().toLocaleDateString('en-CA')

  if (topics === undefined) return <p className="mt-4">Loading...</p>

  const chosen = sections.find((s) => s.id === sectionId)
  const alreadyDone = topic !== '' && topics.some((t) => t.name === topic)

  const due = topics.flatMap((t) =>
    [3, 7, 30].map((gap) => ({
      key: `${t._id}-${gap}`,
      name: t.name,
      gap,
      date: new Date(Date.parse(t.doneOn) + gap * DAY).toLocaleDateString('en-CA'),
    })),
  )
  const todays = due.filter((d) => d.date === today)

  return (
    <div className="mt-4 max-w-xl space-y-6">
      <section>
        <h2 className="text-lg font-semibold">Revise today</h2>
        {todays.length === 0 && <p className="text-slate-500">Nothing due today.</p>}
        <ul className="list-disc pl-5">
          {todays.map((d) => (
            <li key={d.key}>{d.name} ({d.gap}-day review)</li>
          ))}
        </ul>
      </section>

      <section className="space-y-2 rounded bg-white p-3">
        <h2 className="text-lg font-semibold">Mark a topic done</h2>

        <label className="block text-sm text-slate-600">Subject</label>
        <select
          className="w-full rounded border p-2"
          value={sectionId}
          onChange={(e) => {
            setSectionId(e.target.value)
            setTopic('')
          }}
        >
          <option value="">Choose subject</option>
          {sections.map((s) => (
            <option key={s.id} value={s.id}>{s.name}</option>
          ))}
        </select>

        <label className="block text-sm text-slate-600">Topic</label>
        <select
          className="w-full rounded border p-2 disabled:opacity-50"
          value={topic}
          disabled={!chosen}
          onChange={(e) => setTopic(e.target.value)}
        >
          <option value="">{chosen ? 'Choose topic' : 'Choose a subject first'}</option>
          {chosen?.topics.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        {alreadyDone && <p className="text-sm text-amber-600">Already marked as done.</p>}

        <button
          className="mt-2 rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
          disabled={!chosen || topic === '' || alreadyDone}
          onClick={() => {
            if (!chosen || topic === '') return
            markDone({ sectionId: chosen.id, name: topic, doneOn: today })
            setTopic('')
          }}
        >
          Mark done today
        </button>
      </section>
    </div>
  )
}