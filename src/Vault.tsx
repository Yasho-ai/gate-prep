import { useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'

const sections = ['All', 'Notes', 'Theory', 'PYQs']
const categories = ['Notes', 'Theory', 'PYQs']

function FileLink({ storageId, name }: { storageId: any; name: string }) {
  const url = useQuery(api.files.url, { storageId })
  return url ? (
    <a className="text-blue-600 underline" href={url} target="_blank" rel="noreferrer">{name}</a>
  ) : (
    <span>{name}</span>
  )
}

export default function Vault() {
  const files = useQuery(api.files.list)
  const generateUploadUrl = useMutation(api.files.generateUploadUrl)
  const saveFile = useMutation(api.files.saveFile)

  const [section, setSection] = useState('All')
  const [category, setCategory] = useState('Notes')
  const [name, setName] = useState('')
  const [picked, setPicked] = useState<File | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const save = async () => {
    if (!picked) return
    setBusy(true)
    setError('')
    try {
      const finalName = name.trim() || picked.name
      const uploadUrl = await generateUploadUrl()
      const res = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': picked.type },
        body: picked,
      })
      const { storageId } = await res.json()
      await saveFile({ storageId, name: finalName, type: picked.type, category })
      setPicked(null)
      setName('')
      const input = document.getElementById('vault-file') as HTMLInputElement | null
      if (input) input.value = ''
    } catch (e: any) {
      setError(e.message ?? 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  const shown = (files ?? []).filter((f) => section === 'All' || f.category === section)

  return (
    <div className="mt-4 max-w-xl space-y-4">
      <div className="flex flex-wrap gap-2">
        {sections.map((s) => (
          <button
            key={s}
            onClick={() => setSection(s)}
            className={`rounded px-3 py-1 text-sm ${section === s ? 'bg-blue-600 text-white' : 'border bg-white'}`}
          >
            {s}
          </button>
        ))}
      </div>

      <div className="space-y-3 rounded bg-white p-3">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded px-3 py-1 text-sm ${category === c ? 'bg-red-600 text-white' : 'bg-slate-100'}`}
            >
              {c}
            </button>
          ))}
        </div>
        <input
          id="vault-file"
          type="file"
          accept="application/pdf,image/*"
          disabled={busy}
          onChange={(e) => setPicked(e.target.files?.[0] ?? null)}
        />
        <input
          className="w-full rounded border p-2"
          placeholder="Name for this file (optional)"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
        <button
          className="rounded bg-blue-600 px-4 py-2 text-white disabled:opacity-50"
          disabled={!picked || busy}
          onClick={save}
        >
          {busy ? 'Saving...' : `Save to ${category}`}
        </button>
        {error && <p className="text-sm text-red-600">{error}</p>}
      </div>

      <ul className="space-y-1">
        {shown.map((f) => (
          <li key={f._id} className="flex justify-between gap-2 rounded bg-white p-2">
            <FileLink storageId={f.storageId} name={f.name} />
            <span className="text-sm text-slate-500">{f.category ?? 'Unsorted'}</span>
          </li>
        ))}
        {shown.length === 0 && <p className="text-slate-500">No files here yet.</p>}
      </ul>
    </div>
  )
}