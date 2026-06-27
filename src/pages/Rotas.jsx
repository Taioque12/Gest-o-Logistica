import { useMemo } from 'react'
import CrudPage from '../components/CrudPage'
import StatusBadge from '../components/StatusBadge'
import { useSupabaseTable } from '../hooks/useSupabaseTable'
import { formatNumber } from '../lib/format'

const columns = [
  { key: 'nome', header: 'Nome' },
  {
    key: 'origem',
    header: 'Origem',
    searchable: false,
    render: (r) => r.fazenda_origem?.nome ?? '—',
  },
  {
    key: 'destino',
    header: 'Destino',
    searchable: false,
    render: (r) => r.destino?.nome ?? '—',
  },
  {
    key: 'distancia_km',
    header: 'Distância',
    render: (r) => formatNumber(r.distancia_km, ' km'),
  },
  {
    key: 'tempo_estimado_min',
    header: 'Tempo est.',
    render: (r) => formatNumber(r.tempo_estimado_min, ' min'),
  },
  {
    key: 'tecnico',
    header: 'Técnico',
    searchable: false,
    render: (r) => r.tecnico_responsavel?.nome ?? '—',
  },
  {
    key: 'ativa',
    header: 'Situação',
    render: (r) =>
      r.ativa ? (
        <StatusBadge label="Ativa" tone="green" />
      ) : (
        <StatusBadge label="Inativa" tone="gray" />
      ),
  },
]

const toForm = (row) => ({
  nome: row.nome ?? '',
  fazenda_origem_id: row.fazenda_origem_id ?? '',
  destino_id: row.destino_id ?? '',
  distancia_km: row.distancia_km ?? '',
  tempo_estimado_min: row.tempo_estimado_min ?? '',
  tecnico_responsavel_id: row.tecnico_responsavel_id ?? '',
  ativa: row.ativa ?? true,
})

const toPayload = (v) => ({
  nome: v.nome,
  fazenda_origem_id: v.fazenda_origem_id || null,
  destino_id: v.destino_id || null,
  distancia_km: v.distancia_km === '' ? null : Number(v.distancia_km),
  tempo_estimado_min:
    v.tempo_estimado_min === '' ? null : Number(v.tempo_estimado_min),
  tecnico_responsavel_id: v.tecnico_responsavel_id || null,
  ativa: Boolean(v.ativa),
})

export default function Rotas() {
  const { rows: fazendas } = useSupabaseTable('fazendas', {
    orderBy: { column: 'nome', ascending: true },
  })
  const { rows: destinos } = useSupabaseTable('destinos', {
    orderBy: { column: 'nome', ascending: true },
  })
  const { rows: tecnicos } = useSupabaseTable('tecnicos_logistica', {
    orderBy: { column: 'nome', ascending: true },
  })

  // Destino padrão: Bracell, se existir.
  const bracell = useMemo(
    () => destinos.find((d) => d.nome === 'Bracell'),
    [destinos],
  )

  const defaults = {
    nome: '',
    fazenda_origem_id: '',
    destino_id: bracell?.id ?? '',
    distancia_km: '',
    tempo_estimado_min: '',
    tecnico_responsavel_id: '',
    ativa: true,
  }

  const fields = [
    { name: 'nome', label: 'Nome da rota', required: true, colSpan: 2 },
    {
      name: 'fazenda_origem_id',
      label: 'Fazenda (origem)',
      type: 'select',
      required: true,
      options: fazendas
        .filter((f) => f.ativo)
        .map((f) => ({ value: f.id, label: f.nome })),
    },
    {
      name: 'destino_id',
      label: 'Destino',
      type: 'select',
      required: true,
      options: destinos
        .filter((d) => d.ativo)
        .map((d) => ({ value: d.id, label: d.nome })),
      help: 'Por padrão, a Bracell.',
    },
    { name: 'distancia_km', label: 'Distância (km)', type: 'number', step: 'any' },
    { name: 'tempo_estimado_min', label: 'Tempo estimado (min)', type: 'number' },
    {
      name: 'tecnico_responsavel_id',
      label: 'Técnico responsável',
      type: 'select',
      options: tecnicos
        .filter((t) => t.status === 'ativo')
        .map((t) => ({ value: t.id, label: t.nome })),
    },
    { name: 'ativa', label: 'Rota ativa', type: 'checkbox', colSpan: 2 },
  ]

  return (
    <CrudPage
      title="Rotas"
      subtitle="Ligação fazenda → destino, com técnico responsável"
      table="rotas"
      select="*, fazenda_origem:fazendas(id, nome), destino:destinos(id, nome), tecnico_responsavel:tecnicos_logistica(id, nome)"
      addLabel="Nova rota"
      columns={columns}
      fields={fields}
      defaults={defaults}
      toForm={toForm}
      toPayload={toPayload}
    />
  )
}
