import { useState, useEffect } from 'react'
import { useAuth, secureFetch, API_BASE } from '../../context/AuthContext'
import { useLang } from '../../context/LangContext'
import { ManagerLayout } from './ManagerDashboard'

const SPRING = '#6db33f'
const SPRING_DARK = '#4a7c2f'

function RoleBadge({ role }) {
  const isManager = role === 'manager'
  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide text-white"
      style={{ background: isManager ? '#f59e0b' : SPRING }}
    >
      <span className="material-symbols-outlined text-[11px]" style={{ fontVariationSettings: "'FILL' 1" }}>
        {isManager ? 'manage_accounts' : 'person'}
      </span>
      {role}
    </span>
  )
}

function Avatar({ name, size = 'md' }) {
  const sizes = { sm: 'w-8 h-8 text-[11px]', md: 'w-10 h-10 text-sm' }
  return (
    <div
      className={`${sizes[size]} rounded-full flex items-center justify-center text-white font-bold flex-shrink-0`}
      style={{ background: `linear-gradient(135deg, ${SPRING}, ${SPRING_DARK})` }}
    >
      {name?.charAt(0) || '?'}
    </div>
  )
}

export default function ManagerUsers() {
  const { token, user: currentUser } = useAuth()
  const { lang } = useLang()
  const [users, setUsers] = useState([])
  const [selected, setSelected] = useState(null)
  const [orders, setOrders] = useState([])
  
  // Custom Email State
  const [emailSubject, setEmailSubject] = useState('')
  const [emailMessage, setEmailMessage] = useState('')
  const [emailing, setEmailing] = useState(false)
  const [emailStatus, setEmailStatus] = useState('')
  const [emailTemplates, setEmailTemplates] = useState(() => {
    try { return JSON.parse(localStorage.getItem('manager_custom_email_templates')) || [] } 
    catch { return [] }
  })

  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }

  const fetchUsers = async () => {
    try {
      const res = await fetch(`${API_BASE}/users`, { headers })
      const data = await res.json()
      setUsers(data.users || [])
    } catch { /* silent */ }
  }

  useEffect(() => { fetchUsers() }, [token])

  const viewUser = async (userId) => {
    const res = await fetch(`${API_BASE}/users/${userId}`, { headers })
    const data = await res.json()
    setSelected(data.user)
    setOrders(data.orders || [])
    setEmailStatus('')
    setEmailSubject('')
    setEmailMessage('')
  }

  const changeRole = async (userId, role) => {
    await secureFetch(`${API_BASE}/users/${userId}/role`, { method: 'PUT', headers, body: JSON.stringify({ role }) })
    fetchUsers()
    if (selected?._id === userId) viewUser(userId)
  }

  const deleteUser = async (userId) => {
    await secureFetch(`${API_BASE}/users/${userId}`, { method: 'DELETE', headers })
    setSelected(null)
    setDeleting(null)
    fetchUsers()
  }

  const sendCustomEmail = async (userId) => {
    if (!emailSubject.trim() || !emailMessage.trim()) return
    setEmailing(true)
    setEmailStatus('')
    try {
      const res = await secureFetch(`${API_BASE}/users/${userId}/email`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ subject: emailSubject, message: emailMessage })
      })
      if (res.ok) {
        setEmailStatus('success')
        setEmailSubject('')
        setEmailMessage('')
        setTimeout(() => setEmailStatus(''), 3000)
      } else {
        setEmailStatus('error')
      }
    } catch {
      setEmailStatus('error')
    }
    setEmailing(false)
  }

  const saveTemplate = () => {
    if (!emailSubject.trim() || !emailMessage.trim()) return
    const newTemplates = [...emailTemplates, { id: Date.now(), subject: emailSubject, message: emailMessage }]
    setEmailTemplates(newTemplates)
    localStorage.setItem('manager_custom_email_templates', JSON.stringify(newTemplates))
  }

  const deleteTemplate = (id) => {
    const newTemplates = emailTemplates.filter(t => t.id !== id)
    setEmailTemplates(newTemplates)
    localStorage.setItem('manager_custom_email_templates', JSON.stringify(newTemplates))
  }

  const loadPresetCMN = () => {
    setEmailSubject(lang === 'it' ? "Disponibilità Premium CMN nella tua città" : "Premium CMN Availability in Your City")
    setEmailMessage(lang === 'it' 
      ? "Abbiamo notato il tuo interesse per la nostra attrezzatura di precisione. Volevamo farti sapere che le nostre unità premium CMN sono attualmente disponibili presso un distributore locale vicino a te.\n\nRispondi semplicemente a questa email e ti metteremo in contatto con il nostro team sul territorio!" 
      : "We noticed your interest in our precision equipment. We wanted to let you know that our premium CMN units are currently available from a local distributor right near your city.\n\nSimply reply to this email and we'll get you in touch with our team on the ground!")
  }

  const [deleting, setDeleting] = useState(null)


  const formatDate = (d) => new Date(d).toLocaleDateString(lang === 'it' ? 'it-IT' : 'en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
  const isSelf = (id) => id === currentUser?.id

  return (
    <ManagerLayout title={lang === 'it' ? 'Utenti' : 'Users'}>



      {/* Users List */}
      <div className="bg-white rounded-2xl overflow-hidden border border-[#ebebeb]">
        {/* Grid Header */}
        <div className="grid grid-cols-[2.5fr_1.2fr_0.8fr_1.2fr_1.5fr_auto] gap-4 px-6 py-4 items-center bg-[#fafbf9] border-b border-[#f0f0f0]">
          {[
            lang === 'it' ? 'Utente' : 'User',
            lang === 'it' ? 'Ruolo' : 'Role',
            lang === 'it' ? 'Ordini' : 'Orders',
            lang === 'it' ? 'Speso' : 'Spent',
            lang === 'it' ? 'Registrato' : 'Joined',
            ''
          ].map((h, i) => (
            <p key={i} className={`text-[10px] font-black uppercase tracking-widest text-slate-400 ${i === 3 || i === 4 ? 'text-right' : ''}`}>{h}</p>
          ))}
        </div>

        {/* Rows */}
        <div className="divide-y divide-[#f5f5f5]">
          {users.map((u, idx) => {
            const isSelected = selected?._id === u._id
            const isDeleting = deleting === u._id

            return (
              <div key={u._id} className="animate-in fade-in duration-500">
                <div
                  onClick={() => isSelected ? setSelected(null) : viewUser(u._id)}
                  className={`grid grid-cols-[2.5fr_1.2fr_0.8fr_1.2fr_1.5fr_auto] gap-4 px-6 py-5 items-center cursor-pointer transition-all ${isSelected || isDeleting ? 'bg-[#fafbf9]' : 'hover:bg-[#fcfdfc]'}`}
                >
                  {/* User Info */}
                  <div className="flex items-center gap-4 min-w-0">
                    <Avatar name={u.name} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="font-bold text-[14px] text-[#1b1c1c] truncate">{u.name}</p>
                        {isSelf(u._id) && (
                          <span className="text-[9px] font-black px-2 py-0.5 rounded-full text-white bg-[#6db33f]">
                            {lang === 'it' ? 'TU' : 'YOU'}
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-400 truncate">{u.email}</p>
                    </div>
                  </div>

                  {/* Role */}
                  <div>
                    <RoleBadge role={u.role} />
                  </div>

                  {/* Orders */}
                  <div className="flex items-center gap-2">
                    <span className="material-symbols-outlined text-[16px] text-slate-300">shopping_bag</span>
                    <p className="font-bold text-[13px] text-[#1b1c1c]">{u.orderCount || 0}</p>
                  </div>

                  {/* Spent */}
                  <p className="font-black text-[14px] text-right" style={{ color: SPRING }}>
                    €{(u.totalSpent || 0).toFixed(2)}
                  </p>

                  {/* Joined */}
                  <p className="text-[12px] text-slate-400 font-medium text-right">
                    {formatDate(u.createdAt)}
                  </p>

                  {/* Actions */}
                  <div className="flex justify-end">
                    {!isSelf(u._id) && (
                      <button
                        onClick={(e) => { e.stopPropagation(); setDeleting(isDeleting ? null : u._id); setSelected(null); }}
                        className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:bg-red-50 text-red-400"
                      >
                        <span className="material-symbols-outlined text-[18px]">{isDeleting ? 'close' : 'delete'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* INLINE USER DETAIL */}
                {isSelected && (
                  <div className="px-8 py-10 bg-[#fafbf9] border-y border-[#f0f0f0] animate-in slide-in-from-top-2 duration-300">
                    <div className="max-w-5xl mx-auto space-y-8">
                       {/* Info grid */}
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                        {[
                          { icon: 'mail', label: 'Email Address', text: selected.email },
                          { icon: 'calendar_today', label: lang === 'it' ? 'Data Registrazione' : 'Member Since', text: formatDate(selected.createdAt) },
                        ].map((item, i) => (
                          <div key={i} className="p-6 rounded-2xl bg-white border border-[#ebebeb] shadow-sm">
                            <div className="flex items-center gap-2.5 mb-2">
                              <span className="material-symbols-outlined text-[18px]" style={{ color: SPRING }}>{item.icon}</span>
                              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400">{item.label}</p>
                            </div>
                            <p className="text-[15px] font-bold text-[#1b1c1c]">{item.text}</p>
                          </div>
                        ))}
                      </div>

                      {/* Management & Orders Section */}
                      <div className="grid grid-cols-1 lg:grid-cols-[1.5fr_1fr] gap-6">
                        {/* Role & Verification */}
                        {!isSelf(selected._id) && (
                          <div className="p-7 rounded-2xl bg-white border border-[#ebebeb] shadow-sm space-y-5">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{lang === 'it' ? 'Gestione Account' : 'Account Management'}</p>
                            <div className="flex gap-3">
                              {[
                                { role: 'customer', color: SPRING, icon: 'person' },
                                { role: 'manager', color: '#f59e0b', icon: 'manage_accounts' },
                              ].map(({ role, color, icon }) => {
                                const active = selected.role === role
                                return (
                                  <button
                                    key={role}
                                    onClick={() => changeRole(selected._id, role)}
                                    className="flex-1 flex flex-col items-center gap-2 py-5 rounded-2xl transition-all"
                                    style={{
                                      background: active ? `${color}10` : '#f8f9f7',
                                      color: active ? color : '#a0a8b5',
                                      border: `1.5px solid ${active ? `${color}30` : '#ebebeb'}`,
                                    }}
                                  >
                                    <span className="material-symbols-outlined text-[24px]">{icon}</span>
                                    <span className="text-[11px] font-black uppercase tracking-wider">{role}</span>
                                  </button>
                                )
                              })}
                            </div>
                          </div>
                        )}

                        {/* Recent Orders */}
                        {orders.length > 0 && (
                          <div className="p-7 rounded-2xl bg-white border border-[#ebebeb] shadow-sm space-y-5">
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">{lang === 'it' ? 'Ultimi Ordini' : 'Recent Activity'}</p>
                            <div className="space-y-3">
                              {orders.slice(0, 3).map(o => (
                                <div key={o._id} className="flex items-center justify-between p-4 rounded-xl bg-[#fafbf9] border border-[#f0f0f0]">
                                  <div className="flex items-center gap-3">
                                    <div className="w-2 h-2 rounded-full bg-[#6db33f30]" />
                                    <span className="font-mono text-[11px] text-slate-500">#{o._id.slice(-8).toUpperCase()}</span>
                                  </div>
                                  <span className="font-black text-[14px]" style={{ color: SPRING }}>€{o.total?.toFixed(2)}</span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>

                      {/* Email Composer Section */}
                      <div className="p-7 rounded-2xl bg-white border border-[#ebebeb] shadow-sm space-y-5 lg:col-span-2">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                            {lang === 'it' ? 'Invia Email Utente' : 'Send User Email'}
                          </p>
                          <div className="flex gap-2">
                            <button onClick={loadPresetCMN} className="text-[10px] px-3 py-1.5 rounded-lg font-bold bg-[#6db33f15] text-[#4a7c2f] hover:bg-[#6db33f25] transition-all">
                              + {lang === 'it' ? 'CMN in Città' : 'CMN in City'}
                            </button>
                            {emailSubject && emailMessage && (
                              <button onClick={saveTemplate} className="text-[10px] px-3 py-1.5 rounded-lg font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 transition-all">
                                {lang === 'it' ? 'Salva Modello' : 'Save as Template'}
                              </button>
                            )}
                          </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-[1fr_300px] gap-6">
                          {/* Composer */}
                          <div className="space-y-4">
                            <input
                              type="text"
                              placeholder={lang === 'it' ? "Oggetto dell'email..." : "Email subject..."}
                              value={emailSubject}
                              onChange={e => setEmailSubject(e.target.value)}
                              className="w-full px-4 py-3 bg-[#fafbf9] border border-[#ebebeb] rounded-xl text-sm focus:outline-none focus:border-[#6db33f] transition-all"
                            />
                            <textarea
                              placeholder={lang === 'it' ? "Scrivi il tuo messaggio qui..." : "Write your message here..."}
                              value={emailMessage}
                              onChange={e => setEmailMessage(e.target.value)}
                              rows={5}
                              className="w-full px-4 py-3 bg-[#fafbf9] border border-[#ebebeb] rounded-xl text-sm focus:outline-none focus:border-[#6db33f] transition-all resize-y"
                            />
                            <div className="flex items-center gap-4">
                              <button
                                disabled={!emailSubject || !emailMessage || emailing}
                                onClick={() => sendCustomEmail(selected._id)}
                                className="px-6 py-2.5 rounded-xl text-[12px] font-bold uppercase tracking-wider text-white bg-[#6db33f] hover:bg-[#4a7c2f] disabled:opacity-50 transition-all shadow-md"
                              >
                                {emailing ? (lang === 'it' ? 'Invio...' : 'Sending...') : (lang === 'it' ? 'Invia Email' : 'Send Email')}
                              </button>
                              {emailStatus === 'success' && <span className="text-[11px] font-bold text-[#6db33f]">{lang === 'it' ? 'Email inviata!' : 'Email sent!'}</span>}
                              {emailStatus === 'error' && <span className="text-[11px] font-bold text-red-500">{lang === 'it' ? 'Errore imprevisto' : 'Failed to send'}</span>}
                            </div>
                          </div>

                          {/* Templates Sidebar */}
                          <div className="bg-[#fcfdfc] p-4 rounded-xl border border-[#f0f0f0] flex flex-col gap-3 h-full">
                            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                              {lang === 'it' ? 'I tuoi Modelli' : 'Your Templates'}
                            </p>
                            {emailTemplates.length === 0 ? (
                              <p className="text-[11px] text-slate-400 italic">
                                {lang === 'it' ? 'Nessun modello salvato. Scrivi e salva.' : 'No saved templates. Write and save one.'}
                              </p>
                            ) : (
                              <div className="space-y-2 max-h-[160px] overflow-y-auto pr-1">
                                {emailTemplates.map(t => (
                                  <div key={t.id} className="flex group bg-white border border-[#ebebeb] rounded-lg overflow-hidden">
                                    <button 
                                      onClick={() => { setEmailSubject(t.subject); setEmailMessage(t.message); }}
                                      className="flex-1 px-3 py-2 text-left hover:bg-slate-50 transition-colors"
                                    >
                                      <p className="text-[11px] font-bold text-[#1b1c1c] truncate">{t.subject}</p>
                                    </button>
                                    <button 
                                      onClick={() => deleteTemplate(t.id)}
                                      className="px-2 text-red-400 hover:bg-red-50 opacity-0 group-hover:opacity-100 transition-all"
                                    >
                                      <span className="material-symbols-outlined text-[14px]">close</span>
                                    </button>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                    </div>
                  </div>
                )}

                {/* INLINE DELETE CONFIRM */}
                {isDeleting && (
                  <div className="px-6 py-8 bg-red-50/20 border-y border-[#f0f0f0] animate-in slide-in-from-top-2 duration-300">
                    <div className="flex items-center justify-between p-6 bg-white rounded-2xl border border-red-100 shadow-lg max-w-4xl mx-auto">
                      <div className="flex items-center gap-5">
                        <div className="w-12 h-12 rounded-xl bg-red-50 flex items-center justify-center">
                          <span className="material-symbols-outlined text-red-500 text-[24px]">person_remove</span>
                        </div>
                        <div>
                          <p className="text-[15px] font-bold text-[#1b1c1c]">{lang === 'it' ? 'Eliminare questo utente?' : 'Suspend this user?'}</p>
                          <p className="text-[12px] text-slate-500">{lang === 'it' ? `L'account di "${u.name}" verrà rimosso definitivamente.` : `Access for "${u.name}" will be permanently revoked.`}</p>
                        </div>
                      </div>
                      <div className="flex gap-3">
                        <button onClick={() => setDeleting(null)} className="px-5 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:bg-slate-50 transition-all">{lang === 'it' ? 'Annulla' : 'Cancel'}</button>
                        <button onClick={() => deleteUser(u._id)} className="px-6 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider text-white bg-red-500 hover:bg-red-600 transition-all shadow-md">{lang === 'it' ? 'Conferma' : 'Confirm'}</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>
      </div>

    </ManagerLayout>
  )
}