import type { ReactNode } from 'react'

type Tone = 'plain' | 'sage' | 'olive'

const tones: Record<Tone, string> = {
  plain: 'bg-white',
  sage: 'bg-sage',
  olive: 'bg-olive text-white',
}

export default function Panel({
  title,
  tone = 'plain',
  className = '',
  children,
}: {
  title: string
  tone?: Tone
  className?: string
  children: ReactNode
}) {
  return (
    <section className={`rounded-sm border border-line p-4 ${tones[tone]} ${className}`}>
      <h2
        className={`mb-3 text-[11px] font-semibold uppercase tracking-widest ${
          tone === 'olive' ? 'text-sage' : 'text-slate-600'
        }`}
      >
        {title}
      </h2>
      {children}
    </section>
  )
}