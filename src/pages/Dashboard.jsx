import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { VIAGEM_STATUS, labelFor, toneFor } from '../lib/constants'
import { formatDateTime } from '../lib/format'

export default function Dashboard() {
  const [stats, setStats] = useState({
    emTransito: 0,
    viagensHoje: 0,
    caminhoesDisponiveis: 0,
    ocorrenciasAbertas: 0,
  })
  const [viagensAtivas, setViagensAtivas] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const inicioDia = new Date()
      inicioDia.setHours(0, 0, 0, 0)
      const fimDia = new Date()
      fimDia.setHours(23, 59, 59, 999)

      const [emTransito, hoje, caminhoes, ocorrencias, ativas] =
        await Promise.all([
          supabase
            .from('viagens')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'em_transito'),
          supabase
            .from('viagens')
            .select('id', { count: 'exact', head: true })
            .gte('data_saida_prevista', inicioDia.toISOString())
            .lte('data_saida_prevista', fimDia.toISOString()),
          supabase
            .from('caminhoes')
            .select('id', { count: 'exact', head: true })
            .eq('status', 'disponivel'),
          supabase
            .from('ocorrencias')
            .select('id', { count: 'exact', head: true })
            .eq('resolvida', false),
          supabase
            .from('viagens')
            .select(
              '*, rota:rotas(nome, destino:destinos(nome)), caminhao:caminhoes(placa), motorista:motoristas(nome)',
            )
            .in('status', ['agendada', 'carregando', 'em_transito'])
            .order('data_saida_prevista', { ascending: true })
            .limit(10),
        ])

      setStats({
        emTransito: emTransito.count ?? 0,
        viagensHoje: hoje.count ?? 0,
        caminhoesDisponiveis: caminhoes.count ?? 0,
        ocorrenciasAbertas: ocorrencias.count ?? 0,
      })
      setViagensAtivas(ativas.data ?? [])
      setLoading(false)
    }
    load()
  }, [])

  return (
    <div>
      <PageHeader
        title="Dashboard"
        subtitle="Visão geral da operação logística"
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          label="Viagens em trânsito"
          value={stats.emTransito}
          icon="🚚"
          tone="blue"
        />
        <StatCard
          label="Viagens do dia"
          value={stats.viagensHoje}
          icon="📅"
          tone="gray"
        />
        <StatCard
          label="Caminhões disponíveis"
          value={stats.caminhoesDisponiveis}
          icon="✅"
          tone="green"
        />
        <StatCard
          label="Ocorrências abertas"
          value={stats.ocorrenciasAbertas}
          icon="⚠️"
          tone={stats.ocorrenciasAbertas > 0 ? 'red' : 'green'}
        />
      </div>

      <h2 className="mb-3 mt-8 text-lg font-semibold text-gray-900">
        Viagens em andamento
      </h2>

      <div className="card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200 text-sm">
            <thead className="bg-gray-50">
              <tr>
                {['Rota', 'Destino', 'Caminhão', 'Motorista', 'Saída prevista', 'Status', 'Prazo'].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left font-semibold text-gray-600"
                    >
                      {h}
                    </th>
                  ),
                )}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 bg-white">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    Carregando...
                  </td>
                </tr>
              ) : viagensAtivas.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-gray-400">
                    Nenhuma viagem em andamento.
                  </td>
                </tr>
              ) : (
                viagensAtivas.map((v) => (
                  <tr key={v.id} className="hover:bg-gray-50">
                    <td className="px-4 py-3">
                      <Link
                        to={`/viagens/${v.id}`}
                        className="text-brand-600 hover:underline"
                      >
                        {v.rota?.nome ?? '—'}
                      </Link>
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {v.rota?.destino?.nome ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {v.caminhao?.placa ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {v.motorista?.nome ?? '—'}
                    </td>
                    <td className="px-4 py-3 text-gray-700">
                      {formatDateTime(v.data_saida_prevista)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge
                        label={labelFor(VIAGEM_STATUS, v.status)}
                        tone={toneFor(VIAGEM_STATUS, v.status)}
                      />
                    </td>
                    <td className="px-4 py-3">
                      <PrazoSemaforo viagem={v} />
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

function StatCard({ label, value, icon, tone }) {
  const borders = {
    green: 'border-l-green-500',
    blue: 'border-l-blue-500',
    yellow: 'border-l-yellow-500',
    red: 'border-l-red-500',
    gray: 'border-l-gray-400',
  }
  return (
    <div className={`card border-l-4 ${borders[tone] ?? borders.gray} p-4`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-gray-500">{label}</p>
          <p className="mt-1 text-3xl font-bold text-gray-900">{value}</p>
        </div>
        <span className="text-3xl">{icon}</span>
      </div>
    </div>
  )
}

// Indicador semáforo comparando a chegada prevista com o momento atual.
function PrazoSemaforo({ viagem }) {
  if (viagem.status === 'entregue') {
    return <StatusBadge label="Entregue" tone="green" />
  }
  const prevista = viagem.data_chegada_prevista
    ? new Date(viagem.data_chegada_prevista)
    : null
  if (!prevista) {
    return <StatusBadge label="Sem prazo" tone="gray" />
  }
  const agora = new Date()
  const horasRestantes = (prevista - agora) / (1000 * 60 * 60)

  if (horasRestantes < 0) {
    return <StatusBadge label="Atrasado" tone="red" />
  }
  if (horasRestantes < 3) {
    return <StatusBadge label="Atenção" tone="yellow" />
  }
  return <StatusBadge label="No prazo" tone="green" />
}
