import { useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'

function AttemptRow({ id, label, marks }: { id: any; label: string; marks?: number }) {
  const setMarks = useMutation(api.pyqs.setMarks)
  const [value, setValue] = useState(marks === undefined ? '' : String(marks))
  const [saved, setSaved] = useState(false)
  const [error, setError] = useState('')

  const save = async () => {
    setError('')
    const n = Number(value)
    if (value.trim() === '' || !Number.isFinite(n)) {
      setError('Enter a number')
      return
    }
    if (n < 1 || n > 100) {
      setError('Marks must be between 1 and 100')
      return
    }
    await setMarks({ id, marks: n })
    setSaved(true)
    setTimeout(() => setSaved(false), 1500)
  }

  return (
    <li className="rounded bg-white p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="font-semibold">{label}</span>
        <div className="flex items-center gap-2">
          <input
            type="number"
            min={1}
            max={100}
            className="w-24 rounded border p-1"
            placeholder="1-100"
            value={value}
            onChange={(e) => setValue(e.target.value)}
          />
          <button className="rounded bg-blue-600 px-3 py-1 text-sm text-white" onClick={save}>
            {saved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </li>
  )
}

export default function PYQs() {
  const attempts = useQuery(api.pyqs.list)
  const addAttempt = useMutation(api.pyqs.addAttempt)

  if (attempts === undefined) return <p className="mt-4">Loading...</p>

  return (
    <div className="mt-4 max-w-xl space-y-4">
      <button className="rounded bg-blue-600 px-4 py-3 text-white" onClick={() => addAttempt({})}>
        + Add attempt
      </button>

      <ul className="space-y-2">
        {attempts.map((a) => (
          <AttemptRow key={a._id} id={a._id} label={a.topic} marks={a.marks} />
        ))}
      </ul>
      {attempts.length === 0 && <p className="text-slate-500">No attempts yet. Tap "+ Add attempt".</p>}
    </div>
  )
}