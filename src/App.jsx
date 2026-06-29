import { Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import Layout from './components/Layout'
import Login from './pages/Login'
import Dashboard from './pages/Dashboard'
import Fazendas from './pages/Fazendas'
import MapaFazendas from './pages/MapaFazendas'
import Destinos from './pages/Destinos'
import Caminhoes from './pages/Caminhoes'
import Motoristas from './pages/Motoristas'
import Tecnicos from './pages/Tecnicos'
import Rotas from './pages/Rotas'
import Viagens from './pages/Viagens'
import ViagemDetalhe from './pages/ViagemDetalhe'

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />

      <Route
        element={
          <ProtectedRoute>
            <Layout />
          </ProtectedRoute>
        }
      >
        <Route path="/" element={<Dashboard />} />
        <Route path="/fazendas" element={<Fazendas />} />
        <Route path="/mapa" element={<MapaFazendas />} />
        <Route path="/destinos" element={<Destinos />} />
        <Route path="/caminhoes" element={<Caminhoes />} />
        <Route path="/motoristas" element={<Motoristas />} />
        <Route path="/tecnicos" element={<Tecnicos />} />
        <Route path="/rotas" element={<Rotas />} />
        <Route path="/viagens" element={<Viagens />} />
        <Route path="/viagens/:id" element={<ViagemDetalhe />} />
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}
