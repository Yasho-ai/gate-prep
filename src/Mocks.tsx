import { useEffect, useState } from 'react'

const TOTAL = 65
const START_SECONDS = 3 * 60 * 60

function format(s: number) {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

export default function Mocks() {
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)
  const [left, setLeft] = useState(START_SECONDS)
  const [current, setCurrent] = useState(1)
  const [answers, setAnswers] = useState<Record<number, string>>({})
  const [marked, setMarked] = useState<Record<number, boolean>>({})
  const [showCalc, setShowCalc] = useState(false)
  const [expr, setExpr] = useState('')
  const [result, setResult] = useState('')

  useEffect(() => {
    if (!started || finished) return
    if (left <= 0) {
      setFinished(true)
      return
    }
    const id = setInterval(() => setLeft((s) => s - 1), 1000)
    return () => clearInterval(id)
  }, [started, finished, left])

  const start = () => {
    setStarted(true)
    setFinished(false)
    setLeft(START_SECONDS)
    setCurrent(1)
    setAnswers({})
    setMarked({})
  }

  const answered = Object.values(answers).filter((a) => a.trim() !== '').length

  const statusClass = (n: number) => {
    if (marked[n]) return 'bg-purple-600 text-white'
    if (answers[n]?.trim()) return 'bg-green-600 text-white'
    if (current === n) return 'border-2 border-blue-600 bg-white'
    return 'bg-slate-200'
  }

  const calc = (op: string) => {
    if (op === 'C') return setExpr('')
    if (op === '=') {
      if (!/^[0-9+\-*/(). ]+$/.test(expr)) return setResult('Error')
      try {
        // Safe: only digits and arithmetic symbols are allowed by the check above
        const value = new Function(`return (${expr})`)()
        setResult(String(value))
        setExpr(String(value))
      } catch {
        setResult('Error')
      }
      return
    }
    setExpr(expr + op)
  }

  if (!started || finished) {
    return (
      <div className="mt-4 max-w-xl space-y-4">
        {finished && <p className="text-lg font-semibold">Time is up. You answered {answered} of {TOTAL}.</p>}
        {!finished && <p className="text-slate-600">Full mock: 65 questions, 3 hours, timer starts when you tap Start.</p>}
        <button className="rounded bg-blue-600 px-4 py-3 text-white" onClick={start}>
          {finished ? 'Start a new mock' : 'Start mock'}
        </button>
      </div>
    )
  }

  return (
    <div className="mt-4 max-w-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded bg-white p-3">
        <span className="text-xl font-bold">{format(left)}</span>
        <span className="text-sm text-slate-600">Answered {answered}/{TOTAL}</span>
        <div className="flex gap-2">
          <button className="rounded border px-3 py-1 text-sm" onClick={() => setShowCalc(!showCalc)}>
            Calculator
          </button>
          <button className="rounded bg-red-600 px-3 py-1 text-sm text-white" onClick={() => setFinished(true)}>
            Submit
          </button>
        </div>
      </div>

      {showCalc && (
        <div className="space-y-2 rounded bg-white p-3">
          <input className="w-full rounded border p-2 text-right" value={expr} onChange={(e) => setExpr(e.target.value)} />
          <p className="text-sm text-slate-600">Result: {result}</p>
          <div className="grid grid-cols-4 gap-2">
            {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '(', ')', '+', 'C', '='].map((k) => (
              <button
                key={k}
                className="rounded bg-slate-100 py-2"
                onClick={() => (k === '=' || k === 'C' ? calc(k) : setExpr(expr + k))}
              >
                {k}
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="rounded bg-white p-3">
        <p className="mb-2 font-semibold">Question {current}</p>
        <input
          className="w-full rounded border p-2"
          placeholder="Your answer (A, B, C, D, or a number)"
          value={answers[current] ?? ''}
          onChange={(e) => setAnswers({ ...answers, [current]: e.target.value })}
        />
        <div className="mt-3 flex flex-wrap gap-2">
          <button className="rounded border px-3 py-1 text-sm" disabled={current === 1} onClick={() => setCurrent(current - 1)}>
            Previous
          </button>
          <button
            className="rounded bg-purple-600 px-3 py-1 text-sm text-white"
            onClick={() => setMarked({ ...marked, [current]: !marked[current] })}
          >
            {marked[current] ? 'Unmark review' : 'Mark for review'}
          </button>
          <button className="rounded border px-3 py-1 text-sm" disabled={current === TOTAL} onClick={() => setCurrent(current + 1)}>
            Next
          </button>
        </div>
      </div>

      <div className="grid grid-cols-8 gap-1 sm:grid-cols-10">
        {Array.from({ length: TOTAL }, (_, i) => i + 1).map((n) => (
          <button key={n} className={`rounded py-1 text-sm ${statusClass(n)}`} onClick={() => setCurrent(n)}>
            {n}
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-500">Purple = marked for review, green = answered, grey = not answered.</p>
    </div>
  )
}