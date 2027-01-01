import { useMutation, useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'
import { sections } from '../convex/syllabus'

export default function Roadmap() {
  const topics = useQuery(api.topics.list)
  const markDone = useMutation(api.topics.markDone)
  const today = new Date().toLocaleDateString('en-CA')

  if (topics === undefined) return <p className="mt-4">Loading...</p>

  const doneNames = new Set(topics.map((t) => t.name))

  return (
    <div className="mt-4 max-w-2xl space-y-6">
      {sections.map((s) => (
        <section key={s.id}>
          <h2 className="text-lg font-semibold">
            {s.name} <span className="text-sm text-slate-500">({s.track === 'daily' ? 'every day' : 'core'})</span>
          </h2>
          <ul className="mt-2 space-y-1">
            {s.topics.map((t) => (
              <li key={t}>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={doneNames.has(t)}
                    onChange={() => {
                      if (!doneNames.has(t)) markDone({ sectionId: s.id, name: t, doneOn: today })
                    }}
                  />
                  <span className={doneNames.has(t) ? 'text-slate-400 line-through' : ''}>{t}</span>
                </label>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  )
}