import { useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'

const filters = ['All', 'Pass 1', 'Pass 2 (Wrong)', 'Pass 3 (Timed)', 'Mistake Log']
const tags = ['Concept', 'Formula', 'Silly', 'Time']

export default function PYQs() {
  const pyqs = useQuery(api.pyqs.list)
  const add = useMutation(api.pyqs.add)
  const setTag = useMutation(api.pyqs.setTag)
  const [filter, setFilter] = useState('All')

  if (pyqs === undefined) return <p className="mt-4">Loading...</p>

  const shown = pyqs.filter((q) => {
    if (filter === 'All') return true
    if (filter === 'Mistake Log') return q.wrong
    return q.pass === filter
  })

  return (
    <div className="mt-4 max-w-xl space-y-4">
      <div className="flex flex-wrap gap-2">
        {filters.map((f) => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`rounded px-3 py-1 text-sm ${filter === f ? 'bg-blue-600 text-white' : 'border bg-white'}`}
          >
            {f}
          </button>
        ))}
      </div>

      <button
        className="rounded bg-blue-600 px-4 py-3 text-white"
        onClick={() => {
          const n = pyqs.length + 1
          add({ topic: `PYQ ${n}`, question: 'PYQ', pass: 'Pass 1', wrong: false })
        }}
      >
        + Add PYQ
      </button>

      <ul className="space-y-2">
        {shown.map((q) => (
          <li key={q._id} className="rounded bg-white p-3">
            <p>
              <b>{q.topic}</b> <span className="text-slate-500">({q.pass})</span>
            </p>
            <div className="mt-2 flex flex-wrap gap-1">
              {tags.map((t) => (
                <button
                  key={t}
                  onClick={() => setTag({ id: q._id, errorTag: t })}
                  className={`rounded px-2 py-0.5 text-xs ${q.errorTag === t ? 'bg-red-600 text-white' : 'bg-slate-100'}`}
                >
                  {t}
                </button>
              ))}
            </div>
          </li>
        ))}
        {shown.length === 0 && <p className="text-slate-500">No PYQs here yet.</p>}
      </ul>
    </div>
  )
}