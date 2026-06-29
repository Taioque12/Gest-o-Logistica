import { useEffect } from 'react'
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  useMap,
} from 'react-leaflet'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

// Corrige os ícones padrão do Leaflet quebrados em bundlers (Vite).
import markerIcon from 'leaflet/dist/images/marker-icon.png'
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png'
import markerShadow from 'leaflet/dist/images/marker-shadow.png'

L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
})

const BRASIL_CENTER = [-15.78, -47.92]

// Ajusta o zoom/posição para enquadrar todos os marcadores.
function FitBounds({ points }) {
  const map = useMap()
  useEffect(() => {
    if (!points.length) return
    if (points.length === 1) {
      map.setView(points[0], 12)
    } else {
      map.fitBounds(points, { padding: [40, 40] })
    }
  }, [map, points])
  return null
}

/**
 * Mapa reutilizável.
 * @param {Array} markers  [{ id, lat, lng, popup }]  popup = JSX opcional
 * @param {Array} line     [[lat,lng], ...] traçado opcional (ex.: origem→destino)
 * @param {number} height  altura em px (default 480)
 */
export default function MapView({ markers = [], line = null, height = 480 }) {
  const points = [...markers.map((m) => [m.lat, m.lng]), ...(line ?? [])]

  return (
    <MapContainer
      center={BRASIL_CENTER}
      zoom={4}
      scrollWheelZoom
      style={{ height, width: '100%', borderRadius: '0.5rem' }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      {line && line.length >= 2 && (
        <Polyline positions={line} pathOptions={{ color: '#15803d', weight: 3 }} />
      )}
      {markers.map((m) => (
        <Marker key={m.id} position={[m.lat, m.lng]}>
          {m.popup && <Popup>{m.popup}</Popup>}
        </Marker>
      ))}
      <FitBounds points={points} />
    </MapContainer>
  )
}
