import { useSession } from './lib/useSession'
import { HomePage } from './pages/HomePage'
import { LoginPage } from './pages/LoginPage'
import './App.css'

function App() {
  const { session, isLoading } = useSession()

  if (isLoading) return <main className="page">טוען...</main>
  return session ? <HomePage /> : <LoginPage />
}

export default App
