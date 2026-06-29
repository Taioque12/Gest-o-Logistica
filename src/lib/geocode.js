// Geocodificação via Nominatim (OpenStreetMap) — grátis, sem API key.
// Política de uso: máx. ~1 requisição/segundo. Use geocodeMany para lotes.

const NOMINATIM_URL = 'https://nominatim.openstreetmap.org/search'
const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/**
 * Faz uma busca única no Nominatim.
 * @returns {Promise<{latitude:number, longitude:number, display_name:string}|null>}
 */
export async function geocode(query) {
  if (!query || !query.trim()) return null

  const params = new URLSearchParams({
    q: query,
    format: 'json',
    limit: '1',
    countrycodes: 'br',
    addressdetails: '0',
  })

  const res = await fetch(`${NOMINATIM_URL}?${params}`, {
    headers: { Accept: 'application/json' },
  })
  if (!res.ok) throw new Error(`Geocodificação falhou (HTTP ${res.status})`)

  const data = await res.json()
  if (!Array.isArray(data) || data.length === 0) return null

  const hit = data[0]
  return {
    latitude: Number(hit.lat),
    longitude: Number(hit.lon),
    display_name: hit.display_name,
  }
}

/**
 * Monta candidatos de busca, do mais específico ao mais genérico.
 * O nome da fazenda é omitido (propriedade privada não indexada no OSM);
 * usamos endereço e, como fallback, o centro da cidade/UF.
 */
export function buildQueries({ endereco, cidade, estado }) {
  const queries = []
  if (endereco) {
    queries.push({
      nivel: 'endereco',
      q: [endereco, cidade, estado, 'Brasil'].filter(Boolean).join(', '),
    })
  }
  if (cidade || estado) {
    queries.push({
      nivel: 'cidade',
      q: [cidade, estado, 'Brasil'].filter(Boolean).join(', '),
    })
  }
  return queries
}

/**
 * Geocodifica um registro tentando cada candidato até obter resultado.
 * Respeita ~1 req/s entre tentativas.
 * @returns {Promise<{latitude,longitude,display_name,nivel:'endereco'|'cidade'}|null>}
 */
export async function geocodeRecord(record) {
  const queries = buildQueries(record)
  for (let i = 0; i < queries.length; i++) {
    if (i > 0) await sleep(1100)
    const hit = await geocode(queries[i].q)
    if (hit) return { ...hit, nivel: queries[i].nivel }
  }
  return null
}

/**
 * Geocodifica vários registros em lote, respeitando o limite do Nominatim.
 * @param {Array} items
 * @param {(item, coords|null)=>Promise|void} onResult  chamado a cada item
 */
export async function geocodeMany(items, onResult) {
  for (let i = 0; i < items.length; i++) {
    let coords = null
    try {
      coords = await geocodeRecord(items[i])
    } catch {
      coords = null
    }
    await onResult(items[i], coords)
    if (i < items.length - 1) await sleep(1100)
  }
}
