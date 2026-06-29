import { useCallback, useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import PageHeader from '../components/PageHeader'
import StatusBadge from '../components/StatusBadge'
import Modal from '../components/Modal'
import MapView from '../components/MapView'
import {
  VIAGEM_STATUS,
  OCORRENCIA_TIPOS,
  labelFor,
  toneFor,
} from '../lib/constants'
import { formatDateTime } from '../lib/format'

const VIAGEM_SELECT =
  '*, rota:rotas(nome, fazenda_origem:fazendas(nome, latitude, longitude), destino:destinos(nome, latitude, longitude)), caminhao:caminhoes(placa, modelo), motorista:motoristas(nome), tecnico:tecnicos_logistica(nome)'

export default function ViagemDetalhe() {
  const { id } = useParams()
  const navigate = useNavigate()

  const [viagem, setViagem] = useState(null)
  const [checkpoints, setCheckpoints] = useState([])
  const [ocorrencias, setOcorrencias] = useState([])
  const [loading, setLoading] = useState(true)

  const [checkpointModal, setCheckpointModal] = useState(false)
  const [ocorrenciaModal, setOcorrenciaModal] = useState(false)

  const load = useCallback(async () => {
    setLoading(true)
    const [v, c, o] = await Promise.all([
      supabase.from('viagens').select(VIAGEM_SELECT).eq('id', id).single(),
      supabase
        .from('checkpoints')
        .select('*')
        .eq('viagem_id', id)
        .order('registrado_em', { ascending: false }),
      supabase
        .from('ocorrencias')
        .select('*')
        .eq('viagem_id', id)
        .order('created_at', { ascending: false }),
    ])
    setViagem(v.data)
    setCheckpoints(c.data ?? [])
    setOcorrencias(o.data ?? [])
    setLoading(false)
  }, [id])

  useEffect(() => {
    load()
  }, [load])

  const changeStatus = async (status) => {
    await supabase.from('viagens').update({ status }).eq('id', id)
    load()
  }

  const toggleOcorrencia = async (oc) => {
    await supabase
      .from('ocorrencias')
      .update({ resolvida: !oc.resolvida })
      .eq('id', oc.id)
    load()
  }

  if (loading) {
    return <p className="text-gray-400">Carregando...</p>
  }

  if (!viagem) {
    return (
      <div>
        <p className="text-gray-500">Viagem não encontrada.</p>
        <button className="btn-secondary mt-3" onClick={() => navigate('/viagens')}>
          ← Voltar
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Acompanhamento da Viagem"
        subtitle={viagem.rota?.nome}
        action={
          <button className="btn-secondary" onClick={() => navigate('/viagens')}>
            ← Voltar
          </button>
        }
      />

      {/* Resumo */}
      <div className="card p-5">
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <StatusBadge
            label={labelFor(VIAGEM_STATUS, viagem.status)}
            tone={toneFor(VIAGEM_STATUS, viagem.status)}
          />
          <div className="ml-auto flex flex-wrap items-center gap-2">
            <span className="text-sm text-gray-500">Mudar status:</span>
            <select
              className="input w-auto py-1"
              value={viagem.status}
              onChange={(e) => changeStatus(e.target.value)}
            >
              {VIAGEM_STATUS.map((s) => (
                <option key={s.value} value={s.value}>
                  {s.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3 lg:grid-cols-4">
          <Info label="Origem" value={viagem.rota?.fazenda_origem?.nome} />
          <Info label="Destino" value={viagem.rota?.destino?.nome} />
          <Info
            label="Caminhão"
            value={viagem.caminhao?.placa}
          />
          <Info label="Motorista" value={viagem.motorista?.nome} />
          <Info label="Técnico" value={viagem.tecnico?.nome} />
          <Info label="Tipo de madeira" value={viagem.tipo_madeira} />
          <Info label="Volume" value={viagem.volume_m3 ? `${viagem.volume_m3} m³` : null} />
          <Info label="Peso" value={viagem.peso_kg ? `${viagem.peso_kg} kg` : null} />
          <Info label="Saída prevista" value={formatDateTime(viagem.data_saida_prevista)} />
          <Info label="Saída real" value={formatDateTime(viagem.data_saida_real)} />
          <Info label="Chegada prevista" value={formatDateTime(viagem.data_chegada_prevista)} />
          <Info label="Chegada real" value={formatDateTime(viagem.data_chegada_real)} />
        </dl>

        {viagem.observacoes && (
          <p className="mt-4 rounded bg-gray-50 px-3 py-2 text-sm text-gray-600">
            {viagem.observacoes}
          </p>
        )}
      </div>

      {/* Mapa da viagem */}
      <ViagemMapa viagem={viagem} checkpoints={checkpoints} />

      {/* Checkpoints */}
      <section className="card">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3">
          <h2 className="font-semibold text-gray-900">Checkpoints</h2>
          <button className="btn-primary" onClick={() => setCheckpointModal(true)}>
            + Registrar checkpoint
          </button>
        </div>
        <div className="divide-y divide-gray-100">
          {checkpoints.length === 0 ? (
            <p className="px-5 py-6 text-center text-sm text-gray-400">
              Nenhum checkpoint registrado.
            </p>
          ) : (
            checkpoints.map((c) => (
              <div key={c.id} className="px-5 py-3 text-sm">
                <div className="flex items-center justify-between">
                  <span className="font-medium text-gray-800">
                    {c.status || 'Checkpoint'}
                  </span>
                  <span className="text-gray-400">
                    {formatDateTime(c.registrado_em)}
                  </span>
                </div>
                {c.observacao && (
                  <p className="mt-1 text-gray-600">{c.observacao}</p>
                )}
                {(c.latitude || c.longitude) && (
                  <p className="mt-1 text-xs text-gray-400">
                    📍 {c.latitude}, {c.longitude}
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </section>

      {/* Ocorrências */}
      <section className="card">
        <div className="flex items-center justify-between border-b border-gray-200 px-5 py-3">
          <h2 className="font-semibold text-gray-900">Ocorrências</h2>
          <button className="btn-primary" onClick={() => setOcorrenciaModal(true)}>
            + Registrar ocorrência
          </button>
        </div>
        <div className="divide-y divide-gray-100">
          {ocorrencias.length === 0 ? (
            <p className="px-5 py-6 text-center text-sm text-gray-400">
              Nenhuma ocorrência registrada.
            </p>
          ) : (
            ocorrencias.map((o) => (
              <div key={o.id} className="flex items-start justify-between px-5 py-3 text-sm">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium text-gray-800">
                      {labelFor(OCORRENCIA_TIPOS, o.tipo)}
                    </span>
                    {o.resolvida ? (
                      <StatusBadge label="Resolvida" tone="green" />
                    ) : (
                      <StatusBadge label="Aberta" tone="red" />
                    )}
                  </div>
                  {o.descricao && <p className="mt-1 text-gray-600">{o.descricao}</p>}
                  <p className="mt-1 text-xs text-gray-400">
                    {formatDateTime(o.created_at)}
                  </p>
                </div>
                <button
                  onClick={() => toggleOcorrencia(o)}
                  className="text-brand-600 hover:underline"
                >
                  {o.resolvida ? 'Reabrir' : 'Resolver'}
                </button>
              </div>
            ))
          )}
        </div>
      </section>

      {checkpointModal && (
        <CheckpointForm
          viagemId={id}
          onClose={() => setCheckpointModal(false)}
          onSaved={() => {
            setCheckpointModal(false)
            load()
          }}
        />
      )}

      {ocorrenciaModal && (
        <OcorrenciaForm
          viagemId={id}
          onClose={() => setOcorrenciaModal(false)}
          onSaved={() => {
            setOcorrenciaModal(false)
            load()
          }}
        />
      )}
    </div>
  )
}

function Info({ label, value }) {
  return (
    <div>
      <dt className="text-xs uppercase tracking-wide text-gray-400">{label}</dt>
      <dd className="mt-0.5 text-gray-800">{value || '—'}</dd>
    </div>
  )
}

const coord = (obj) =>
  obj && obj.latitude != null && obj.longitude != null
    ? [Number(obj.latitude), Number(obj.longitude)]
    : null

function ViagemMapa({ viagem, checkpoints }) {
  const origem = viagem.rota?.fazenda_origem
  const destino = viagem.rota?.destino
  const pOrigem = coord(origem)
  const pDestino = coord(destino)

  const markers = []
  if (pOrigem) {
    markers.push({
      id: 'origem',
      lat: pOrigem[0],
      lng: pOrigem[1],
      popup: <strong>Origem: {origem.nome}</strong>,
    })
  }
  if (pDestino) {
    markers.push({
      id: 'destino',
      lat: pDestino[0],
      lng: pDestino[1],
      popup: <strong>Destino: {destino.nome}</strong>,
    })
  }
  checkpoints.forEach((c) => {
    const p = coord(c)
    if (p) {
      markers.push({
        id: c.id,
        lat: p[0],
        lng: p[1],
        popup: (
          <div className="text-sm">
            <strong>{c.status || 'Checkpoint'}</strong>
            {c.observacao && <p className="mt-1">{c.observacao}</p>}
          </div>
        ),
      })
    }
  })

  const line = pOrigem && pDestino ? [pOrigem, pDestino] : null

  return (
    <section className="card overflow-hidden">
      <div className="border-b border-gray-200 px-5 py-3">
        <h2 className="font-semibold text-gray-900">Mapa da viagem</h2>
      </div>
      {markers.length === 0 ? (
        <p className="px-5 py-6 text-center text-sm text-gray-400">
          Sem coordenadas de origem, destino ou checkpoints para exibir no mapa.
        </p>
      ) : (
        <div className="p-3">
          <MapView markers={markers} line={line} height={360} />
        </div>
      )}
    </section>
  )
}

function CheckpointForm({ viagemId, onClose, onSaved }) {
  const [form, setForm] = useState({
    status: '',
    observacao: '',
    latitude: '',
    longitude: '',
  })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)
  const [locating, setLocating] = useState(false)

  const usarMinhaLocalizacao = () => {
    if (!navigator.geolocation) {
      setError('Geolocalização não suportada neste dispositivo.')
      return
    }
    setLocating(true)
    setError(null)
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setForm((f) => ({
          ...f,
          latitude: pos.coords.latitude.toFixed(6),
          longitude: pos.coords.longitude.toFixed(6),
        }))
        setLocating(false)
      },
      (err) => {
        setError('Não foi possível obter a localização: ' + err.message)
        setLocating(false)
      },
      { enableHighAccuracy: true, timeout: 10000 },
    )
  }

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const { error: e2 } = await supabase.from('checkpoints').insert({
      viagem_id: viagemId,
      status: form.status || null,
      observacao: form.observacao || null,
      latitude: form.latitude === '' ? null : Number(form.latitude),
      longitude: form.longitude === '' ? null : Number(form.longitude),
    })
    setSaving(false)
    if (e2) setError(e2.message)
    else onSaved()
  }

  return (
    <Modal open onClose={onClose} title="Registrar checkpoint">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Status / local</label>
          <input
            className="input"
            value={form.status}
            onChange={(e) => setForm({ ...form, status: e.target.value })}
            placeholder="Ex.: Passou pelo posto KM 120"
          />
        </div>
        <div>
          <div className="mb-1 flex items-center justify-between">
            <label className="label mb-0">Coordenadas</label>
            <button
              type="button"
              className="text-sm text-brand-600 hover:underline disabled:opacity-50"
              onClick={usarMinhaLocalizacao}
              disabled={locating}
            >
              {locating ? 'Localizando...' : '📍 Usar minha localização'}
            </button>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <input
              type="number"
              step="any"
              className="input"
              placeholder="Latitude"
              value={form.latitude}
              onChange={(e) => setForm({ ...form, latitude: e.target.value })}
            />
            <input
              type="number"
              step="any"
              className="input"
              placeholder="Longitude"
              value={form.longitude}
              onChange={(e) => setForm({ ...form, longitude: e.target.value })}
            />
          </div>
        </div>
        <div>
          <label className="label">Observação</label>
          <textarea
            className="input"
            rows={3}
            value={form.observacao}
            onChange={(e) => setForm({ ...form, observacao: e.target.value })}
          />
        </div>
        {error && (
          <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        )}
        <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}

function OcorrenciaForm({ viagemId, onClose, onSaved }) {
  const [form, setForm] = useState({ tipo: 'outro', descricao: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState(null)

  const submit = async (e) => {
    e.preventDefault()
    setSaving(true)
    setError(null)
    const { error: e2 } = await supabase.from('ocorrencias').insert({
      viagem_id: viagemId,
      tipo: form.tipo,
      descricao: form.descricao || null,
      resolvida: false,
    })
    setSaving(false)
    if (e2) setError(e2.message)
    else onSaved()
  }

  return (
    <Modal open onClose={onClose} title="Registrar ocorrência">
      <form onSubmit={submit} className="space-y-4">
        <div>
          <label className="label">Tipo</label>
          <select
            className="input"
            value={form.tipo}
            onChange={(e) => setForm({ ...form, tipo: e.target.value })}
          >
            {OCORRENCIA_TIPOS.map((t) => (
              <option key={t.value} value={t.value}>
                {t.label}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="label">Descrição</label>
          <textarea
            className="input"
            rows={3}
            value={form.descricao}
            onChange={(e) => setForm({ ...form, descricao: e.target.value })}
          />
        </div>
        {error && (
          <p className="rounded bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        )}
        <div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={saving}>
            {saving ? 'Salvando...' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
