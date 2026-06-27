import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'

/**
 * Hook genérico de CRUD para uma tabela do Supabase.
 *
 * @param {string} table   Nome da tabela.
 * @param {object} options
 * @param {string} options.select  Cláusula select (suporta joins do PostgREST).
 * @param {object} options.orderBy { column, ascending }
 */
export function useSupabaseTable(table, options = {}) {
  const { select = '*', orderBy = { column: 'created_at', ascending: false } } =
    options

  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchRows = useCallback(async () => {
    setLoading(true)
    setError(null)
    let query = supabase.from(table).select(select)
    if (orderBy) {
      query = query.order(orderBy.column, { ascending: orderBy.ascending })
    }
    const { data, error: queryError } = await query
    if (queryError) {
      setError(queryError.message)
      setRows([])
    } else {
      setRows(data ?? [])
    }
    setLoading(false)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [table, select, orderBy?.column, orderBy?.ascending])

  useEffect(() => {
    fetchRows()
  }, [fetchRows])

  const create = async (payload) => {
    const { data, error: e } = await supabase
      .from(table)
      .insert(payload)
      .select()
    if (e) throw new Error(e.message)
    await fetchRows()
    return data
  }

  const update = async (id, payload) => {
    const { data, error: e } = await supabase
      .from(table)
      .update(payload)
      .eq('id', id)
      .select()
    if (e) throw new Error(e.message)
    await fetchRows()
    return data
  }

  const remove = async (id) => {
    const { error: e } = await supabase.from(table).delete().eq('id', id)
    if (e) throw new Error(e.message)
    await fetchRows()
  }

  return { rows, loading, error, refetch: fetchRows, create, update, remove }
}
