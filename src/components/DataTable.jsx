import { useMemo, useState } from 'react'

/**
 * Tabela reutilizável com busca/filtro básico no cliente.
 *
 * @param {Array}  columns   [{ key, header, render?, searchable? }]
 * @param {Array}  data      linhas
 * @param {string} loading   exibe estado de carregamento
 * @param {func}   onRowClick opcional
 * @param {string} emptyMessage
 */
export default function DataTable({
  columns,
  data,
  loading = false,
  onRowClick,
  emptyMessage = 'Nenhum registro encontrado.',
  searchPlaceholder = 'Buscar...',
}) {
  const [search, setSearch] = useState('')

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase()
    if (!term) return data
    const searchableKeys = columns
      .filter((c) => c.searchable !== false)
      .map((c) => c.key)
    return data.filter((row) =>
      searchableKeys.some((key) => {
        const value = row[key]
        return value != null && String(value).toLowerCase().includes(term)
      }),
    )
  }, [data, search, columns])

  return (
    <div className="card overflow-hidden">
      <div className="border-b border-gray-200 p-3">
        <input
          type="search"
          className="input max-w-xs"
          placeholder={searchPlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  className="px-4 py-3 text-left font-semibold text-gray-600"
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 bg-white">
            {loading ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-400">
                  Carregando...
                </td>
              </tr>
            ) : filtered.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="px-4 py-8 text-center text-gray-400">
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              filtered.map((row) => (
                <tr
                  key={row.id}
                  onClick={onRowClick ? () => onRowClick(row) : undefined}
                  className={onRowClick ? 'cursor-pointer hover:bg-gray-50' : ''}
                >
                  {columns.map((col) => (
                    <td key={col.key} className="px-4 py-3 text-gray-700">
                      {col.render ? col.render(row) : (row[col.key] ?? '—')}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  )
}
