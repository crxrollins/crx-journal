import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './lib/AuthContext'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import JournalHome from './pages/JournalHome'
import MarketJournal from './pages/MarketJournal'
import News from './pages/News'
import Charts from './pages/Charts'
import Exchanges from './pages/Exchanges'
import Layout from './components/Layout'

function Protected({ children }) {
  const { session, loading } = useAuth()
  if (loading) return <div className="p-8 text-slate-400">লোড হচ্ছে...</div>
  return session ? <Layout>{children}</Layout> : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<Protected><Dashboard /></Protected>} />
          <Route path="/journal" element={<Protected><JournalHome /></Protected>} />
          <Route path="/journal/:market" element={<Protected><MarketJournal /></Protected>} />
          <Route path="/news" element={<Protected><News /></Protected>} />
          <Route path="/charts" element={<Protected><Charts /></Protected>} />
          <Route path="/exchanges" element={<Protected><Exchanges /></Protected>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  )
}
