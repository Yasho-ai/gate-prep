import { useEffect, useState } from 'react'
import paper from './data/gate2007.json'

type Q = {
  qNo: number
  marks: number
  negativeMarks: number
  type: string
  question: string
  options: Record<string, string>
  answer: string
  diagram: string | null
  commonData?: string
}

type Paper = {
  examId: string
  title: string
  durationMinutes: number
  maxMarks: number
  totalQuestions: number
  questions: Q[]
}

const data = paper as unknown as Paper
const qs = data.questions
const TOTAL = qs.length

function format(s: number) {
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = s % 60
  return `${h}:${String(m).padStart(2, '0')}:${String(sec).padStart(2, '0')}`
}

export default function Mocks() {
  const [started, setStarted] = useState(false)
  const [finished, setFinished] = useState(false)
  const [left, setLeft] = useState(data.durationMinutes * 60)
  const [current, setCurrent] = useState(0)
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
    setLeft(data.durationMinutes * 60)
    setCurrent(0)
    setAnswers({})
    setMarked({})
  }

  const pick = (qNo: number, option: string) => {
    setAnswers((prev) => {
      const next = { ...prev }
      if (next[qNo] === option) delete next[qNo]
      else next[qNo] = option
      return next
    })
  }

  const answeredCount = Object.keys(answers).length

  const breakdown = () => {
    let correct = 0
    let wrong = 0
    let score = 0
    for (const q of qs) {
      const a = answers[q.qNo]
      if (!a) continue
      if (a === q.answer) {
        correct++
        score += q.marks
      } else {
        wrong++
        score -= q.negativeMarks
      }
    }
    return {
      correct,
      wrong,
      unattempted: TOTAL - correct - wrong,
      score: Math.round(score * 100) / 100,
    }
  }

  const statusClass = (i: number) => {
    const n = qs[i].qNo
    if (marked[n]) return 'bg-purple-600 text-white'
    if (answers[n]) return 'bg-green-600 text-white'
    if (current === i) return 'border-2 border-blue-600 bg-white'
    return 'bg-slate-200'
  }

  const calc = (k: string) => {
    if (k === 'C') return setExpr('')
    if (k === '=') {
      if (!/^[0-9+\-*/(). ]+$/.test(expr)) return setResult('Error')
      try {
        // Safe: the check above allows only digits and arithmetic symbols
        const value = new Function(`return (${expr})`)()
        setResult(String(value))
        setExpr(String(value))
      } catch {
        setResult('Error')
      }
      return
    }
    setExpr(expr + k)
  }

  if (!started || finished) {
    if (!finished) {
      return (
        <div className="mt-4 max-w-xl space-y-4">
          <div className="rounded bg-white p-4">
            <p className="text-lg font-semibold">{data.title}</p>
            <p className="text-slate-600">
              {TOTAL} questions · {data.maxMarks} marks · {data.durationMinutes / 60} hours
            </p>
          </div>
          <button className="rounded bg-blue-600 px-4 py-3 text-white" onClick={start}>
            Start mock
          </button>
        </div>
      )
    }

    const r = breakdown()
    return (
      <div className="mt-4 max-w-xl space-y-4">
        <div className="space-y-1 rounded bg-white p-4">
          <p className="text-lg font-semibold">Result: {r.score} / {data.maxMarks}</p>
          <p>Correct: {r.correct} · Wrong: {r.wrong} · Not attempted: {r.unattempted}</p>
        </div>
        <div className="space-y-1 rounded bg-white p-4">
          <p className="font-semibold">Answer review</p>
          {qs.map((q) => {
            const mine = answers[q.qNo]
            const ok = mine === q.answer
            return (
              <p
                key={q.qNo}
                className={`text-sm ${!mine ? 'text-slate-500' : ok ? 'text-green-700' : 'text-red-600'}`}
              >
                Q{q.qNo}: your answer {mine ?? '-'} · correct {q.answer}
              </p>
            )
          })}
        </div>
        <button className="rounded bg-blue-600 px-4 py-3 text-white" onClick={start}>
          Start a new mock
        </button>
      </div>
    )
  }

  const q = qs[current]
  const showCommon =
    !!q.commonData && (current === 0 || qs[current - 1].commonData !== q.commonData)

  return (
    <div className="mt-4 max-w-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded bg-white p-3">
        <span className="text-xl font-bold">{format(left)}</span>
        <span className="text-sm text-slate-600">
          Answered {answeredCount}/{TOTAL}
        </span>
        <div className="flex gap-2">
          <button className="rounded border px-3 py-1 text-sm" onClick={() => setShowCalc(!showCalc)}>
            Calculator
          </button>
          <button
            className="rounded bg-red-600 px-3 py-1 text-sm text-white"
            onClick={() => setFinished(true)}
          >
            Submit
          </button>
        </div>
      </div>

      {showCalc && (
        <div className="space-y-2 rounded bg-white p-3">
          <input
            className="w-full rounded border p-2 text-right"
            value={expr}
            onChange={(e) => setExpr(e.target.value)}
          />
          <p className="text-sm text-slate-600">Result: {result}</p>
          <div className="grid grid-cols-4 gap-2">
            {['7', '8', '9', '/', '4', '5', '6', '*', '1', '2', '3', '-', '0', '.', '(', ')', '+', 'C', '='].map(
              (k) => (
                <button key={k} className="rounded bg-slate-100 py-2" onClick={() => calc(k)}>
                  {k}
                </button>
              ),
            )}
          </div>
        </div>
      )}

      <div className="space-y-3 rounded bg-white p-3">
        <p className="text-sm text-slate-500">
          Q{q.qNo} · {q.marks} mark{q.marks > 1 ? 's' : ''} · negative {q.negativeMarks} · {q.type}
        </p>
        {showCommon && <div className="rounded bg-amber-50 p-2 text-sm text-slate-700">{q.commonData}</div>}
        <p className="whitespace-pre-wrap">{q.question}</p>
        {q.diagram && (
          <p className="text-xs text-slate-500">Diagram: {q.diagram} (image not added to the app yet)</p>
        )}
        <div className="space-y-2">
          {Object.entries(q.options).map(([k, text]) => (
            <button
              key={k}
              onClick={() => pick(q.qNo, k)}
              className={`block w-full rounded border p-2 text-left ${
                answers[q.qNo] === k ? 'border-blue-600 bg-blue-50' : 'bg-white'
              }`}
            >
              <b>{k}.</b> {text}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            className="rounded border px-3 py-1 text-sm"
            disabled={current === 0}
            onClick={() => setCurrent(current - 1)}
          >
            Previous
          </button>
          <button
            className="rounded bg-purple-600 px-3 py-1 text-sm text-white"
            onClick={() => setMarked({ ...marked, [q.qNo]: !marked[q.qNo] })}
          >
            {marked[q.qNo] ? 'Unmark review' : 'Mark for review'}
          </button>
          <button
            className="rounded border px-3 py-1 text-sm"
            disabled={current === TOTAL - 1}
            onClick={() => setCurrent(current + 1)}
          >
            Next
          </button>
        </div>
      </div>

      <div className="grid grid-cols-8 gap-1 sm:grid-cols-10">
        {qs.map((item, i) => (
          <button
            key={item.qNo}
            className={`rounded py-1 text-sm ${statusClass(i)}`}
            onClick={() => setCurrent(i)}
          >
            {item.qNo}
          </button>
        ))}
      </div>
      <p className="text-xs text-slate-500">Purple = marked, green = answered, grey = not answered.</p>
    </div>
  )
}