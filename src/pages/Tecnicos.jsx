import CrudPage from '../components/CrudPage'
import StatusBadge from '../components/StatusBadge'
import { TECNICO_STATUS, labelFor, toneFor } from '../lib/constants'

const columns = [
  { key: 'nome', header: 'Nome' },
  { key: 'email', header: 'E-mail' },
  { key: 'telefone', header: 'Telefone' },
  { key: 'area_atuacao', header: 'Área de atuação' },
  {
    key: 'status',
    header: 'Status',
    render: (r) => (
      <StatusBadge
        label={labelFor(TECNICO_STATUS, r.status)}
        tone={toneFor(TECNICO_STATUS, r.status)}
      />
    ),
  },
]

const fields = [
  { name: 'nome', label: 'Nome', required: true, colSpan: 2 },
  { name: 'email', label: 'E-mail', type: 'email' },
  { name: 'telefone', label: 'Telefone' },
  { name: 'area_atuacao', label: 'Área de atuação', colSpan: 2 },
  { name: 'status', label: 'Status', type: 'select', options: TECNICO_STATUS, required: true },
]

const defaults = {
  nome: '',
  email: '',
  telefone: '',
  area_atuacao: '',
  status: 'ativo',
}

const toPayload = (v) => ({
  nome: v.nome,
  email: v.email || null,
  telefone: v.telefone || null,
  area_atuacao: v.area_atuacao || null,
  status: v.status,
})

export default function Tecnicos() {
  return (
    <CrudPage
      title="Técnicos de Logística"
      subtitle="Equipe responsável pelas rotas e viagens"
      table="tecnicos_logistica"
      addLabel="Novo técnico"
      columns={columns}
      fields={fields}
      defaults={defaults}
      toPayload={toPayload}
    />
  )
}
