import { useState } from 'react'
import { useMutation, useQuery } from 'convex/react'
import { api } from '../convex/_generated/api'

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
          <li key={f._id}>
            <FileLink storageId={f.storageId} name={f.name} />
          </li>
        ))}
      </ul>
    </div>
  )
}