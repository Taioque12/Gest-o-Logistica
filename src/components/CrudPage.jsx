import { useState } from 'react'
import toast from 'react-hot-toast'
import { Loader2 } from 'lucide-react'
import { useSupabaseTable } from '../hooks/useSupabaseTable'
import DataTable from './DataTable'
import Modal from './Modal'
import PageHeader from './PageHeader'
import FormFields from './FormFields'

/**
 * Página CRUD genérica: lista + modal de criação/edição + exclusão.
 *
 * @param {string} title
 * @param {string} subtitle
 * @param {string} table        nome da tabela no Supabase
 * @param {string} select       cláusula select (joins)
 * @param {Array}  columns      colunas da DataTable
 * @param {Array}  fields       definições de campos do formulário
 * @param {object} defaults     valores padrão de um novo registro
 * @param {func}   toForm       (row) => valores do formulário (edição)
 * @param {func}   toPayload    (values) => payload para o banco
 * @param {string} addLabel
 */
export default function CrudPage({
  title,
  subtitle,
  table,
  select = '*',
  columns,
  fields,
  defaults = {},
  toForm,
  toPayload,
  addLabel = 'Novo',
  extraColumns = [],
}) {
  const { rows, loading, create, update, remove } = useSupabaseTable(table, {
    select,
  })

  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [values, setValues] = useState(defaults)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const openCreate = () => {
    setEditing(null)
    setValues(defaults)
    setError(null)
    setModalOpen(true)
  }

  const openEdit = (row) => {
    setEditing(row)
    setValues(toForm ? toForm(row) : row)
    setError(null)
    setModalOpen(true)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    try {
      const payload = toPayload ? toPayload(values) : values
      if (editing) {
        await update(editing.id, payload)
      } else {
        await create(payload)
      }
      setModalOpen(false)
      toast.success('Salvo com sucesso!')
    } catch (err) {
      setError(err.message)
      toast.error('Erro ao salvar')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (row) => {
    if (!window.confirm(`Excluir "${row.nome ?? row.placa ?? 'registro'}"?`)) return
    try {
      await remove(row.id)
      toast.success('Excluído com sucesso!')
    } catch (err) {
      toast.error('Não foi possível excluir: ' + err.message)
    }
  }

  const actionsColumn = {
    key: 'actions',
    header: 'Ações',
    searchable: false,
    render: (row) => (
      <div className="flex gap-2">
        <button
          onClick={(e) => {
            e.stopPropagation()
            openEdit(row)
          }}
          className="text-brand-600 hover:underline"
        >
          Editar
        </button>
        <button
          onClick={(e) => {
            e.stopPropagation()
            handleDelete(row)
          }}
          className="text-red-600 hover:underline"
        >
          Excluir
        </button>
      </div>
    ),
  }

  return (
    <div>
      <PageHeader
        title={title}
        subtitle={subtitle}
        action={
          <button className="btn-primary" onClick={openCreate}>
            + {addLabel}
          </button>
        }
      />

      <DataTable
        columns={[...columns, ...extraColumns, actionsColumn]}
        data={rows}
        loading={loading}
      />

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? `Editar ${title}` : `${addLabel}`}
      >
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormFields fields={fields} values={values} onChange={setValues} />

          {error && (
            <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </p>
          )}

          <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setModalOpen(false)}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving && <Loader2 className="h-4 w-4 animate-spin" />}
              {saving ? 'Salvando...' : 'Salvar'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  )
}
