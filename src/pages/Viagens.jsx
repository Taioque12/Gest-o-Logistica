import { useNavigate } from 'react-router-dom'
import CrudPage from '../components/CrudPage'
import StatusBadge from '../components/StatusBadge'
import { useSupabaseTable } from '../hooks/useSupabaseTable'
import { VIAGEM_STATUS, labelFor, toneFor } from '../lib/constants'
import {
  formatDateTime,
  isoToLocalInput,
  localInputToIso,
} from '../lib/format'

const toForm = (row) => ({
  rota_id: row.rota_id ?? '',
  caminhao_id: row.caminhao_id ?? '',
  motorista_id: row.motorista_id ?? '',
  tecnico_id: row.tecnico_id ?? '',
  tipo_madeira: row.tipo_madeira ?? '',
  volume_m3: row.volume_m3 ?? '',
  peso_kg: row.peso_kg ?? '',
  data_saida_prevista: isoToLocalInput(row.data_saida_prevista),
  data_saida_real: isoToLocalInput(row.data_saida_real),
  data_chegada_prevista: isoToLocalInput(row.data_chegada_prevista),
  data_chegada_real: isoToLocalInput(row.data_chegada_real),
  status: row.status ?? 'agendada',
  observacoes: row.observacoes ?? '',
})

const toPayload = (v) => ({
  rota_id: v.rota_id || null,
  caminhao_id: v.caminhao_id || null,
  motorista_id: v.motorista_id || null,
  tecnico_id: v.tecnico_id || null,
  tipo_madeira: v.tipo_madeira || null,
  volume_m3: v.volume_m3 === '' ? null : Number(v.volume_m3),
  peso_kg: v.peso_kg === '' ? null : Number(v.peso_kg),
  data_saida_prevista: localInputToIso(v.data_saida_prevista),
  data_saida_real: localInputToIso(v.data_saida_real),
  data_chegada_prevista: localInputToIso(v.data_chegada_prevista),
  data_chegada_real: localInputToIso(v.data_chegada_real),
  status: v.status,
  observacoes: v.observacoes || null,
})

const defaults = {
  rota_id: '',
  caminhao_id: '',
  motorista_id: '',
  tecnico_id: '',
  tipo_madeira: '',
  volume_m3: '',
  peso_kg: '',
  data_saida_prevista: '',
  data_saida_real: '',
  data_chegada_prevista: '',
  data_chegada_real: '',
  status: 'agendada',
  observacoes: '',
}

export default function Viagens() {
  const navigate = useNavigate()

  const { rows: rotas } = useSupabaseTable('rotas', {
    select: '*, fazenda_origem:fazendas(nome), destino:destinos(nome)',
    orderBy: { column: 'nome', ascending: true },
  })
  const { rows: caminhoes } = useSupabaseTable('caminhoes', {
    orderBy: { column: 'placa', ascending: true },
  })
  const { rows: motoristas } = useSupabaseTable('motoristas', {
    orderBy: { column: 'nome', ascending: true },
  })
  const { rows: tecnicos } = useSupabaseTable('tecnicos_logistica', {
    orderBy: { column: 'nome', ascending: true },
  })

  // Monta o payload e alerta se a carga ultrapassa a capacidade do caminhão.
  const buildPayload = (v) => {
    const payload = toPayload(v)
    const cam = caminhoes.find((c) => c.id === v.caminhao_id)
    if (cam) {
      const probs = []
      if (
        cam.capacidade_kg != null &&
        payload.peso_kg != null &&
        payload.peso_kg > Number(cam.capacidade_kg)
      ) {
        probs.push(
          `Peso ${payload.peso_kg} kg excede a capacidade (${cam.capacidade_kg} kg)`,
        )
      }
      if (
        cam.capacidade_m3 != null &&
        payload.volume_m3 != null &&
        payload.volume_m3 > Number(cam.capacidade_m3)
      ) {
        probs.push(
          `Volume ${payload.volume_m3} m³ excede a capacidade (${cam.capacidade_m3} m³)`,
        )
      }
      if (probs.length > 0) {
        const ok = window.confirm(
          `Atenção — carga acima da capacidade do caminhão ${cam.placa}:\n\n- ${probs.join(
            '\n- ',
          )}\n\nSalvar mesmo assim?`,
        )
        if (!ok) throw new Error('Salvamento cancelado: carga acima da capacidade.')
      }
    }
    return payload
  }

  const columns = [
    {
      key: 'rota',
      header: 'Rota',
      searchable: false,
      render: (r) => r.rota?.nome ?? '—',
    },
    {
      key: 'caminhao',
      header: 'Caminhão',
      searchable: false,
      render: (r) => r.caminhao?.placa ?? '—',
    },
    {
      key: 'motorista',
      header: 'Motorista',
      searchable: false,
      render: (r) => r.motorista?.nome ?? '—',
    },
    { key: 'tipo_madeira', header: 'Madeira' },
    {
      key: 'data_saida_prevista',
      header: 'Saída prevista',
      render: (r) => formatDateTime(r.data_saida_prevista),
    },
    {
      key: 'status',
      header: 'Status',
      render: (r) => (
        <StatusBadge
          label={labelFor(VIAGEM_STATUS, r.status)}
          tone={toneFor(VIAGEM_STATUS, r.status)}
        />
      ),
    },
  ]

  const extraColumns = [
    {
      key: 'acompanhar',
      header: '',
      searchable: false,
      render: (r) => (
        <button
          onClick={(e) => {
            e.stopPropagation()
            navigate(`/viagens/${r.id}`)
          }}
          className="text-brand-600 hover:underline"
        >
          Acompanhar
        </button>
      ),
    },
  ]

  const fields = [
    {
      name: 'rota_id',
      label: 'Rota',
      type: 'select',
      required: true,
      colSpan: 2,
      options: rotas.map((r) => ({
        value: r.id,
        label: `${r.nome} (${r.fazenda_origem?.nome ?? '?'} → ${
          r.destino?.nome ?? '?'
        })`,
      })),
    },
    {
      name: 'caminhao_id',
      label: 'Caminhão',
      type: 'select',
      options: caminhoes.map((c) => ({
        value: c.id,
        label: `${c.placa}${c.modelo ? ' — ' + c.modelo : ''}`,
      })),
    },
    {
      name: 'motorista_id',
      label: 'Motorista',
      type: 'select',
      options: motoristas.map((m) => ({ value: m.id, label: m.nome })),
    },
    {
      name: 'tecnico_id',
      label: 'Técnico',
      type: 'select',
      options: tecnicos.map((t) => ({ value: t.id, label: t.nome })),
    },
    {
      name: 'status',
      label: 'Status',
      type: 'select',
      required: true,
      options: VIAGEM_STATUS,
    },
    { name: 'tipo_madeira', label: 'Tipo de madeira' },
    { name: 'volume_m3', label: 'Volume (m³)', type: 'number', step: 'any' },
    { name: 'peso_kg', label: 'Peso (kg)', type: 'number', step: 'any' },
    { name: 'data_saida_prevista', label: 'Saída prevista', type: 'datetime' },
    { name: 'data_saida_real', label: 'Saída real', type: 'datetime' },
    { name: 'data_chegada_prevista', label: 'Chegada prevista', type: 'datetime' },
    { name: 'data_chegada_real', label: 'Chegada real', type: 'datetime' },
    { name: 'observacoes', label: 'Observações', type: 'textarea', colSpan: 2 },
  ]

  return (
    <CrudPage
      title="Viagens"
      subtitle="Criação e acompanhamento das viagens"
      table="viagens"
      select="*, rota:rotas(id, nome), caminhao:caminhoes(id, placa), motorista:motoristas(id, nome), tecnico:tecnicos_logistica(id, nome)"
      addLabel="Nova viagem"
      columns={columns}
      extraColumns={extraColumns}
      fields={fields}
      defaults={defaults}
      toForm={toForm}
      toPayload={buildPayload}
    />
  )
}
