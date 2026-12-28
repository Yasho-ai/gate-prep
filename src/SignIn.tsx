import { useState } from 'react'
import { useAuthActions } from '@convex-dev/auth/react'
import { useSignInWithUsernamePassword, useSignUpWithUsernamePassword } from '@convex-dev/auth/methods/username-password/react'
import { api } from '../convex/_generated/api'

export default function SignIn() {
  const { signIn } = useSignInWithUsernamePassword(api.auth)
  const { signUp } = useSignUpWithUsernamePassword(api.auth)
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const box = 'block w-full rounded border p-2'

  const run = async (action: typeof signIn | typeof signUp) => {
    setError('')
    const result = await action({ username, password })
    if (result.status !== 'complete') setError(result.userError.error)
  }

  return (
    <div className="mx-auto mt-16 max-w-xs space-y-3 p-4">
      <h1 className="text-2xl font-bold">GATE Prep</h1>
      <input className={box} placeholder="Username" autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} />
      <input className={box} type="password" placeholder="Password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
      <button className="w-full rounded bg-blue-600 p-2 text-white" onClick={() => run(signIn)}>Sign in</button>
      <button className="w-full rounded border p-2" onClick={() => run(signUp)}>Create account</button>
      <p className="text-red-600">{error}</p>
    </div>
  )
}

export function SignOut() {
  const { signOut } = useAuthActions()
  return <button className="fixed right-3 top-3 text-sm text-slate-500" onClick={() => signOut()}>Sign out</button>
}