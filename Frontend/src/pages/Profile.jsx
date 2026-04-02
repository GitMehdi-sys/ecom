import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLang } from '../context/LangContext'
import { useAuth, secureFetch } from '../context/AuthContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const downloadTicket = (order, lang) => {
  const id = order._id?.slice(-8).toUpperCase()
  const date = new Date(order.createdAt).toLocaleDateString(lang === 'it' ? 'it-IT' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' })
  const rows = (order.items || []).map(i => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #f0eded;font-size:13px;color:#1b1c1c;">${i.productName || i.product?.name || '—'}</td>
      <td style="padding:10px 0;border-bottom:1px solid #f0eded;font-size:13px;text-align:center;color:#555;">${i.quantity ?? 1}</td>
      <td style="padding:10px 0;border-bottom:1px solid #f0eded;font-size:13px;text-align:right;font-weight:700;color:#4e9b1e;">€${((i.price ?? 0) * (i.quantity ?? 1)).toFixed(2)}</td>
    </tr>`).join('')
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/>
  <title>Receipt ${id}</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box;}
    body{font-family:'Segoe UI',Arial,sans-serif;background:#f8f9fb;display:flex;justify-content:center;padding:40px 20px;}
    .card{background:#fff;border-radius:16px;padding:48px;max-width:560px;width:100%;box-shadow:0 4px 32px rgba(0,0,0,0.08);}
    .logo{color:#4e9b1e;font-size:28px;font-weight:800;letter-spacing:-1px;}
    .logo span{color:#0088ff;}
    .sub{font-size:10px;text-transform:uppercase;letter-spacing:3px;color:#94a3b8;margin-top:4px;}
    .badge{display:inline-block;background:#4e9b1e;color:#fff;font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:4px 12px;border-radius:20px;margin:24px 0 8px;}
    .order-id{font-size:22px;font-weight:800;color:#1b1c1c;font-family:monospace;}
    .date{font-size:12px;color:#94a3b8;margin-top:4px;}
    hr{border:none;border-top:1px solid #f0eded;margin:24px 0;}
    table{width:100%;border-collapse:collapse;}
    th{font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:#94a3b8;padding-bottom:10px;text-align:left;}
    th:nth-child(2){text-align:center;}th:last-child{text-align:right;}
    .totals td{font-size:12px;color:#555;padding:4px 0;}
    .totals td:last-child{text-align:right;}
    .grand td{font-size:16px;font-weight:800;color:#4e9b1e;padding-top:14px;}
    .grand td:last-child{text-align:right;}
    .ship{background:#f8f9fb;border-radius:10px;padding:16px 20px;margin-top:24px;}
    .ship-label{font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:#94a3b8;margin-bottom:8px;}
    .ship-val{font-size:13px;color:#1b1c1c;font-weight:600;}
    .footer{text-align:center;font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:2px;margin-top:32px;}
    @media print{body{background:#fff;padding:0;}.card{box-shadow:none;border-radius:0;padding:32px;}}
  </style>
  </head><body><div class="card">
    <div class="logo">Demo<span>.</span></div>
    <div class="sub">Precision Engineering</div>
    <hr/>
    <div class="badge">${lang === 'it' ? 'Ricevuta Ordine' : 'Order Receipt'}</div>
    <div class="order-id">#${id}</div>
    <div class="date">${lang === 'it' ? 'Data' : 'Date'}: ${date}</div>
    <hr/>
    <table>
      <thead><tr>
        <th>${lang === 'it' ? 'Prodotto' : 'Product'}</th>
        <th>${lang === 'it' ? 'Qtà' : 'Qty'}</th>
        <th>${lang === 'it' ? 'Totale' : 'Total'}</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <hr/>
    <table class="totals">
      <tr><td>${lang === 'it' ? 'Subtotale' : 'Subtotal'}</td><td>€${(order.subtotal ?? 0).toFixed(2)}</td></tr>
      <tr><td>${lang === 'it' ? 'Spedizione' : 'Shipping'}</td><td>€${(order.shippingCost ?? 24).toFixed(2)}</td></tr>
      <tr><td>${lang === 'it' ? 'Tasse (21%)' : 'Taxes (21%)'}</td><td>€${(order.taxes ?? 0).toFixed(2)}</td></tr>
    </table>
    <table class="grand"><tr><td>${lang === 'it' ? 'Totale Pagato' : 'Total Paid'}</td><td>€${(order.total ?? 0).toFixed(2)}</td></tr></table>
    ${order.shipping ? `<div class="ship"><div class="ship-label">${lang === 'it' ? 'Indirizzo di Spedizione' : 'Shipping Address'}</div><div class="ship-val">${order.shipping.name}<br/>${order.shipping.address}, ${order.shipping.city} ${order.shipping.postalCode}</div></div>` : ''}
    <div class="footer">© ${new Date().getFullYear()} Demo Precision — ${lang === 'it' ? 'Grazie per il tuo acquisto' : 'Thank you for your purchase'}</div>
  </div></body></html>`
  const w = window.open('', '_blank', 'width=680,height=820')
  w.document.write(html)
  w.document.close()
  w.onload = () => { w.focus(); w.print() }
}

export default function Profile() {
  const { lang } = useLang()
  const { user, token, isAuthenticated, logout, updateUser } = useAuth()
  const navigate = useNavigate()
  const [editMode, setEditMode] = useState(false)
  const [saving, setSaving] = useState(false)
  const [saveSuccess, setSaveSuccess] = useState(false)
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [showCurrent, setShowCurrent] = useState(false)
  const [showNew, setShowNew] = useState(false)
  const [profileMsg, setProfileMsg] = useState('')
  const [orders, setOrders] = useState([])
  const [stats, setStats] = useState({ totalOrders: 0, totalSpent: 0 })
  const isGoogleAccount = user?.authProvider === 'google'

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return }
    setName(user?.name || '')
    setEmail(user?.email || '')
    fetch('/api/orders', { headers: { Authorization: `Bearer ${token}` } })
      .then(r => r.json())
      .then(data => {
        setOrders(data.orders || [])
        setStats({ totalOrders: data.orders?.length || 0, totalSpent: (data.orders || []).reduce((s, o) => s + o.total, 0) })
      }).catch(() => {})
  }, [isAuthenticated, user, token])

  const openEdit = () => {
    setName(user?.name || '')
    setEmail(user?.email || '')
    setCurrentPassword('')
    setNewPassword('')
    setProfileMsg('')
    setSaveSuccess(false)
    setEditMode(true)
  }

  const closeEdit = () => {
    setEditMode(false)
    setProfileMsg('')
    setSaveSuccess(false)
  }

  const handleSave = async () => {
    setProfileMsg('')
    setSaving(true)
    try {
      if (name !== user?.name || email !== user?.email) {
        const res = await secureFetch('/api/profile', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ name, email }),
        })
        const data = await res.json()
        if (!res.ok) { setProfileMsg(data.message); setSaving(false); return }
        updateUser({ name: data.user.name, email: data.user.email })
      }
      if (currentPassword && newPassword) {
        const res = await secureFetch('/api/profile/password', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ currentPassword, newPassword }),
        })
        const data = await res.json()
        if (!res.ok) { setProfileMsg(data.message); setSaving(false); return }
      }
      setSaveSuccess(true)
      setTimeout(() => { setEditMode(false); setSaveSuccess(false) }, 1200)
    } catch {
      setProfileMsg(lang === 'it' ? 'Errore di rete.' : 'Network error.')
    } finally {
      setSaving(false)
    }
  }

  const STATUS_ORDER = ['processing', 'confirmed', 'in_transit', 'delivered']

  const DeliveryTracker = ({ status }) => {
    const steps = [
      { key: 'processing', icon: 'inventory_2', en: 'Placed', it: 'Ricevuto' },
      { key: 'confirmed', icon: 'verified', en: 'Confirmed', it: 'Confermato' },
      { key: 'in_transit', icon: 'local_shipping', en: 'Transit', it: 'Transito' },
      { key: 'delivered', icon: 'where_to_vote', en: 'Delivered', it: 'Consegnato' },
    ]
    const currentIdx = STATUS_ORDER.indexOf(status || 'processing')
    const cancelled = status === 'cancelled'
    return (
      <div className="flex items-center gap-1">
        {steps.map((s, i) => {
          const done = !cancelled && i <= currentIdx
          return (
            <div key={s.key} className="flex items-center">
              <div className={`relative flex flex-col items-center gap-1 group`}>
                <div className={`w-7 h-7 rounded-full flex items-center justify-center border transition-all duration-300 ${
                  cancelled ? 'border-red-500/25 bg-red-500/10'
                  : done ? 'border-emerald-500 bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.35)]'
                  : 'border-[#4e9b1e]/12 bg-white'
                }`}>
                  <span className={`material-symbols-outlined text-[13px] ${
                    cancelled ? 'text-red-400'
                    : done ? 'text-white'
                    : 'text-slate-300'
                  }`} style={{ fontVariationSettings: done ? "'FILL' 1" : "'FILL' 0" }}>
                    {cancelled ? 'close' : s.icon}
                  </span>
                </div>
                {/* Tooltip */}
                <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-[#1b1c1c] text-white text-[9px] font-bold uppercase tracking-widest px-2 py-1 rounded-md whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10">
                  {lang === 'it' ? s.it : s.en}
                </div>
              </div>
              {i < steps.length - 1 && (
                <div className={`w-5 h-[2px] mx-0.5 transition-all duration-300 ${
                  cancelled ? 'bg-red-500/20'
                  : i < currentIdx ? 'bg-emerald-500'
                  : 'bg-[#4e9b1e]/10'
                }`} />
              )}
            </div>
          )
        })}
      </div>
    )
  }

  if (!isAuthenticated) return null

  return (
    <div className="bg-white text-[#1b1c1c] min-h-screen">
      <Navbar />
      <main className="pt-24 pb-20 max-w-[1440px] mx-auto px-6 lg:px-12">

        {/* Welcome */}
        <section className="mb-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <span className="chip chip-blue mb-4 inline-flex">{lang === 'it' ? 'Portale Utente' : 'User Portal'}</span>
            <h1 className="text-5xl font-bold leading-none tracking-tight text-[#1b1c1c] mb-2" style={{ fontFamily: 'Space Grotesk' }}>
              {lang === 'it' ? `Bentornato, ${user?.name?.split(' ')[0]}.` : `Welcome back, ${user?.name?.split(' ')[0]}.`}
            </h1>
            <p className="text-lg text-slate-500 font-light">{user?.email}</p>
          </div>
          <button onClick={() => navigate('/products')} className="btn-primary">
            <span className="material-symbols-outlined text-[16px]">add_shopping_cart</span>
            {lang === 'it' ? 'Nuovo Ordine' : 'New Order'}
          </button>
        </section>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left */}
          <div className="lg:col-span-4 space-y-6">
            <div className="glass-card rounded-2xl p-8 border border-[#4e9b1e]/10 relative overflow-hidden">
              <div className="neon-line absolute top-0 left-0 right-0" />
              <div className="absolute top-0 right-0 w-40 h-40 bg-[#67c728]/05 rounded-full -mr-20 -mt-20 pointer-events-none" />
              <div className="flex flex-col items-center text-center">
                <div className="relative mb-5">
                  {user?.avatar ? (
                    <img
                      src={user.avatar}
                      alt={user?.name || 'User avatar'}
                      className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                    />
                  ) : (
                    <div className="w-24 h-24 rounded-full precision-gradient flex items-center justify-center text-white text-3xl font-bold glow-sm" style={{ fontFamily: 'Space Grotesk' }}>
                      {user?.name?.charAt(0)}
                    </div>
                  )}
                  <div className="absolute bottom-1 right-1 bg-[#67c728] w-6 h-6 rounded-full border-2 border-white flex items-center justify-center">
                    <span className="material-symbols-outlined text-white text-[14px]">verified</span>
                  </div>
                </div>
                <h2 className="text-2xl font-bold text-[#1b1c1c] mb-1" style={{ fontFamily: 'Space Grotesk' }}>{user?.name}</h2>
                <p className="text-xs text-slate-500 mb-2 uppercase tracking-widest">{user?.email}</p>
                <span className={`chip mb-6 ${user?.role === 'manager' ? 'bg-orange-500/15 text-orange-400 border border-orange-500/25' : 'chip-blue'}`}>
                  {user?.role}
                </span>
                {isGoogleAccount && (
                  <span className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#4e9b1e]/15 bg-[#4e9b1e]/05 px-3 py-1 text-[10px] font-bold uppercase tracking-widest text-[#4e9b1e]">
                    <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
                      <path fill="#EA4335" d="M12 10.2v3.9h5.4c-.2 1.2-1.4 3.6-5.4 3.6-3.2 0-5.9-2.7-5.9-6s2.7-6 5.9-6c1.8 0 3 .8 3.7 1.4l2.5-2.4C16.6 3.1 14.5 2 12 2 6.9 2 2.8 6.1 2.8 11.2S6.9 20.4 12 20.4c6.9 0 9.1-4.8 9.1-7.3 0-.5-.1-.9-.1-1.2H12z"/>
                      <path fill="#34A853" d="M2.8 16.5l3.1-2.4c.8 2.1 2.8 3.6 6.1 3.6 3.9 0 5.2-2.4 5.4-3.6h3.5v2.3c-1.8 2.4-4.9 4-8.9 4-3.9 0-7.2-1.5-9.2-3.9z"/>
                      <path fill="#4A90E2" d="M20.9 7.6l-3.5 2.6c-.9-.9-2.2-1.6-5.4-1.6-3.4 0-5.5 1.8-6.3 4l-3.2-2.5C4.5 5.3 7.9 2 12 2c3.8 0 6.2 1.4 8.1 3.2l.8 2.4z"/>
                      <path fill="#FBBC05" d="M2.8 7.9l3.2 2.5c.7-2.1 2.8-4 6-4 2.3 0 3.8.8 4.7 1.7l3.4-2.6C18.2 3.6 15.8 2 12 2 7.9 2 4.5 4.7 2.8 7.9z"/>
                    </svg>
                    {lang === 'it' ? 'Accesso con Google' : 'Signed in with Google'}
                  </span>
                )}
                <div className="w-full space-y-3">
                  <button onClick={openEdit} className="btn-primary w-full py-3 text-[11px] font-bold uppercase tracking-widest rounded-xl flex items-center justify-center gap-2">
                    <span className="material-symbols-outlined text-[16px]">manage_accounts</span>
                    {lang === 'it' ? 'Modifica Profilo' : 'Edit Profile'}
                  </button>
                  <button onClick={() => navigate('/notifications')}
                    className="w-full py-3 text-[11px] font-bold uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 bg-[#4e9b1e]/05 border border-[#4e9b1e]/10 text-slate-600 hover:bg-[#4e9b1e]/10">
                    <span className="material-symbols-outlined text-[16px]">notifications</span>
                    {lang === 'it' ? 'Notifiche' : 'Notifications'}
                  </button>
                  <button onClick={() => { logout(); navigate('/login') }}
                    className="w-full py-3 text-[11px] font-bold uppercase tracking-widest rounded-xl transition-all flex items-center justify-center gap-2 text-red-400 border border-red-500/20 hover:bg-red-500/10">
                    <span className="material-symbols-outlined text-[16px]">logout</span>
                    {lang === 'it' ? 'Esci' : 'Sign Out'}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right */}
          <div className="lg:col-span-8 space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: 'package_2', label: lang === 'it' ? 'Ordini Totali' : 'Total Orders', value: stats.totalOrders },
                { icon: 'payments', label: lang === 'it' ? 'Speso Totale' : 'Total Spent', value: `€${stats.totalSpent.toFixed(2)}` },
                { icon: 'star', label: lang === 'it' ? 'Livello' : 'Level', value: stats.totalSpent > 10000 ? 'Enterprise' : stats.totalSpent > 1000 ? 'Pro' : 'Starter' },
              ].map((s, i) => (
                <div key={i} className="glass-card rounded-2xl border border-[#4e9b1e]/08 p-5 text-center hover:border-[#67c728]/40 hover:glow-sm transition-all cursor-default">
                  <span className="material-symbols-outlined text-[#8ad955] text-2xl mb-2 block">{s.icon}</span>
                  <p className="font-bold text-lg text-[#1b1c1c]" style={{ fontFamily: 'Space Grotesk' }}>{s.value}</p>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest mt-1">{s.label}</p>
                </div>
              ))}
            </div>

            {/* Orders */}
            <div className="glass-card rounded-2xl border border-[#4e9b1e]/08 overflow-hidden">
              <div className="px-7 py-5 flex items-center justify-between border-b border-[#4e9b1e]/08">
                <h3 className="text-xs font-bold uppercase tracking-widest text-[#8ad955]">{lang === 'it' ? 'I Tuoi Ordini' : 'Your Orders'}</h3>
              </div>
              {orders.length === 0 ? (
                <div className="text-center py-12 text-slate-400">
                  <span className="material-symbols-outlined text-4xl mb-2 block opacity-30">inbox</span>
                  <p className="text-sm mb-3">{lang === 'it' ? 'Nessun ordine ancora' : 'No orders yet'}</p>
                  <button onClick={() => navigate('/products')} className="text-[#8ad955] font-bold text-xs uppercase tracking-widest hover:underline">
                    {lang === 'it' ? 'Sfoglia Prodotti' : 'Browse Products'}
                  </button>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b border-[#4e9b1e]/08" style={{ background: 'rgba(78, 155, 30,0.02)' }}>
                        <th className="px-7 py-3 text-[10px] uppercase tracking-widest font-bold text-slate-500">Order</th>
                        <th className="px-7 py-3 text-[10px] uppercase tracking-widest font-bold text-slate-500">{lang === 'it' ? 'Consegna' : 'Delivery'}</th>
                        <th className="px-7 py-3 text-[10px] uppercase tracking-widest font-bold text-slate-500">{lang === 'it' ? 'Articoli' : 'Items'}</th>
                        <th className="px-7 py-3 text-[10px] uppercase tracking-widest font-bold text-slate-500 text-right">{lang === 'it' ? 'Totale' : 'Total'}</th>
                        <th className="px-7 py-3 text-[10px] uppercase tracking-widest font-bold text-slate-500"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#4e9b1e]/05">
                      {orders.map(order => (
                        <tr key={order._id} className="hover:bg-[#4e9b1e]/02 transition-colors">
                          <td className="px-7 py-5 font-mono font-bold text-sm text-slate-600">#{order._id.slice(-8).toUpperCase()}</td>
                          <td className="px-7 py-5">
                            <DeliveryTracker status={order.status} />
                          </td>
                          <td className="px-7 py-5 text-sm text-slate-500">{order.items?.length} item(s)</td>
                          <td className="px-7 py-5 text-right font-mono font-bold text-sm text-[#8ad955]">€{order.total?.toFixed(2)}</td>
                          <td className="px-4 py-5">
                            <button onClick={() => downloadTicket(order, lang)}
                              title={lang === 'it' ? 'Scarica Ricevuta' : 'Download Receipt'}
                              className="flex items-center gap-1.5 px-3 py-2 rounded-lg text-[10px] font-bold uppercase tracking-widest text-[#8ad955] border border-[#4e9b1e]/12 hover:bg-[#4e9b1e]/06 transition-all active:scale-95 whitespace-nowrap">
                              <span className="material-symbols-outlined text-[15px]">download</span>
                              {lang === 'it' ? 'Ricevuta' : 'Receipt'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
      <Footer />

      {/* ── Edit Profile Modal ── */}
      {editMode && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(10,15,30,0.55)', backdropFilter: 'blur(6px)' }}
          onClick={e => { if (e.target === e.currentTarget) closeEdit() }}>
          <div className="glass-card w-full max-w-md rounded-2xl border border-[#4e9b1e]/15 overflow-hidden shadow-2xl"
            style={{ boxShadow: '0 24px 80px rgba(78, 155, 30,0.18)' }}>

            {/* Header */}
            <div className="relative px-8 pt-8 pb-6 border-b border-[#4e9b1e]/08" style={{ background: 'linear-gradient(135deg,rgba(78, 155, 30,0.06),rgba(103, 199, 40,0.03))' }}>
              <div className="neon-line absolute top-0 left-0 right-0" />
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl precision-gradient flex items-center justify-center glow-sm">
                    <span className="material-symbols-outlined text-white text-[20px]">manage_accounts</span>
                  </div>
                  <div>
                    <h2 className="text-base font-bold text-[#1b1c1c]" style={{ fontFamily: 'Space Grotesk' }}>
                      {lang === 'it' ? 'Modifica Profilo' : 'Edit Profile'}
                    </h2>
                    <p className="text-[10px] text-slate-400 uppercase tracking-widest">{lang === 'it' ? 'Aggiorna le tue informazioni' : 'Update your account details'}</p>
                  </div>
                </div>
                <button onClick={closeEdit} className="w-8 h-8 rounded-lg flex items-center justify-center text-slate-400 hover:text-[#1b1c1c] hover:bg-[#4e9b1e]/08 transition-all">
                  <span className="material-symbols-outlined text-[18px]">close</span>
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="px-8 py-6 space-y-5">

              {/* Account Info section */}
              <div>
                <p className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400 mb-3">
                  {lang === 'it' ? 'Informazioni Account' : 'Account Information'}
                </p>
                <div className="space-y-3">
                  {/* Name */}
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[16px] text-slate-400">person</span>
                    <input
                      value={name}
                      onChange={e => setName(e.target.value)}
                      placeholder={lang === 'it' ? 'Nome completo' : 'Full name'}
                      className="w-full pl-9 pr-4 py-3 rounded-xl text-sm font-medium text-[#1b1c1c] bg-[#4e9b1e]/04 border border-[#4e9b1e]/10 focus:border-[#8ad955] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8ad955]/15 transition-all placeholder:text-slate-400"
                    />
                  </div>
                  {/* Email */}
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[16px] text-slate-400">mail</span>
                    <input
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      type="email"
                      placeholder={lang === 'it' ? 'Indirizzo email' : 'Email address'}
                      className="w-full pl-9 pr-4 py-3 rounded-xl text-sm font-medium text-[#1b1c1c] bg-[#4e9b1e]/04 border border-[#4e9b1e]/10 focus:border-[#8ad955] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8ad955]/15 transition-all placeholder:text-slate-400"
                    />
                  </div>
                </div>
              </div>

              {/* Divider */}
              <div className="flex items-center gap-3">
                <div className="flex-1 h-px bg-[#4e9b1e]/08" />
                <span className="text-[9px] font-bold uppercase tracking-[0.18em] text-slate-400">{lang === 'it' ? 'Cambia Password' : 'Change Password'}</span>
                <div className="flex-1 h-px bg-[#4e9b1e]/08" />
              </div>

              {!isGoogleAccount ? (
                <div className="space-y-3">
                  <p className="text-[10px] text-slate-400">
                    {lang === 'it' ? 'Lascia vuoto per non modificare la password.' : 'Leave blank to keep your current password.'}
                  </p>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[16px] text-slate-400">lock</span>
                    <input
                      value={currentPassword}
                      onChange={e => setCurrentPassword(e.target.value)}
                      type={showCurrent ? 'text' : 'password'}
                      placeholder={lang === 'it' ? 'Password attuale' : 'Current password'}
                      className="w-full pl-9 pr-10 py-3 rounded-xl text-sm font-medium text-[#1b1c1c] bg-[#4e9b1e]/04 border border-[#4e9b1e]/10 focus:border-[#8ad955] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8ad955]/15 transition-all placeholder:text-slate-400"
                    />
                    <button type="button" onClick={() => setShowCurrent(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                      <span className="material-symbols-outlined text-[16px]">{showCurrent ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 material-symbols-outlined text-[16px] text-slate-400">lock_open</span>
                    <input
                      value={newPassword}
                      onChange={e => setNewPassword(e.target.value)}
                      type={showNew ? 'text' : 'password'}
                      placeholder={lang === 'it' ? 'Nuova password (min. 8 caratteri)' : 'New password (min. 8 chars)'}
                      className="w-full pl-9 pr-10 py-3 rounded-xl text-sm font-medium text-[#1b1c1c] bg-[#4e9b1e]/04 border border-[#4e9b1e]/10 focus:border-[#8ad955] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#8ad955]/15 transition-all placeholder:text-slate-400"
                    />
                    <button type="button" onClick={() => setShowNew(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 transition-colors">
                      <span className="material-symbols-outlined text-[16px]">{showNew ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-[#4e9b1e]/10 bg-[#4e9b1e]/04 px-4 py-3 text-sm text-slate-500">
                  {lang === 'it'
                    ? 'Questo account usa Google Sign-In. La password viene gestita dal tuo account Google.'
                    : 'This account uses Google Sign-In. Your password is managed by your Google account.'}
                </div>
              )}

              {/* Error */}
              {profileMsg && (
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
                  <span className="material-symbols-outlined text-red-400 text-[16px]">error</span>
                  <p className="text-xs text-red-400 font-medium">{profileMsg}</p>
                </div>
              )}

              {/* Success */}
              {saveSuccess && (
                <div className="flex items-center gap-2 px-4 py-3 rounded-xl" style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)' }}>
                  <span className="material-symbols-outlined text-emerald-400 text-[16px]">check_circle</span>
                  <p className="text-xs text-emerald-400 font-medium">{lang === 'it' ? 'Profilo aggiornato!' : 'Profile updated successfully!'}</p>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="px-8 pb-8 flex gap-3">
              <button onClick={closeEdit}
                className="flex-1 py-3 text-[11px] font-bold uppercase tracking-widest rounded-xl border border-[#4e9b1e]/12 text-slate-500 hover:bg-[#4e9b1e]/05 transition-all">
                {lang === 'it' ? 'Annulla' : 'Cancel'}
              </button>
              <button onClick={handleSave} disabled={saving || saveSuccess}
                className="flex-1 py-3 text-[11px] font-bold uppercase tracking-widest rounded-xl flex items-center justify-center gap-2 btn-primary disabled:opacity-60 disabled:cursor-not-allowed transition-all">
                {saving ? (
                  <><span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />{lang === 'it' ? 'Salvataggio...' : 'Saving...'}</>
                ) : saveSuccess ? (
                  <><span className="material-symbols-outlined text-[16px]">check</span>{lang === 'it' ? 'Salvato!' : 'Saved!'}</>
                ) : (
                  <><span className="material-symbols-outlined text-[16px]">save</span>{lang === 'it' ? 'Salva Modifiche' : 'Save Changes'}</>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
