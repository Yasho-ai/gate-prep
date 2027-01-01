import { useMutation, useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'
import Reviews from './Reviews'
import Calendar from './Calendar'

export default function Today() {
  const saved = useQuery(api.settings.get)
  const save = useMutation(api.settings.save).withOptimisticUpdate((store, args) => {
    store.setQuery(api.settings.get, {}, args)
  })

  if (saved === undefined) return <p className="mt-4">Loading...</p>

  const today = new Date().toLocaleDateString('en-CA')
  const data = saved ?? { start: today, year: '2028', hours: '1.5' }
  const from = data.start > today ? data.start : today
  const days = Math.max(0, Math.round((Date.parse(`${data.year}-02-01`) - Date.parse(from)) / 86400000) || 0)
  const box = 'block w-full rounded border bg-white p-2'

  return (
    <div className="mt-4 flex flex-col gap-4 md:flex-row md:items-start">
      <div className="min-w-0 flex-1 space-y-3 rounded bg-slate-100 p-3">
        <p className="text-4xl font-bold text-blue-600">{days} days left</p>
        <p>Weekly capacity: {Number(data.hours) * 7} hours</p>
        <label className="block">Start date
          <input type="date" className={box} value={data.start} onChange={(e) => save({ ...data, start: e.target.value })} />
        </label>
        <label className="block">Target year
          <input type="number" className={box} value={data.year} onChange={(e) => save({ ...data, year: e.target.value })} />
        </label>
        <label className="block">Daily study hours
          <input type="number" step="0.5" className={box} value={data.hours} onChange={(e) => save({ ...data, hours: e.target.value })} />
        </label>
      </div>

      <div className="min-w-0 flex-1">
        <Calendar />
      </div>

      <div className="min-w-0 flex-1">
        <Reviews />
      </div>
    </div>
  )
}