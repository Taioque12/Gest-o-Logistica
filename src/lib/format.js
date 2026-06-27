import { format, parseISO, isValid } from 'date-fns'

// Formata um timestamp ISO para data/hora legível (pt-BR).
export function formatDateTime(value) {
  if (!value) return '—'
  const date = typeof value === 'string' ? parseISO(value) : value
  return isValid(date) ? format(date, 'dd/MM/yyyy HH:mm') : '—'
}

export function formatDate(value) {
  if (!value) return '—'
  const date = typeof value === 'string' ? parseISO(value) : value
  return isValid(date) ? format(date, 'dd/MM/yyyy') : '—'
}

// Converte um valor de <input type="datetime-local"> em ISO para o banco.
export function localInputToIso(value) {
  if (!value) return null
  const date = new Date(value)
  return isValid(date) ? date.toISOString() : null
}

// Converte um ISO do banco para o formato aceito por <input type="datetime-local">.
export function isoToLocalInput(value) {
  if (!value) return ''
  const date = typeof value === 'string' ? parseISO(value) : value
  if (!isValid(date)) return ''
  return format(date, "yyyy-MM-dd'T'HH:mm")
}

export function formatNumber(value, suffix = '') {
  if (value === null || value === undefined || value === '') return '—'
  const n = Number(value)
  if (Number.isNaN(n)) return '—'
  return `${n.toLocaleString('pt-BR')}${suffix}`
}
