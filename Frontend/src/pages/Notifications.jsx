import { useLang } from '../context/LangContext'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

const SPRING = '#6db33f'
const SPRING_DARK = '#4a7c2f'

export default function Notifications() {
  const { lang } = useLang()
  const { isAuthenticated } = useAuth()
  const { notifications, markAsRead, markAllAsRead } = useNotifications()

  const typeIcons = {
    order_placed: 'shopping_bag',
    order_status: 'local_shipping',
    new_order: 'receipt_long',
    account_verified: 'verified',
    welcome: 'waving_hand',
    new_user: 'person_add',
    general: 'notifications',
  }

  const typeColors = {
    order_placed: { bg: `${SPRING}15`, text: SPRING, border: `${SPRING}30` },
    order_status: { bg: '#3b82f615', text: '#3b82f6', border: '#3b82f630' },
    new_order: { bg: '#f59e0b15', text: '#f59e0b', border: '#f59e0b30' },
    account_verified: { bg: '#10b98115', text: '#10b981', border: '#10b98130' },
    welcome: { bg: '#a855f715', text: '#a855f7', border: '#a855f730' },
    new_user: { bg: '#0ea5e915', text: '#0ea5e9', border: '#0ea5e930' },
    general: { bg: `${SPRING}08`, text: '#64748b', border: `${SPRING}15` },
  }

  const timeAgo = (date) => {
    const s = Math.floor((Date.now() - new Date(date)) / 1000)
    if (s < 60) return lang === 'it' ? 'Adesso' : 'Just now'
    if (s < 3600) return `${Math.floor(s / 60)}m`
    if (s < 86400) return `${Math.floor(s / 3600)}h`
    if (s < 604800) return `${Math.floor(s / 86400)}d`
    return `${Math.floor(s / 604800)}w`
  }

  if (!isAuthenticated) return null

  return (
    <div className="bg-white text-[#1b1c1c] min-h-screen">
      <Navbar />
      <main className="pt-24 pb-20 max-w-4xl mx-auto px-6">
        {/* Header Section */}
        <div className="relative py-12 mb-12">
          <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
            style={{
              backgroundImage: `linear-gradient(${SPRING}33 1px, transparent 1px), linear-gradient(90deg, ${SPRING}33 1px, transparent 1px)`,
              backgroundSize: '40px 40px'
            }} />
          <div className="h-1 rounded-full mb-8 -mx-6" style={{
            background: `linear-gradient(90deg, transparent, ${SPRING}, transparent)`,
            boxShadow: `0 0 20px ${SPRING}40`
          }} />

          <div className="relative z-10 flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest mb-3" style={{
                background: `${SPRING}15`,
                border: `1px solid ${SPRING}30`,
                color: SPRING
              }}>
                <span className="material-symbols-outlined text-[14px]" style={{ fontVariationSettings: "'FILL' 1" }}>notifications_active</span>
                {lang === 'it' ? 'Centro Notifiche' : 'Notification Center'}
              </div>
              <h1 className="text-4xl font-bold tracking-tight text-[#1b1c1c]" style={{ fontFamily: 'Poppins, sans-serif' }}>
                {lang === 'it' ? 'Notifiche' : 'Notifications'}
              </h1>
            </div>
            {notifications.some(n => !n.isRead) && (
              <button onClick={markAllAsRead} className="text-[11px] font-bold uppercase tracking-widest transition-all px-4 py-2 rounded-full" style={{
                color: SPRING,
                background: `${SPRING}0f`,
                border: `1px solid ${SPRING}30`
              }}
                onMouseEnter={e => e.target.style.background = `${SPRING}18`}
                onMouseLeave={e => e.target.style.background = `${SPRING}0f`}>
                <span className="material-symbols-outlined text-[14px] mr-1" style={{ display: 'inline-block' }}>done_all</span>
                {lang === 'it' ? 'Segna tutte lette' : 'Mark all read'}
              </button>
            )}
          </div>
        </div>

        {/* Notifications List */}
        {notifications.length === 0 ? (
          <div className="text-center py-24">
            <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6" style={{
              background: `${SPRING}08`,
              border: `2px solid ${SPRING}20`
            }}>
              <span className="material-symbols-outlined text-5xl opacity-30" style={{ color: SPRING }}>notifications_off</span>
            </div>
            <p className="font-bold text-xl text-[#1b1c1c] mb-2">{lang === 'it' ? 'Nessuna notifica' : 'No notifications yet'}</p>
            <p className="text-slate-500">{lang === 'it' ? 'Le tue notifiche appariranno qui' : 'Your notifications will appear here'}</p>
          </div>
        ) : (
          <div className="space-y-3">
            {notifications.map(n => {
              const colors = typeColors[n.type] || typeColors.general
              return (
                <div
                  key={n._id}
                  onClick={() => !n.isRead && markAsRead(n._id)}
                  className="flex items-start gap-4 p-5 rounded-xl border transition-all cursor-pointer group hover:scale-102"
                  style={{
                    background: n.isRead ? '#f8faf7' : colors.bg,
                    border: `1px solid ${n.isRead ? '#ddd' : colors.border}`,
                    boxShadow: !n.isRead ? `0 4px 15px ${colors.text}10` : 'none'
                  }}>
                  
                  {/* Icon */}
                  <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 border"
                    style={{
                      background: `${colors.bg}`,
                      color: colors.text,
                      border: `1px solid ${colors.border}`
                    }}>
                    <span className="material-symbols-outlined text-[22px]" style={{ fontVariationSettings: "'FILL' 1" }}>
                      {typeIcons[n.type] || 'notifications'}
                    </span>
                  </div>

                  {/* Content */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-1">
                      <h4 className="font-bold text-sm text-[#1b1c1c]">{n.title}</h4>
                      {!n.isRead && (
                        <span className="w-2.5 h-2.5 rounded-full flex-shrink-0 animate-pulse" style={{ background: SPRING }} />
                      )}
                    </div>
                    <p className="text-sm text-slate-600 line-clamp-2">{n.message}</p>
                  </div>

                  {/* Time */}
                  <span className="text-[10px] text-slate-400 uppercase tracking-widest flex-shrink-0 whitespace-nowrap ml-2">
                    {timeAgo(n.createdAt)}
                  </span>
                </div>
              )
            })}
          </div>
        )}
      </main>
      <Footer />
    </div>
  )
}