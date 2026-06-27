import CrudPage from '../components/CrudPage'
import StatusBadge from '../components/StatusBadge'
import { CAMINHAO_STATUS, labelFor, toneFor } from '../lib/constants'
import { formatNumber } from '../lib/format'

const columns = [
  { key: 'placa', header: 'Placa' },
  { key: 'modelo', header: 'Modelo' },
  { key: 'ano', header: 'Ano' },
  {
    key: 'capacidade_kg',
    header: 'Cap. (kg)',
    render: (r) => formatNumber(r.capacidade_kg, ' kg'),
  },
  {
    key: 'capacidade_m3',
    header: 'Cap. (m³)',
    render: (r) => formatNumber(r.capacidade_m3, ' m³'),
  },
  {
    key: 'status',
    header: 'Status',
    render: (r) => (
      <StatusBadge
        label={labelFor(CAMINHAO_STATUS, r.status)}
        tone={toneFor(CAMINHAO_STATUS, r.status)}
      />
    ),
  },
]

const fields = [
  { name: 'placa', label: 'Placa', required: true },
  { name: 'modelo', label: 'Modelo' },
  { name: 'ano', label: 'Ano', type: 'number' },
  { name: 'capacidade_kg', label: 'Capacidade (kg)', type: 'number', step: 'any' },
  { name: 'capacidade_m3', label: 'Capacidade (m³)', type: 'number', step: 'any' },
  { name: 'status', label: 'Status', type: 'select', options: CAMINHAO_STATUS, required: true },
]

const defaults = {
  placa: '',
  modelo: '',
  ano: '',
  capacidade_kg: '',
  capacidade_m3: '',
  status: 'disponivel',
}

const toPayload = (v) => ({
  placa: v.placa?.toUpperCase().trim(),
  modelo: v.modelo || null,
  ano: v.ano === '' ? null : Number(v.ano),
  capacidade_kg: v.capacidade_kg === '' ? null : Number(v.capacidade_kg),
  capacidade_m3: v.capacidade_m3 === '' ? null : Number(v.capacidade_m3),
  status: v.status,
})

export default function Caminhoes() {
  return (
    <CrudPage
      title="Caminhões"
      subtitle="Frota e controle de status"
      table="caminhoes"
      addLabel="Novo caminhão"
      columns={columns}
      fields={fields}
      defaults={defaults}
      toPayload={toPayload}
    />
  )
}
