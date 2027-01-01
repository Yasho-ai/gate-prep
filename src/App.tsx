import { useState } from 'react'
import Today from './Today'
import Roadmap from './Roadmap'
import Vault from './Vault'
import PYQs from './PYQs'
import Mocks from './Mocks'

const tabs = [
  { id: 'Today', label: 'Today' },
  { id: 'Roadmap', label: 'Roadmap' },
  { id: 'Vault', label: 'Vault' },
  { id: 'PYQs', label: 'PYQs' },
  { id: 'Mocks', label: 'Mocks' },
]

export default function App() {
  const [active, setActive] = useState('Today')

  return (
    <div className="min-h-screen bg-paper text-ink md:flex">
      {/* Sidebar on laptop, bottom bar on phone */}
      <nav className="fixed inset-x-0 bottom-0 z-10 flex border-t border-line bg-white md:static md:w-56 md:flex-col md:border-r md:border-t-0 md:p-4">
        <p className="hidden px-3 pb-4 pt-2 text-xs font-semibold uppercase tracking-widest text-olive md:block">
          GATE CS
        </p>
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setActive(t.id)}
            className={`flex-1 py-3 text-xs font-medium md:flex-none md:rounded-sm md:px-3 md:py-2 md:text-left md:text-sm ${
              active === t.id
                ? 'bg-olive text-white'
                : 'text-slate-600 hover:bg-sage/50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </nav>

      <main className="flex-1 p-4 pb-24 md:p-8 md:pb-8">
        <header className="mb-2">
          <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
            {tabs.find((t) => t.id === active)?.label}
          </p>
          <div className="mt-1 h-px w-full bg-line" />
        </header>

        {active === 'Today' && <Today />}
        {active === 'Roadmap' && <Roadmap />}
        {active === 'Vault' && <Vault />}
        {active === 'PYQs' && <PYQs />}
        {active === 'Mocks' && <Mocks />}
      </main>
    </div>
  )
}