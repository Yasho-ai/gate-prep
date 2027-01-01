import { useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'

const DAY = 86400000

export default function Reviews() {
  const topics = useQuery(api.topics.list)
  const markDone = useMutation(api.topics.markDone)
  const [name, setName] = useState('')
  const today = new Date().toLocaleDateString('en-CA')

  if (topics === undefined) return <p className="mt-4">Loading...</p>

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
          {todays.map((d) => <li key={d.key}>{d.name} ({d.gap}-day review)</li>)}
        </ul>
      </section>
      <section>
        <h2 className="text-lg font-semibold">Mark a topic done</h2>
        <input
          className="w-full rounded border p-2"
          placeholder="Topic name"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          className="mt-2 rounded bg-blue-600 px-4 py-2 text-white"
          onClick={() => {
            if (!name.trim()) return
            markDone({ sectionId: 'custom', name: name.trim(), doneOn: today })
            setName('')
          }}
        >
          Mark done today
        </button>
      </section>
    </div>
  )
}