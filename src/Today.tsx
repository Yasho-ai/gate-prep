import { useState } from 'react'

export default function Today() {
  const today = new Date().toLocaleDateString('en-CA') // YYYY-MM-DD
  const [start, setStart] = useState(localStorage.getItem('start') ?? today)
  const [year, setYear] = useState(localStorage.getItem('year') ?? '2028')
  const [hours, setHours] = useState(localStorage.getItem('hours') ?? '1.5')

  const save = (key: string, value: string, set: (v: string) => void) => {
    set(value)
    localStorage.setItem(key, value)
  }

  const from = start > today ? start : today
  const days = Math.max(0, Math.round((Date.parse(`${year}-02-01`) - Date.parse(from)) / 86400000))

  return (
    <div className="mt-4 max-w-sm space-y-3">
      <p className="text-4xl font-bold text-blue-600">{days} days left</p>
      <p>Weekly capacity: {Number(hours) * 7} hours</p>
      <label className="block">Start date
        <input type="date" value={start} onChange={(e) => save('start', e.target.value, setStart)} className="block w-full rounded border bg-white p-2" />
      </label>
      <label className="block">Target year
        <input type="number" value={year} onChange={(e) => save('year', e.target.value, setYear)} className="block w-full rounded border bg-white p-2" />
      </label>
      <label className="block">Daily study hours
        <input type="number" step="0.5" value={hours} onChange={(e) => save('hours', e.target.value, setHours)} className="block w-full rounded border bg-white p-2" />
      </label>
    </div>
  )
}