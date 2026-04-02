import { useState, useEffect } from 'react'
import { useAuth, secureFetch, API_BASE } from '../../context/AuthContext'
import { useLang } from '../../context/LangContext'
import { ManagerLayout } from './ManagerDashboard'

const SPRING = '#6db33f'
const SPRING_DARK = '#4a7c2f'

const STATUS_COLORS = {
  processing: { bg: '#f3f4f6', text: '#6b7280', border: '#d1d5db', dot: '#9ca3af' },
  confirmed: { bg: '#dbeafe', text: '#1e40af', border: '#93c5fd', dot: '#3b82f6' },
  in_transit: { bg: '#fed7aa', text: '#b45309', border: '#fdba74', dot: '#f97316' },
  delivered: { bg: '#dcfce7', text: '#166534', border: '#86efac', dot: '#22c55e' },
  cancelled: { bg: '#fee2e2', text: '#991b1b', border: '#fecaca', dot: '#ef4444' },
}

const STATUS_OPTIONS = ['processing', 'confirmed', 'in_transit', 'delivered', 'cancelled']

function StatusBadge({ status }) {
  const c = STATUS_COLORS[status] || STATUS_COLORS.processing
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold tracking-wide"
      style={{ background: c.bg, color: c.text, border: `1px solid ${c.border}` }}
    >
      <span className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: c.dot }} />
      {status.replace('_', ' ')}
    </span>
  )
}

export default function ManagerOrders() {
  const { token } = useAuth()
  const { lang } = useLang()
  const [orders, setOrders] = useState([])
  const [selected, setSelected] = useState(null)
  const [filter, setFilter] = useState('all')
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }

  const fetchOrders = async () => {
    try {
      const res = await fetch(`${API_BASE}/orders/all`, { headers })
      const data = await res.json()
      setOrders(data.orders || [])
    } catch { /* silent */ }
  }

  useEffect(() => { fetchOrders() }, [token])

  const updateStatus = async (orderId, status) => {
    await secureFetch(`${API_BASE}/orders/${orderId}/status`, { method: 'PUT', headers, body: JSON.stringify({ status }) })
    fetchOrders()
    if (selected?._id === orderId) setSelected(prev => ({ ...prev, status }))
  }

  const deleteOrder = async (id) => {
    await secureFetch(`${API_BASE}/orders/${id}`, { method: 'DELETE', headers })
    setSelected(null)
    setDeleting(null)
    fetchOrders()
  }

  const [deleting, setDeleting] = useState(null)


  const filtered = filter === 'all' ? orders : orders.filter(o => o.status === filter)
  const formatDate = (d) => new Date(d).toLocaleDateString(lang === 'it' ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })

  return (
    <ManagerLayout title={lang === 'it' ? 'Ordini' : 'Orders'}>

      {/* Filters */}
      <div className="flex flex-wrap items-center gap-2 mb-7">
        {['all', ...STATUS_OPTIONS].map(s => {
          const active = filter === s
          const count = s !== 'all' ? orders.filter(o => o.status === s).length : orders.length
          return (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className="flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all"
              style={{
                background: active ? SPRING : '#fff',
                color: active ? 'white' : '#8a94a6',
                border: active ? `1.5px solid ${SPRING}` : '1.5px solid #ebebeb',
                boxShadow: active ? `0 2px 8px ${SPRING}30` : 'none'
              }}
            >
              {s === 'all' ? (lang === 'it' ? 'Tutti' : 'All') : s.replace('_', ' ')}
              <span className="px-1.5 py-0.5 rounded-md text-[9px] font-black"
                style={{ background: active ? 'rgba(255,255,255,0.25)' : '#f3f4f6', color: active ? 'white' : '#6b7280' }}>
                {count}
              </span>
            </button>
          )
        })}
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-2xl overflow-hidden" style={{ border: '1px solid #ebebeb' }}>
        {filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-24 text-slate-400">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: '#f5f6f4' }}>
              <span className="material-symbols-outlined text-4xl opacity-40">inbox</span>
            </div>
            <p className="font-bold text-[#1b1c1c] text-[15px] mb-1">{lang === 'it' ? 'Nessun ordine trovato' : 'No orders found'}</p>
            <p className="text-[12px]">{lang === 'it' ? 'Prova un altro filtro' : 'Try a different filter'}</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left">
              <thead>
                <tr style={{ borderBottom: '1px solid #f0f0f0' }}>
                  {['Order', lang === 'it' ? 'Cliente' : 'Customer', lang === 'it' ? 'Stato' : 'Status', lang === 'it' ? 'Totale' : 'Total', ''].map((h, i) => (
                    <th
                      key={i}
                      className={`px-6 py-4 text-[10px] font-black uppercase tracking-widest text-slate-400 bg-[#fafbf9] ${i >= 3 ? 'text-right' : ''}`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              {filtered.map((o) => {
                const isSelected = selected?._id === o._id
                const isDeleting = deleting === o._id

                return (
                  <tbody key={o._id} className="animate-in fade-in duration-500">
                    <tr
                      onClick={() => isSelected ? setSelected(null) : setSelected(o)}
                      className="cursor-pointer hover:bg-[#fafbf9] transition-colors"
                      style={{ borderBottom: '1px solid #f5f5f5', background: isSelected || isDeleting ? '#fafbf9' : '' }}
                    >
                      <td className="px-6 py-4 font-mono text-[12px] text-slate-400">
                        #{o._id.slice(-8).toUpperCase()}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex flex-col">
                          <p className="font-semibold text-[13px] text-[#1b1c1c] leading-tight">{o.user?.name || 'Guest'}</p>
                          <p className="text-[11px] text-slate-400">{o.user?.email || 'N/A'}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <StatusBadge status={o.status} />
                      </td>
                      <td className="px-6 py-4 font-bold text-[14px] text-right" style={{ color: SPRING }}>
                        €{o.total?.toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-[13px] text-slate-500 text-right">
                        <div className="flex items-center justify-end gap-3">
                          <span>{formatDate(o.createdAt)}</span>
                          <button
                            onClick={(e) => { e.stopPropagation(); setDeleting(isDeleting ? null : o._id); setSelected(null); }}
                            className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-red-50 text-red-400"
                          >
                            <span className="material-symbols-outlined text-[15px]">{isDeleting ? 'close' : 'delete'}</span>
                          </button>
                        </div>
                      </td>
                    </tr>

                    {/* INLINE ORDER DETAIL */}
                    {isSelected && (
                      <tr>
                        <td colSpan="5" className="px-8 py-8 bg-[#fafbf9] border-b border-[#f0f0f0]">
                          <div className="max-w-4xl space-y-6 animate-in slide-in-from-top-2 duration-300">
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                              {/* Status Update */}
                              <div className="p-6 rounded-2xl bg-white border border-[#ebebeb] space-y-4 shadow-sm">
                                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">Update Status</p>
                                <div className="grid grid-cols-2 gap-2">
                                  {STATUS_OPTIONS.map(s => (
                                    <button
                                      key={s}
                                      onClick={() => updateStatus(o._id, s)}
                                      className="py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider border transition-all"
                                      style={{
                                        background: o.status === s ? `${SPRING}15` : '#f8f9f7',
                                        color: o.status === s ? SPRING : '#a0a8b5',
                                        borderColor: o.status === s ? `${SPRING}40` : '#ebebeb'
                                      }}
                                    >
                                      {s.replace('_', ' ')}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* Items List */}
                              <div className="p-6 rounded-2xl bg-white border border-[#ebebeb] shadow-sm">
                                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-4">Order Items</p>
                                <div className="space-y-3">
                                  {o.items.map((item, i) => (
                                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[#fafbf9] border border-[#f0f0f0]">
                                      <div className="w-10 h-10 rounded-lg bg-white border border-[#eee] overflow-hidden flex-shrink-0">
                                        <img src={item.product?.imageUrl} className="w-full h-full object-contain p-1" alt="" />
                                      </div>
                                      <div className="flex-1 min-w-0">
                                        <p className="text-[12px] font-bold text-[#1b1c1c] truncate">{item.productName}</p>
                                        <p className="text-[10px] text-slate-400">{item.quantity} units</p>
                                      </div>
                                      <p className="text-[13px] font-bold text-[#1b1c1c]">€{(item.price * item.quantity).toFixed(2)}</p>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}

                    {/* INLINE DELETE CONFIRM */}
                    {isDeleting && (
                      <tr>
                        <td colSpan="5" className="px-6 py-6 bg-red-50/30 border-b border-[#f0f0f0]">
                          <div className="flex items-center justify-between p-5 bg-white rounded-2xl border border-red-100 shadow-sm animate-in slide-in-from-top-2 duration-300">
                            <div className="flex items-center gap-4">
                              <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                                <span className="material-symbols-outlined text-red-500 text-[20px]">shopping_cart_off</span>
                              </div>
                              <div>
                                <p className="text-[13px] font-bold text-[#1b1c1c]">{lang === 'it' ? 'Elimina Ordine?' : 'Delete Order?'}</p>
                                <p className="text-[11px] text-slate-500">{lang === 'it' ? `L'ordine #${o._id.slice(-8).toUpperCase()} verrà archiviato.` : `Order #${o._id.slice(-8).toUpperCase()} will be removed.`}</p>
                              </div>
                            </div>
                            <div className="flex gap-2">
                              <button onClick={() => setDeleting(null)} className="px-4 py-2 rounded-lg text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:bg-slate-50">
                                {lang === 'it' ? 'Annulla' : 'Cancel'}
                              </button>
                              <button onClick={() => deleteOrder(o._id)} className="px-5 py-2 rounded-lg text-[11px] font-bold uppercase tracking-wider text-white bg-red-500 hover:bg-red-600 shadow-sm">
                                {lang === 'it' ? 'Elimina' : 'Confirm'}
                              </button>
                            </div>
                          </div>
                        </td>
                      </tr>
                    )}
                  </tbody>
                )
              })}
            </table>
          </div>
        )}
      </div>
    </ManagerLayout>
  )
}