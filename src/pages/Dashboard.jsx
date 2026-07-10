import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Cell,
} from 'recharts'
import { supabase } from '../lib/supabase'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import { VIAGEM_STATUS, labelFor, toneFor } from '../lib/constants'
import { formatDateTime } from '../lib/format'

const STATUS_CHART_COLORS = {
  agendada: '#94a3b8',
  carregando: '#f59e0b',
  em_transito: '#3b82f6',
  entregue: '#10b981',
  cancelada: '#ef4444',
}

export default function Dashboard() {
  const [stats, setStats] = useState({
    emTransito: 0,
    viagensHoje: 0,
    caminhoesDisponiveis: 0,
    ocorrenciasAbertas: 0,
  })
  const [viagensAtivas, setViagensAtivas] = useState([])
  const [statusChart, setStatusChart] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      setLoading(true)
      const inicioDia = new Date()
      inicioDia.setHours(0, 0, 0, 0)
      const fimDia = new Date()
      fimDia.setHours(23, 59, 59, 999)

      const statusList = VIAGEM_STATUS.map((s) => s.value)

      const [emTransito, hoje, caminhoes, ocorrencias, ativas, ...porStatus] =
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
          ...statusList.map((status) =>
            supabase
              .from('viagens')
              .select('id', { count: 'exact', head: true })
              .eq('status', status),
          ),
        ])

      setStats({
        emTransito: emTransito.count ?? 0,
        viagensHoje: hoje.count ?? 0,
        caminhoesDisponiveis: caminhoes.count ?? 0,
        ocorrenciasAbertas: ocorrencias.count ?? 0,
      })
      setViagensAtivas(ativas.data ?? [])
      setStatusChart(
        statusList.map((status, i) => ({
          status,
          label: labelFor(VIAGEM_STATUS, status),
          total: porStatus[i]?.count ?? 0,
        })),
      )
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
        {[
          {
            label: 'Viagens em trânsito',
            value: stats.emTransito,
            icon: '🚚',
            tone: 'blue',
          },
          {
            label: 'Viagens do dia',
            value: stats.viagensHoje,
            icon: '📅',
            tone: 'gray',
          },
          {
            label: 'Caminhões disponíveis',
            value: stats.caminhoesDisponiveis,
            icon: '✅',
            tone: 'green',
          },
          {
            label: 'Ocorrências abertas',
            value: stats.ocorrenciasAbertas,
            icon: '⚠️',
            tone: stats.ocorrenciasAbertas > 0 ? 'red' : 'green',
          },
        ].map((card, index) => (
          <motion.div
            key={card.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 * index, duration: 0.35, ease: 'easeOut' }}
          >
            <StatCard {...card} />
          </motion.div>
        ))}
      </div>

      <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="card p-4 lg:col-span-1">
          <h2 className="mb-3 text-lg font-semibold text-gray-900">
            Viagens por status
          </h2>
          {loading ? (
            <p className="py-8 text-center text-sm text-gray-400">
              Carregando...
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={240}>
              <BarChart data={statusChart} layout="vertical" margin={{ left: 12 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} fontSize={12} />
                <YAxis
                  type="category"
                  dataKey="label"
                  width={90}
                  fontSize={12}
                />
                <Tooltip cursor={{ fill: '#f1f5f9' }} />
                <Bar dataKey="total" radius={[0, 6, 6, 0]}>
                  {statusChart.map((entry) => (
                    <Cell
                      key={entry.status}
                      fill={STATUS_CHART_COLORS[entry.status] ?? '#94a3b8'}
                    />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          )}
        </div>

        <div className="lg:col-span-2">
          <h2 className="mb-3 text-lg font-semibold text-gray-900">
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
      </div>
    </div>
  )
}

function StatCard({ label, value, icon, tone }) {
  const borders = {
    green: 'border-l-emerald-500',
    blue: 'border-l-blue-500',
    yellow: 'border-l-amber-500',
    red: 'border-l-red-500',
    gray: 'border-l-gray-400',
  }
  const gradients = {
    green: 'bg-gradient-to-br from-emerald-50 to-white',
    blue: 'bg-gradient-to-br from-blue-50 to-white',
    yellow: 'bg-gradient-to-br from-amber-50 to-white',
    red: 'bg-gradient-to-br from-red-50 to-white',
    gray: 'bg-gradient-to-br from-slate-50 to-white',
  }
  return (
    <div
      className={`card border-l-4 ${borders[tone] ?? borders.gray} ${gradients[tone] ?? gradients.gray} p-4`}
    >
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
