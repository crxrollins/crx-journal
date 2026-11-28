import { supabase } from '../lib/supabase'
import { useAuth } from '../lib/AuthContext'

export default function Dashboard() {
  const { user } = useAuth()
  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold">স্বাগতম, {user?.email}</h1>
      <p className="mt-2 text-slate-400">ড্যাশবোর্ড পরের ধাপে আসছে।</p>
      <button
        onClick={() => supabase.auth.signOut()}
        className="mt-6 rounded-xl border border-white/10 px-4 py-2 hover:bg-white/5"
      >
        লগআউট
      </button>
    </div>
  )
}
