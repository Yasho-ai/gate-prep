import { useState } from 'react'
import Today from './Today'
import Roadmap from './Roadmap'
import Vault from './Vault'
import PYQs from './PYQs'

const tabs = ['Today', 'Roadmap', 'Vault', 'PYQs', 'Mocks']

export default function App() {
  const [active, setActive] = useState('Today')

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <nav className="fixed bottom-0 left-0 right-0 flex border-t bg-white md:static md:w-52 md:flex-col md:border-r md:border-t-0 md:p-3">
        {tabs.map((tab) => (
          <button
            key={tab}
            onClick={() => setActive(tab)}
            className={`flex-1 rounded-lg px-2 py-3 text-sm md:flex-none md:text-left ${
              active === tab ? 'bg-blue-600 text-white' : 'text-slate-600'
            }`}
          >
            {tab}
          </button>
        ))}
      </nav>
      <main className="flex-1 p-6 pb-20">
        <h1 className="text-2xl font-bold">{active}</h1>
        {active === 'Today' && <Today />}
        {active === 'Roadmap' && <Roadmap />}
        {active === 'Vault' && <Vault />}
        {active === 'PYQs' && <PYQs />}
        {active === 'Mocks' && <p className="mt-2 text-slate-500">Coming soon.</p>}
      </main>
    </div>
  )
}