import CrudPage from '../components/CrudPage'
import StatusBadge from '../components/StatusBadge'
import { useSupabaseTable } from '../hooks/useSupabaseTable'
import {
  MOTORISTA_STATUS,
  CNH_CATEGORIAS,
  labelFor,
  toneFor,
} from '../lib/constants'

const columns = [
  { key: 'nome', header: 'Nome' },
  { key: 'cpf', header: 'CPF' },
  { key: 'cnh', header: 'CNH' },
  { key: 'categoria_cnh', header: 'Cat.' },
  { key: 'telefone', header: 'Telefone' },
  {
    key: 'caminhao',
    header: 'Caminhão',
    searchable: false,
    render: (r) => r.caminhao?.placa ?? '—',
  },
  {
    key: 'status',
    header: 'Status',
    render: (r) => (
      <StatusBadge
        label={labelFor(MOTORISTA_STATUS, r.status)}
        tone={toneFor(MOTORISTA_STATUS, r.status)}
      />
    ),
  },
]

const defaults = {
  nome: '',
  cpf: '',
  cnh: '',
  categoria_cnh: '',
  telefone: '',
  caminhao_id: '',
  status: 'ativo',
}

const toForm = (row) => ({
  nome: row.nome ?? '',
  cpf: row.cpf ?? '',
  cnh: row.cnh ?? '',
  categoria_cnh: row.categoria_cnh ?? '',
  telefone: row.telefone ?? '',
  caminhao_id: row.caminhao_id ?? '',
  status: row.status ?? 'ativo',
})

const toPayload = (v) => ({
  nome: v.nome,
  cpf: v.cpf?.trim(),
  cnh: v.cnh || null,
  categoria_cnh: v.categoria_cnh || null,
  telefone: v.telefone || null,
  caminhao_id: v.caminhao_id || null,
  status: v.status,
})

export default function Motoristas() {
  const { rows: caminhoes } = useSupabaseTable('caminhoes', {
    orderBy: { column: 'placa', ascending: true },
  })

  const fields = [
    { name: 'nome', label: 'Nome', required: true, colSpan: 2 },
    { name: 'cpf', label: 'CPF', required: true },
    { name: 'telefone', label: 'Telefone' },
    { name: 'cnh', label: 'CNH' },
    {
      name: 'categoria_cnh',
      label: 'Categoria CNH',
      type: 'select',
      options: CNH_CATEGORIAS.map((c) => ({ value: c, label: c })),
    },
    {
      name: 'caminhao_id',
      label: 'Caminhão vinculado',
      type: 'select',
      options: caminhoes.map((c) => ({
        value: c.id,
        label: `${c.placa}${c.modelo ? ' — ' + c.modelo : ''}`,
      })),
    },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      options: MOTORISTA_STATUS,
      required: true,
    },
  ]

  return (
    <CrudPage
      title="Motoristas"
      subtitle="Equipe de motoristas e vínculo com a frota"
      table="motoristas"
      select="*, caminhao:caminhoes(id, placa, modelo)"
      addLabel="Novo motorista"
      columns={columns}
      fields={fields}
      defaults={defaults}
      toForm={toForm}
      toPayload={toPayload}
    />
  )
}
