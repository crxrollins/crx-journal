import { useCallback, useEffect, useState } from 'react'
import { supabase } from './supabase'

export function useTrades() {
  const [trades, setTrades] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const load = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('trades')
      .select('*')
      .order('traded_at', { ascending: false })
    if (error) setError(error.message)
    else setTrades(data || [])
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  async function addTrade(t) {
    const { error } = await supabase.from('trades').insert(t)
    if (error) return error.message
    await load()
    return ''
  }

  async function updateTrade(id, t) {
    const { error } = await supabase.from('trades').update(t).eq('id', id)
    if (error) return error.message
    await load()
    return ''
  }

  async function removeTrade(id) {
    const { error } = await supabase.from('trades').delete().eq('id', id)
    if (error) return error.message
    await load()
    return ''
  }

  return { trades, loading, error, load, addTrade, updateTrade, removeTrade }
}
