import CrudPage from '../components/CrudPage'
import StatusBadge from '../components/StatusBadge'
import { ESTADOS_BR } from '../lib/constants'

const columns = [
  { key: 'nome', header: 'Nome' },
  { key: 'cidade', header: 'Cidade' },
  { key: 'estado', header: 'UF' },
  { key: 'responsavel_nome', header: 'Responsável' },
  { key: 'responsavel_telefone', header: 'Telefone' },
  {
    key: 'ativo',
    header: 'Situação',
    render: (r) =>
      r.ativo ? (
        <StatusBadge label="Ativa" tone="green" />
      ) : (
        <StatusBadge label="Inativa" tone="gray" />
      ),
  },
]

const fields = [
  { name: 'nome', label: 'Nome', required: true, colSpan: 2 },
  { name: 'cidade', label: 'Cidade' },
  {
    name: 'estado',
    label: 'Estado (UF)',
    type: 'select',
    options: ESTADOS_BR.map((uf) => ({ value: uf, label: uf })),
  },
  { name: 'endereco', label: 'Endereço', colSpan: 2 },
  { name: 'latitude', label: 'Latitude', type: 'number', step: 'any' },
  { name: 'longitude', label: 'Longitude', type: 'number', step: 'any' },
  { name: 'responsavel_nome', label: 'Responsável' },
  { name: 'responsavel_telefone', label: 'Telefone do responsável' },
  { name: 'ativo', label: 'Fazenda ativa', type: 'checkbox', colSpan: 2 },
]

const defaults = {
  nome: '',
  cidade: '',
  estado: '',
  endereco: '',
  latitude: '',
  longitude: '',
  responsavel_nome: '',
  responsavel_telefone: '',
  ativo: true,
}

const toPayload = (v) => ({
  nome: v.nome,
  cidade: v.cidade || null,
  estado: v.estado || null,
  endereco: v.endereco || null,
  latitude: v.latitude === '' ? null : Number(v.latitude),
  longitude: v.longitude === '' ? null : Number(v.longitude),
  responsavel_nome: v.responsavel_nome || null,
  responsavel_telefone: v.responsavel_telefone || null,
  ativo: Boolean(v.ativo),
})

export default function Fazendas() {
  return (
    <CrudPage
      title="Fazendas"
      subtitle="Cadastro de fazendas (origem das cargas)"
      table="fazendas"
      addLabel="Nova fazenda"
      columns={columns}
      fields={fields}
      defaults={defaults}
      toPayload={toPayload}
    />
  )
}
