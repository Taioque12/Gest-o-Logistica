import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import PageHeader from '../components/PageHeader'
import MapView from '../components/MapView'
import { geocodeRecord, geocodeMany } from '../lib/geocode'

function temCoord(f) {
  return f.latitude != null && f.longitude != null
}

export default function MapaFazendas() {
  const [fazendas, setFazendas] = useState([])
  const [loading, setLoading] = useState(true)
  const [geoStatus, setGeoStatus] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    const { data } = await supabase
      .from('fazendas')
      .select('*')
      .eq('ativo', true)
      .order('nome')
    setFazendas(data ?? [])
    setLoading(false)
  }, [])

  useEffect(() => {
    load()
  }, [load])

  const comCoord = fazendas.filter(temCoord)
  const semCoord = fazendas.filter((f) => !temCoord(f))

  const markers = comCoord.map((f) => ({
    id: f.id,
    lat: Number(f.latitude),
    lng: Number(f.longitude),
    popup: (
      <div className="space-y-1 text-sm">
        <strong className="block text-gray-900">{f.nome}</strong>
        {(f.cidade || f.estado) && (
          <span className="block text-gray-600">
            {[f.cidade, f.estado].filter(Boolean).join(' / ')}
          </span>
        )}
        {f.responsavel_nome && (
          <span className="block text-gray-600">👤 {f.responsavel_nome}</span>
        )}
        {f.responsavel_telefone && (
          <span className="block text-gray-600">📞 {f.responsavel_telefone}</span>
        )}
        <a
          className="mt-1 inline-block text-brand-600 hover:underline"
          href={`https://www.google.com/maps?q=${f.latitude},${f.longitude}`}
          target="_blank"
          rel="noreferrer"
        >
          Abrir no Google Maps ↗
        </a>
      </div>
    ),
  }))

  // Geocodifica uma única fazenda.
  const geocodeUma = async (f) => {
    setGeoStatus(`Buscando coordenadas de "${f.nome}"...`)
    try {
      const coords = await geocodeRecord(f)
      if (!coords) {
        setGeoStatus(`Não encontrei coordenadas para "${f.nome}".`)
        return
      }
      await supabase
        .from('fazendas')
        .update({ latitude: coords.latitude, longitude: coords.longitude })
        .eq('id', f.id)
      setGeoStatus(
        `"${f.nome}" localizada${coords.nivel === 'cidade' ? ' (nível cidade)' : ''}.`,
      )
      await load()
    } catch (e) {
      setGeoStatus(`Erro ao geocodificar "${f.nome}": ${e.message}`)
    }
  }

  // Geocodifica todas as fazendas sem coordenada (respeitando 1 req/s).
  const geocodeTodas = async () => {
    let ok = 0
    let falhou = 0
    await geocodeMany(semCoord, async (f, coords) => {
      if (coords) {
        await supabase
          .from('fazendas')
          .update({ latitude: coords.latitude, longitude: coords.longitude })
          .eq('id', f.id)
        ok++
      } else {
        falhou++
      }
      setGeoStatus(
        `Geocodificando... ${ok + falhou}/${semCoord.length} (${ok} ok, ${falhou} sem resultado)`,
      )
    })
    setGeoStatus(`Concluído: ${ok} localizadas, ${falhou} sem resultado.`)
    await load()
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Mapa de Fazendas"
        subtitle="Localização das fazendas de origem das cargas"
      />

      {loading ? (
        <p className="text-gray-400">Carregando...</p>
      ) : (
        <>
          <div className="card p-3">
            {comCoord.length === 0 ? (
              <p className="px-2 py-10 text-center text-sm text-gray-400">
                Nenhuma fazenda com coordenadas ainda. Use o botão abaixo para
                buscar automaticamente.
              </p>
            ) : (
              <MapView markers={markers} height={520} />
            )}
          </div>

          <section className="card">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-200 px-5 py-3">
              <div>
                <h2 className="font-semibold text-gray-900">
                  Fazendas sem coordenada ({semCoord.length})
                </h2>
                {geoStatus && (
                  <p className="mt-0.5 text-sm text-gray-500">{geoStatus}</p>
                )}
              </div>
              {semCoord.length > 0 && (
                <button className="btn-primary" onClick={geocodeTodas}>
                  📍 Geocodificar todas
                </button>
              )}
            </div>

            <div className="divide-y divide-gray-100">
              {semCoord.length === 0 ? (
                <p className="px-5 py-6 text-center text-sm text-gray-400">
                  Todas as fazendas ativas já têm coordenadas. 🎉
                </p>
              ) : (
                semCoord.map((f) => (
                  <div
                    key={f.id}
                    className="flex items-center justify-between px-5 py-3 text-sm"
                  >
                    <div>
                      <span className="font-medium text-gray-800">{f.nome}</span>
                      {(f.cidade || f.estado) && (
                        <span className="ml-2 text-gray-500">
                          {[f.cidade, f.estado].filter(Boolean).join(' / ')}
                        </span>
                      )}
                    </div>
                    <button
                      className="text-brand-600 hover:underline"
                      onClick={() => geocodeUma(f)}
                    >
                      Geocodificar
                    </button>
                  </div>
                ))
              )}
            </div>
          </section>
        </>
      )}
    </div>
  )
}
