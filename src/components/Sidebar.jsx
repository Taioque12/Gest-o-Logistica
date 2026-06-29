import { NavLink } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const NAV = [
  { to: '/', label: 'Dashboard', icon: '📊', end: true },
  { to: '/fazendas', label: 'Fazendas', icon: '🌾' },
  { to: '/mapa', label: 'Mapa', icon: '📍' },
  { to: '/destinos', label: 'Destinos', icon: '🏭' },
  { to: '/caminhoes', label: 'Caminhões', icon: '🚛' },
  { to: '/motoristas', label: 'Motoristas', icon: '🧑‍✈️' },
  { to: '/tecnicos', label: 'Técnicos', icon: '🧰' },
  { to: '/rotas', label: 'Rotas', icon: '🗺️' },
  { to: '/viagens', label: 'Viagens', icon: '📦' },
]

export default function Sidebar({ open, onClose }) {
  const { user, signOut } = useAuth()

  return (
    <>
      {/* Overlay no mobile */}
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/40 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col bg-brand-700 text-white transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center gap-2 px-5 py-4 text-lg font-bold">
          <span>🌲</span>
          <span>Logística Madeira</span>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-2">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              onClick={onClose}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-md px-3 py-2 text-sm font-medium transition ${
                  isActive
                    ? 'bg-brand-500 text-white'
                    : 'text-brand-100 hover:bg-brand-600'
                }`
              }
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-brand-600 px-4 py-3 text-sm">
          <p className="truncate text-brand-100" title={user?.email}>
            {user?.email}
          </p>
          <button
            onClick={signOut}
            className="mt-2 w-full rounded-md bg-brand-600 px-3 py-2 text-left font-medium hover:bg-brand-500"
          >
            Sair
          </button>
        </div>
      </aside>
    </>
  )
}
