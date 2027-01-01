import { useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'

const categories = ['Notes', 'Theory', 'PYQs']

function FileLink({ storageId, name }: { storageId: any; name: string }) {
  const url = useQuery(api.files.url, { storageId })
  return url ? (
    <a className="text-blue-600 underline" href={url} target="_blank" rel="noreferrer">{name}</a>
  ) : (
    <span>{name}</span>
  )
}

function Box({ title, files }: { title: string; files: any[] }) {
  return (
    <div className="rounded bg-white p-3">
      <h2 className="mb-2 font-semibold">{title} ({files.length})</h2>
      {files.length === 0 && <p className="text-sm text-slate-500">No files yet.</p>}
      <ul className="space-y-1">
        {files.map((f) => (
          <li key={f._id}>
            <FileLink storageId={f.storageId} name={f.name} />
          </li>
        ))}
      </ul>
    </div>
  )
}

export default function Vault() {
  const files = useQuery(api.files.list)
  const generateUploadUrl = useMutation(api.files.generateUploadUrl)
  const saveFile = useMutation(api.files.saveFile)
  const [category, setCategory] = useState('Notes')
  const [name, setName] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  if (files === undefined) return <p className="mt-4">Loading...</p>

  const upload = async (file: File) => {
    setBusy(true)
    setError('')
    try {
      const uploadUrl = await generateUploadUrl()
      const res = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: file,
      })
      const { storageId } = await res.json()
      await saveFile({
        storageId,
        name: name.trim() || file.name,
        type: file.type,
        category,
      })
      setName('')
    } catch (e: any) {
      setError(e.message ?? 'Upload failed')
    } finally {
      setBusy(false)
    }
  }

  const byCategory = (c: string) => files.filter((f) => f.category === c)

  return (
    <div className="mt-4 max-w-xl space-y-6">
      <section className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Box title="Notes" files={byCategory('Notes')} />
        <Box title="Theory" files={byCategory('Theory')} />
        <Box title="PYQs" files={byCategory('PYQs')} />
        <Box title="All" files={files} />
      </section>

      <section className="space-y-3 rounded bg-white p-3">
        <h2 className="font-semibold">Upload</h2>

        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setCategory(c)}
              className={`rounded px-3 py-1 text-sm ${category === c ? 'bg-blue-600 text-white' : 'border bg-white'}`}
            >
              {c}
            </button>
          ))}
        </div>

        <input
          className="w-full rounded border p-2"
          placeholder="Name of the file"
          value={name}
          onChange={(e) => setName(e.target.value)}
        />

        <label
          htmlFor="vault-upload"
          className={`block cursor-pointer rounded bg-blue-600 px-4 py-2 text-center text-white ${busy ? 'opacity-50' : ''}`}
        >
          {busy ? 'Uploading...' : 'Upload file'}
        </label>
        <input
          id="vault-upload"
          type="file"
          accept="application/pdf,image/*"
          className="hidden"
          disabled={busy}
          onChange={(e) => {
            const f = e.target.files?.[0]
            if (f) upload(f)
            e.target.value = ''
          }}
        />

        {error && <p className="text-sm text-red-600">{error}</p>}
      </section>
    </div>
  )
}