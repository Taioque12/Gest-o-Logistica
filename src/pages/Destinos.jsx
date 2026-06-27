import CrudPage from '../components/CrudPage'
import StatusBadge from '../components/StatusBadge'
import { DESTINO_TIPOS, labelFor } from '../lib/constants'

const columns = [
  { key: 'nome', header: 'Nome' },
  {
    key: 'tipo',
    header: 'Tipo',
    render: (r) => labelFor(DESTINO_TIPOS, r.tipo),
  },
  { key: 'cidade', header: 'Cidade' },
  {
    key: 'ativo',
    header: 'Situação',
    render: (r) =>
      r.ativo ? (
        <StatusBadge label="Ativo" tone="green" />
      ) : (
        <StatusBadge label="Inativo" tone="gray" />
      ),
  },
]

const fields = [
  { name: 'nome', label: 'Nome', required: true, colSpan: 2 },
  { name: 'tipo', label: 'Tipo', type: 'select', options: DESTINO_TIPOS, required: true },
  { name: 'cidade', label: 'Cidade' },
  { name: 'endereco', label: 'Endereço', colSpan: 2 },
  { name: 'latitude', label: 'Latitude', type: 'number', step: 'any' },
  { name: 'longitude', label: 'Longitude', type: 'number', step: 'any' },
  { name: 'ativo', label: 'Destino ativo', type: 'checkbox', colSpan: 2 },
]

const defaults = {
  nome: '',
  tipo: 'cliente',
  cidade: '',
  endereco: '',
  latitude: '',
  longitude: '',
  ativo: true,
}

const toPayload = (v) => ({
  nome: v.nome,
  tipo: v.tipo,
  cidade: v.cidade || null,
  endereco: v.endereco || null,
  latitude: v.latitude === '' ? null : Number(v.latitude),
  longitude: v.longitude === '' ? null : Number(v.longitude),
  ativo: Boolean(v.ativo),
})

export default function Destinos() {
  return (
    <CrudPage
      title="Destinos"
      subtitle="Locais de entrega — a Bracell já vem cadastrada"
      table="destinos"
      addLabel="Novo destino"
      columns={columns}
      fields={fields}
      defaults={defaults}
      toPayload={toPayload}
    />
  )
}
