import { action } from './_generated/server'
import { api } from './_generated/api'
import { v } from 'convex/values'

// Tells TypeScript that Convex provides process.env at runtime (the key stays on the server)
declare const process: { env: Record<string, string | undefined> }

export const summarizeFile = action({
  args: { storageId: v.id('_storage'), name: v.string() },
  handler: async (ctx, args) => {
    const blob = await ctx.storage.get(args.storageId)
    if (!blob) throw new Error('File not found')

    // Convert the file to base64 using standard browser functions
    const bytes = new Uint8Array(await blob.arrayBuffer())
    let binary = ''
    for (const b of bytes) binary += String.fromCharCode(b)
    const base64 = btoa(binary)
    const mime = blob.type || 'application/pdf'

    const res = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.8-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': process.env.GEMINI_API_KEY ?? '',
        },
        body: JSON.stringify({
          contents: [{
            parts: [
              { inline_data: { mime_type: mime, data: base64 } },
              { text: 'You are a GATE CS topper. Summarise this study material in short bullet points, then list the key formulas in LaTeX. Return plain text only.' },
            ],
          }],
        }),
      },
    )
    if (!res.ok) throw new Error(`Gemini error ${res.status}: ${await res.text()}`)

    const data = await res.json()
    const summary: string = data.candidates?.[0]?.content?.parts?.[0]?.text ?? 'No summary returned.'
    await ctx.runMutation(api.files.saveSummary, { storageId: args.storageId, summary })
    return summary
  },
})