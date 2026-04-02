import { useState, useEffect } from 'react'
import { useNavigate, Link, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { useLang } from '../../context/LangContext'
import { useNotifications } from '../../context/NotificationContext'

const SPRING = '#6db33f'
const SPRING_DARK = '#4a7c2f'
const SPRING_LIGHT = '#8bc34a'

// ─── Reusable Confirm Modal ────────────────────────────
export function ConfirmModal({ open, title, message, confirmLabel, onConfirm, onCancel, danger = true }) {
  const { lang } = useLang()
  if (!open) return null
  return (
    <div
      className="fixed inset-0 z-[200] flex items-center justify-center p-4"
      style={{ background: 'rgba(0,10,30,0.6)', backdropFilter: 'blur(8px)' }}
      onClick={onCancel}
    >
      <div
        className="bg-white rounded-2xl w-full max-w-sm shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="h-1 w-full" style={{ background: danger ? '#ef4444' : SPRING }} />
        <div className="p-8">
          <div className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
            style={{ background: danger ? 'rgba(239,68,68,0.08)' : `${SPRING}15` }}>
            <span className="material-symbols-outlined text-[22px]" style={{ color: danger ? '#ef4444' : SPRING }}>
              {danger ? 'delete_forever' : 'check_circle'}
            </span>
          </div>
          <h3 className="text-[17px] font-bold text-[#1b1c1c] mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>{title}</h3>
          <p className="text-sm text-slate-500 leading-relaxed mb-7">{message}</p>
          <div className="flex gap-3">
            <button
              onClick={onCancel}
              className="flex-1 py-3 rounded-xl text-[11px] font-bold uppercase tracking-widest border border-[#e5e7eb] text-slate-500 hover:bg-slate-50 transition-all"
            >
              {lang === 'it' ? 'Annulla' : 'Cancel'}
            </button>
            <button
              onClick={onConfirm}
              className="flex-1 py-3 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all text-white"
              style={{ background: danger ? '#ef4444' : SPRING }}
            >
              {confirmLabel || (lang === 'it' ? 'Conferma' : 'Confirm')}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

// ─── Section Header ─────────────────────────────────────
export function SectionHeader({ label, children }) {
  return (
    <div className="flex items-center justify-between mb-7">
      <div>
        <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-1" style={{ color: SPRING }}>
          {label}
        </p>
      </div>
      {children}
    </div>
  )
}

// ─── Manager Layout ────────────────────────────────────
export function ManagerLayout({ children, title }) {
  const { user, logout } = useAuth()
  const { lang, setLang } = useLang()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()
  const location = useLocation()

  const links = [
    { path: '/manager', icon: 'dashboard', label: lang === 'it' ? 'Dashboard' : 'Dashboard' },
    { path: '/manager/products', icon: 'inventory_2', label: lang === 'it' ? 'Prodotti' : 'Products' },
    { path: '/manager/categories', icon: 'category', label: lang === 'it' ? 'Categorie' : 'Categories' },
    { path: '/manager/orders', icon: 'receipt_long', label: lang === 'it' ? 'Ordini' : 'Orders' },
    { path: '/manager/users', icon: 'group', label: lang === 'it' ? 'Utenti' : 'Users' },
  ]

  return (
    <div className="min-h-screen flex text-[#1b1c1c]" style={{ background: '#f5f6f4' }}>
      {/* Sidebar */}
      <aside className="hidden lg:flex w-[240px] flex-col fixed h-full z-40" style={{ background: '#ffffff', borderRight: '1px solid #ebebeb' }}>

        {/* Logo */}
        <div className="px-7 py-8">
          <h1 className="text-xl font-bold tracking-tight text-[#1b1c1c]" style={{ fontFamily: 'Poppins, sans-serif' }}>
            Demo<span style={{ color: SPRING }}>.</span>
          </h1>
          <div className="flex items-center gap-1.5 mt-1">
            <div className="w-1.5 h-1.5 rounded-full" style={{ background: SPRING }} />
            <p className="text-[9px] font-black uppercase tracking-[0.25em] text-slate-400">Manager Panel</p>
          </div>
        </div>

        {/* Nav */}
        <nav className="flex-1 px-3 space-y-0.5 overflow-y-auto">
          {links.map(l => {
            const active = location.pathname === l.path
            return (
              <Link
                key={l.path}
                to={l.path}
                className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-[13px] font-medium transition-all group"
                style={{
                  background: active ? `${SPRING}12` : 'transparent',
                  color: active ? SPRING_DARK : '#8a94a6',
                  fontWeight: active ? '600' : '500',
                }}
              >
                <div className="w-7 h-7 rounded-lg flex items-center justify-center transition-all flex-shrink-0"
                  style={{ background: active ? `${SPRING}20` : 'transparent' }}>
                  <span className="material-symbols-outlined text-[17px]" aria-hidden="true"
                    style={{ fontVariationSettings: active ? "'FILL' 1" : "'FILL' 0" }}>
                    {l.icon}
                  </span>
                </div>
                {l.label}
                {active && <div className="ml-auto w-1 h-4 rounded-full" style={{ background: SPRING }} />}
              </Link>
            )
          })}
        </nav>

        {/* Bottom */}
        <div className="p-4 border-t border-[#ebebeb]">
          {/* User card */}
          <div className="flex items-center gap-3 p-3 rounded-xl mb-3" style={{ background: '#f8f9f7' }}>
            <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs text-white flex-shrink-0"
              style={{ background: `linear-gradient(135deg, ${SPRING}, ${SPRING_DARK})` }}>
              {user?.name?.charAt(0) || 'M'}
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-[13px] text-[#1b1c1c] truncate leading-tight">{user?.name || 'Manager'}</p>
              <p className="text-[10px] text-slate-400 truncate">{user?.email}</p>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex gap-1.5 mb-3">
            <Link
              to="/notifications"
              aria-label="Notifications"
              className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all relative"
              style={{ background: `${SPRING}10`, color: SPRING }}
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">notifications</span>
              {unreadCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 text-white text-[9px] rounded-full flex items-center justify-center font-bold" style={{ background: '#ef4444' }}>
                  {unreadCount}
                </span>
              )}
            </Link>
            <Link
              to="/"
              aria-label="Go to store"
              className="flex-1 flex items-center justify-center gap-1 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all"
              style={{ background: `${SPRING}10`, color: SPRING }}
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">storefront</span>
            </Link>
            <button
              onClick={() => { logout(); navigate('/login') }}
              aria-label="Logout"
              className="flex-1 flex items-center justify-center py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all"
              style={{ background: 'rgba(239,68,68,0.08)', color: '#ef4444' }}
            >
              <span className="material-symbols-outlined text-[15px]" aria-hidden="true">logout</span>
            </button>
          </div>

          {/* Language Toggle */}
          <div className="flex p-0.5 rounded-lg" style={{ background: '#f0f0f0' }}>
            {['it', 'en'].map(l => (
              <button
                key={l}
                onClick={() => setLang(l)}
                className="flex-1 py-1.5 rounded-md text-[10px] font-black uppercase tracking-widest transition-all"
                style={{
                  background: lang === l ? '#fff' : 'transparent',
                  color: lang === l ? SPRING_DARK : '#a0a8b5',
                  boxShadow: lang === l ? '0 1px 4px rgba(0,0,0,0.08)' : 'none'
                }}
              >
                {l}
              </button>
            ))}
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="lg:ml-[240px] flex-1 min-h-screen">
        {/* Top bar */}
        <div className="sticky top-0 z-30 px-8 py-5 flex items-center border-b border-[#ebebeb]" style={{ background: '#fff' }}>
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] mb-0.5" style={{ color: SPRING }}>
              {lang === 'it' ? 'Pannello Manager' : 'Manager Panel'}
            </p>
            <h1 className="text-xl font-bold tracking-tight text-[#1b1c1c]" style={{ fontFamily: 'Poppins, sans-serif' }}>{title}</h1>
          </div>
        </div>

        <div className="p-8">
          {children}
        </div>
      </main>
    </div>
  )
}

// ─── Manager Dashboard ─────────────────────────────────
export default function ManagerDashboard() {
  const { token } = useAuth()
  const { lang } = useLang()
  const [stats, setStats] = useState({ products: 0, orders: 0, users: 0, revenue: 0 })
  const [error, setError] = useState('')

  useEffect(() => {
    const headers = { Authorization: `Bearer ${token}` }
    Promise.all([
      fetch('/api/products', { headers }).then(r => r.json()),
      fetch('/api/orders/all', { headers }).then(r => r.json()),
      fetch('/api/users', { headers }).then(r => r.json()),
    ]).then(([prods, orders, users]) => {
      setStats({
        products: prods.products?.length || 0,
        orders: orders.orders?.length || 0,
        users: users.users?.length || 0,
        revenue: orders.orders?.reduce((s, o) => s + o.total, 0) || 0,
      })
    }).catch(() => setError(lang === 'it' ? 'Errore nel caricamento dei dati.' : 'Failed to load dashboard data.'))
  }, [token, lang])

  const cards = [
    { icon: 'inventory_2', label: lang === 'it' ? 'Prodotti' : 'Products', value: stats.products, color: SPRING, bg: `${SPRING}12` },
    { icon: 'receipt_long', label: lang === 'it' ? 'Ordini' : 'Orders', value: stats.orders, color: '#3b82f6', bg: '#3b82f615' },
    { icon: 'group', label: lang === 'it' ? 'Utenti' : 'Users', value: stats.users, color: '#8b5cf6', bg: '#8b5cf615' },
    { icon: 'trending_up', label: lang === 'it' ? 'Ricavi' : 'Revenue', value: `€${stats.revenue.toFixed(2)}`, color: '#10b981', bg: '#10b98115' },
  ]

  return (
    <ManagerLayout title={lang === 'it' ? 'Dashboard' : 'Dashboard'}>
      {error && (
        <div className="mb-6 p-4 rounded-xl text-red-600 text-sm flex items-center gap-2" style={{ background: 'rgba(239,68,68,0.06)', border: '1px solid rgba(239,68,68,0.15)' }}>
          <span className="material-symbols-outlined text-[18px]" aria-hidden="true">error</span>
          {error}
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {cards.map((c, i) => (
          <div
            key={i}
            className="rounded-2xl p-6 bg-white transition-all"
            style={{ border: '1px solid #ebebeb', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' }}
          >
            <div className="flex items-start justify-between mb-5">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: c.bg }}>
                <span className="material-symbols-outlined text-[20px]" style={{ color: c.color, fontVariationSettings: "'FILL' 1" }} aria-hidden="true">{c.icon}</span>
              </div>
              <div className="w-6 h-6 rounded-full flex items-center justify-center" style={{ background: '#f5f6f4' }}>
                <span className="material-symbols-outlined text-[13px] text-slate-400">arrow_outward</span>
              </div>
            </div>
            <p className="text-2xl font-bold text-[#1b1c1c] mb-1" style={{ fontFamily: 'Poppins, sans-serif' }}>{c.value}</p>
            <p className="text-[11px] text-slate-400 font-semibold uppercase tracking-wider">{c.label}</p>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {[
          {
            path: '/manager/orders',
            title: lang === 'it' ? 'Ordini Recenti' : 'Recent Orders',
            desc: lang === 'it' ? 'Gestisci e aggiorna gli stati degli ordini' : 'Manage and update order statuses',
            icon: 'receipt_long',
            color: '#3b82f6',
            bg: '#3b82f610'
          },
          {
            path: '/manager/products',
            title: lang === 'it' ? 'Gestisci Prodotti' : 'Manage Products',
            desc: lang === 'it' ? 'Aggiungi, modifica o elimina prodotti' : 'Add, edit, or delete products',
            icon: 'inventory_2',
            color: SPRING,
            bg: `${SPRING}10`
          },
        ].map((card, i) => (
          <Link
            key={i}
            to={card.path}
            className="group flex items-center gap-5 rounded-2xl p-6 bg-white transition-all hover:shadow-md"
            style={{ border: '1px solid #ebebeb' }}
          >
            <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 transition-transform group-hover:scale-105"
              style={{ background: card.bg }}>
              <span className="material-symbols-outlined text-[22px]" style={{ color: card.color, fontVariationSettings: "'FILL' 1" }}>{card.icon}</span>
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-bold text-[13px] text-[#1b1c1c] mb-0.5">{card.title}</p>
              <p className="text-[12px] text-slate-400">{card.desc}</p>
            </div>
            <span className="material-symbols-outlined text-slate-300 group-hover:text-slate-400 transition-all group-hover:translate-x-1">arrow_forward</span>
          </Link>
        ))}
      </div>
    </ManagerLayout>
  )
}