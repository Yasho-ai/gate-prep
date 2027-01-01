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
  const [topic, setTopic] = useState('')
  const [question, setQuestion] = useState('')
  const [pass, setPass] = useState('Pass 1')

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
            className={`rounded px-3 py-1 text-sm ${filter === f ? 'bg-blue-600 text-white' : 'bg-white border'}`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="space-y-2 rounded bg-white p-3">
        <input className="w-full rounded border p-2" placeholder="Topic, e.g. Deadlock" value={topic} onChange={(e) => setTopic(e.target.value)} />
        <input className="w-full rounded border p-2" placeholder="Question number or short text" value={question} onChange={(e) => setQuestion(e.target.value)} />
        <select className="w-full rounded border p-2" value={pass} onChange={(e) => setPass(e.target.value)}>
          {filters.slice(1, 4).map((p) => <option key={p}>{p}</option>)}
        </select>
        <button
          className="rounded bg-blue-600 px-4 py-2 text-white"
          onClick={() => {
            if (!topic.trim() || !question.trim()) return
            add({ topic: topic.trim(), question: question.trim(), pass, wrong: pass === 'Pass 2 (Wrong)' })
            setQuestion('')
          }}
        >
          Add question
        </button>
      </div>

      <ul className="space-y-2">
        {shown.map((q) => (
          <li key={q._id} className="rounded bg-white p-3">
            <p><b>{q.topic}</b> · {q.question} · <span className="text-slate-500">{q.pass}</span></p>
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
        {shown.length === 0 && <p className="text-slate-500">No questions here yet.</p>}
      </ul>
    </div>
  )
}