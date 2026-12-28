import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { Authenticated, AuthLoading, ConvexReactClient, Unauthenticated } from 'convex/react'
import { ConvexAuthProvider } from '@convex-dev/auth/react'
import { api } from '../convex/_generated/api'
import './index.css'
import App from './App.tsx'
import SignIn, { SignOut } from './SignIn.tsx'

const convex = new ConvexReactClient(import.meta.env.VITE_CONVEX_URL)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ConvexAuthProvider
      client={convex}
      api={{ refreshSession: api.auth.refreshSession, signOut: api.auth.signOut, isAuthenticated: api.auth.isAuthenticated }}
    >
      <AuthLoading><p className="p-6">Loading...</p></AuthLoading>
      <Unauthenticated><SignIn /></Unauthenticated>
      <Authenticated><App /><SignOut /></Authenticated>
    </ConvexAuthProvider>
  </StrictMode>,
)