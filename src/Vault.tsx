import { useState } from 'react'
import { useAction, useMutation, useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'

function FileRow({ file }: { file: any }) {
  const url = useQuery(api.files.url, { storageId: file.storageId })
  const summarize = useAction(api.summarize.summarizeFile)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const run = async () => {
    setBusy(true)
    setError('')
    try {
      await summarize({ storageId: file.storageId, name: file.name })
    } catch (e: any) {
      setError(e.message ?? 'Summary failed')
    } finally {
      setBusy(false)
    }
  }

  return (
    <li className="mb-4">
      {url ? (
        <a className="text-blue-600 underline" href={url} target="_blank" rel="noreferrer">{file.name}</a>
      ) : (
        <span>{file.name}</span>
      )}
      <div>
        <button className="mt-1 rounded bg-blue-600 px-3 py-1 text-sm text-white disabled:opacity-50" disabled={busy} onClick={run}>
          {busy ? 'Summarising...' : file.summary ? 'Summarise again' : 'Summarise'}
        </button>
      </div>
      {error && <p className="text-sm text-red-600">{error}</p>}
      {file.summary && (
        <pre className="mt-2 whitespace-pre-wrap rounded bg-white p-3 text-sm">{file.summary}</pre>
      )}
    </li>
  )
}

export default function Vault() {
  const files = useQuery(api.files.list)
  const generateUploadUrl = useMutation(api.files.generateUploadUrl)
  const saveFile = useMutation(api.files.saveFile)
  const [busy, setBusy] = useState(false)

  const upload = async (file: File) => {
    setBusy(true)
    try {
      const uploadUrl = await generateUploadUrl()
      const res = await fetch(uploadUrl, {
        method: 'POST',
        headers: { 'Content-Type': file.type },
        body: file,
      })
      const { storageId } = await res.json()
      await saveFile({ storageId, name: file.name, type: file.type })
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="mt-4 max-w-xl space-y-4">
      <input
        type="file"
        accept="application/pdf,image/*"
        disabled={busy}
        onChange={(e) => {
          const f = e.target.files?.[0]
          if (f) upload(f)
        }}
      />
      {busy && <p className="text-slate-500">Uploading...</p>}
      <ul className="list-disc pl-5">
        {(files ?? []).map((f) => (
          <FileRow key={f._id} file={f} />
        ))}
      </ul>
    </div>
  )
}