import { useState, useEffect, useRef } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useLang } from '../context/LangContext'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'

const SPRING = '#6db33f'
const SPRING_DARK = '#4a7c2f'

export default function Navbar() {
  const { lang, setLang } = useLang()
  const { count } = useCart()
  const { isAuthenticated, isManager, logout } = useAuth()
  const { unreadCount } = useNotifications()
  const navigate = useNavigate()
  const location = useLocation()

  const [menuOpen, setMenuOpen] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [allProducts, setAllProducts] = useState([])
  const [searchOpen, setSearchOpen] = useState(false)
  const [searchFocused, setSearchFocused] = useState(false)
  const [scrolled, setScrolled] = useState(false)

  const searchRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || '/api'}/products`).then(r => r.json()).then(d => setAllProducts(d.products || [])).catch(() => {})
  }, [])

  useEffect(() => {
    const q = searchQuery.trim().toLowerCase()
    if (!q) { setSearchResults([]); return }
    setSearchResults(allProducts.filter(p => {
      const name = (lang === 'it' ? p.nameIt : p.name) || ''
      const cat = p.category || ''
      return name.toLowerCase().includes(q) || cat.toLowerCase().includes(q)
    }).slice(0, 6))
  }, [searchQuery, allProducts, lang])

  useEffect(() => {
    const h = (e) => {
      if (searchRef.current && !searchRef.current.contains(e.target)) setSearchFocused(false)
    }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  // close mobile menu on route change
  useEffect(() => { setMenuOpen(false); setSearchOpen(false) }, [location.pathname])

  const handleSearchSelect = (id) => {
    setSearchQuery(''); setSearchResults([]); setSearchFocused(false); setSearchOpen(false)
    navigate(`/products/${id}`)
  }

  const handleSearchSubmit = (e) => {
    e.preventDefault()
    if (!searchQuery.trim()) return
    setSearchFocused(false); setSearchOpen(false)
    navigate(`/products?search=${encodeURIComponent(searchQuery.trim())}`)
    setSearchQuery('')
  }

  const navLinkClass = (path) =>
    `relative text-[11px] font-bold uppercase tracking-widest transition-colors duration-200 py-1 group ${
      location.pathname === path ? 'text-[#6db33f]' : 'text-[#6b7280] hover:text-[#111]'
    }`

  return (
    <nav
      className="fixed top-0 z-50 w-full transition-all duration-300"
      style={{
        background: scrolled ? 'rgba(255,255,255,0.97)' : '#ffffff',
        borderBottom: scrolled ? '1px solid rgba(109,179,63,0.15)' : '1px solid #e5e7eb',
        boxShadow: scrolled ? '0 4px 24px rgba(109,179,63,0.08)' : 'none',
        backdropFilter: scrolled ? 'blur(20px)' : 'none',
      }}
    >
      {/* Spring green top accent line */}
      <div className="h-[3px] w-full" style={{ background: 'linear-gradient(90deg, #6db33f, #8fcc5a, #4a7c2f)' }} />

      <div className="flex items-center justify-between w-full px-6 py-3 max-w-[1440px] mx-auto gap-4">

        {/* Logo */}
        <div className="flex-shrink-0">
          <Link to="/" className="flex items-center gap-2 group" style={{ fontFamily: 'Space Grotesk' }}>
            {/* Spring leaf icon */}
            <div className="w-7 h-7 rounded-lg flex items-center justify-center transition-transform group-hover:scale-110"
              style={{ background: 'linear-gradient(135deg, #6db33f, #4a7c2f)' }}>
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none">
                <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 14H9V8h2v8zm4 0h-2V8h2v8z"
                  fill="white" opacity="0"/>
                <path d="M17 8C15 6 12 5 9 6c-3 1-5 4-4 7 1 3 4 5 7 4 2-1 3-2 4-4 1-2 1-4 1-5z"
                  fill="white" fillOpacity="0.9"/>
                <path d="M12 22c0 0-2-4-2-8s2-8 2-8" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight text-[#111]">
              Demo<span style={{ color: SPRING }}>.</span>
            </span>
          </Link>
        </div>

        {/* Desktop nav links */}
        <div className="hidden md:flex items-center gap-6">
        </div>

        {/* Search */}
        <div ref={searchRef} className="hidden md:block relative flex-1 max-w-md">
          <form onSubmit={handleSearchSubmit}>
            <div className="flex items-center gap-2 px-4 py-2.5 rounded-xl border transition-all duration-200"
              style={{
                background: searchFocused ? '#fff' : '#f5f5f5',
                borderColor: searchFocused ? SPRING : '#e5e7eb',
                boxShadow: searchFocused ? `0 0 0 3px rgba(109,179,63,0.12)` : 'none',
              }}>
              <span className="material-symbols-outlined text-[18px] flex-shrink-0 transition-colors"
                style={{ color: searchFocused ? SPRING : '#9ca3af' }}>search</span>
              <input
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                onFocus={() => setSearchFocused(true)}
                placeholder={lang === 'it' ? 'Cerca prodotti...' : 'Search products...'}
                className="bg-transparent text-[13px] text-[#111] placeholder-[#9ca3af] focus:outline-none w-full min-w-0"
              />
              {searchQuery && (
                <button type="button" onClick={() => { setSearchQuery(''); setSearchResults([]) }}
                  className="text-[#9ca3af] hover:text-[#6b7280] flex-shrink-0 transition-colors">
                  <span className="material-symbols-outlined text-[15px]">close</span>
                </button>
              )}
            </div>
          </form>

          {searchFocused && searchQuery.trim() && (
            <div className="absolute top-full left-0 right-0 mt-1.5 rounded-xl overflow-hidden z-[999] bg-white border animate-slide-in"
              style={{ borderColor: 'rgba(109,179,63,0.2)', boxShadow: '0 12px 40px rgba(0,0,0,0.12), 0 0 0 1px rgba(109,179,63,0.08)' }}>
              {searchResults.length === 0 ? (
                <div className="flex items-center gap-3 px-4 py-4 text-[#9ca3af]">
                  <span className="material-symbols-outlined text-[17px]">search_off</span>
                  <span className="text-sm">{lang === 'it' ? 'Nessun risultato' : 'No results found'}</span>
                </div>
              ) : (
                <>
                  <div className="px-4 pt-3 pb-1 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 rounded-full" style={{ background: SPRING }} />
                    <span className="text-[9px] font-bold uppercase tracking-widest text-[#9ca3af]">
                      {searchResults.length} {lang === 'it' ? 'risultati' : 'results'}
                    </span>
                  </div>
                  {searchResults.map(p => {
                    const name = lang === 'it' ? p.nameIt : p.name
                    const q = searchQuery.trim().toLowerCase()
                    const idx = name.toLowerCase().indexOf(q)
                    const highlighted = idx >= 0
                      ? <>{name.slice(0, idx)}<mark className="rounded px-0.5" style={{ background: 'rgba(109,179,63,0.15)', color: SPRING_DARK }}>{name.slice(idx, idx + q.length)}</mark>{name.slice(idx + q.length)}</>
                      : name
                    const disc = p.discountPercentage > 0
                    const price = disc ? (p.price * (1 - p.discountPercentage / 100)).toFixed(2) : p.price.toFixed(2)
                    return (
                      <button key={p._id} onClick={() => handleSearchSelect(p._id)}
                        className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#f8fff4] transition-colors text-left border-t border-[#f5f5f5]">
                        <div className="w-10 h-10 rounded-lg flex-shrink-0 overflow-hidden bg-[#f5f5f5]">
                          <img src={p.imageUrl} alt={name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-semibold text-[#111] truncate">{highlighted}</p>
                          <p className="text-[10px] text-[#9ca3af] uppercase tracking-widest">{p.category.replace('-', ' & ')}</p>
                        </div>
                        <div className="flex-shrink-0 text-right">
                          {disc && <p className="text-[10px] text-[#9ca3af] line-through">€{p.price.toFixed(2)}</p>}
                          <p className="text-sm font-bold" style={{ color: disc ? '#ef4444' : '#111' }}>€{price}</p>
                        </div>
                      </button>
                    )
                  })}
                  <button onClick={handleSearchSubmit}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 text-[10px] font-bold uppercase tracking-widest transition-colors border-t border-[#e5e7eb] hover:bg-[#f8fff4]"
                    style={{ color: SPRING }}>
                    <span className="material-symbols-outlined text-[14px]">search</span>
                    {lang === 'it' ? `Vedi tutti per "${searchQuery}"` : `See all for "${searchQuery}"`}
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Right actions */}
        <div className="flex items-center gap-1 flex-shrink-0">

          {/* Language switcher */}
          <div className="hidden sm:flex items-center gap-0.5 p-1 rounded-lg bg-[#f5f5f5] border border-[#e5e7eb] text-[10px] font-bold tracking-widest uppercase mr-1">
            {['it', 'en'].map(l => (
              <button key={l} onClick={() => setLang(l)}
                className="px-2.5 py-1 rounded-md transition-all duration-200"
                style={{
                  background: lang === l ? '#fff' : 'transparent',
                  color: lang === l ? SPRING_DARK : '#9ca3af',
                  boxShadow: lang === l ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                  fontWeight: lang === l ? 800 : 600,
                }}>
                {l.toUpperCase()}
              </button>
            ))}
          </div>

          {/* Notifications */}
          {isAuthenticated && (
            <button onClick={() => navigate('/notifications')}
              className="relative p-2 transition-colors rounded-lg hover:bg-[#f8fff4]"
              style={{ color: '#6b7280' }}
              onMouseEnter={e => e.currentTarget.style.color = SPRING}
              onMouseLeave={e => e.currentTarget.style.color = '#6b7280'}>
              <span className="material-symbols-outlined text-[21px]">notifications</span>
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 w-4 h-4 bg-red-500 text-white text-[9px] font-bold rounded-full flex items-center justify-center">
                  {unreadCount > 9 ? '9+' : unreadCount}
                </span>
              )}
            </button>
          )}

          {/* Cart */}
          <button onClick={() => navigate('/checkout')}
            className="relative p-2 transition-colors rounded-lg hover:bg-[#f8fff4]"
            style={{ color: '#6b7280' }}
            onMouseEnter={e => e.currentTarget.style.color = SPRING}
            onMouseLeave={e => e.currentTarget.style.color = '#6b7280'}>
            <span className="material-symbols-outlined text-[21px]">shopping_cart</span>
            {count > 0 && (
              <span className="absolute -top-0.5 -right-0.5 w-4 h-4 text-white text-[9px] font-bold rounded-full flex items-center justify-center"
                style={{ background: SPRING }}>
                {count}
              </span>
            )}
          </button>

          {isAuthenticated ? (
            <>
              {isManager && (
                <button onClick={() => navigate('/manager')}
                  className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold tracking-widest uppercase rounded-lg bg-orange-50 text-orange-500 border border-orange-100 hover:bg-orange-100 transition-colors">
                  <span className="material-symbols-outlined text-[13px]">dashboard</span>
                  Manager
                </button>
              )}
              <button onClick={() => navigate('/profile')}
                className="p-2 transition-colors rounded-lg hover:bg-[#f8fff4]"
                style={{ color: '#6b7280' }}
                onMouseEnter={e => e.currentTarget.style.color = SPRING}
                onMouseLeave={e => e.currentTarget.style.color = '#6b7280'}>
                <span className="material-symbols-outlined text-[21px]">account_circle</span>
              </button>
              <button onClick={() => { logout(); navigate('/login') }}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-[10px] font-bold tracking-widest uppercase rounded-lg bg-red-50 text-red-400 border border-red-100 hover:bg-red-100 transition-colors">
                <span className="material-symbols-outlined text-[13px]">logout</span>
                {lang === 'it' ? 'Esci' : 'Logout'}
              </button>
            </>
          ) : (
            <button onClick={() => navigate('/login')} className="btn-primary hidden sm:flex">
              <span className="material-symbols-outlined text-[13px]">login</span>
              {lang === 'it' ? 'Accedi' : 'Sign In'}
            </button>
          )}

          {/* Mobile search toggle */}
          <button onClick={() => setSearchOpen(v => !v)}
            className="md:hidden p-2 text-[#6b7280] hover:text-[#111] transition-colors rounded-lg hover:bg-[#f5f5f5]">
            <span className="material-symbols-outlined text-[21px]">{searchOpen ? 'close' : 'search'}</span>
          </button>

          {/* Mobile menu toggle */}
          <button onClick={() => setMenuOpen(!menuOpen)}
            className="md:hidden p-2 text-[#6b7280] hover:text-[#111] transition-colors rounded-lg hover:bg-[#f5f5f5]">
            <span className="material-symbols-outlined text-[21px]">{menuOpen ? 'close' : 'menu'}</span>
          </button>
        </div>
      </div>

      {/* Mobile search */}
      {searchOpen && (
        <div className="md:hidden px-4 pb-3 border-t bg-white animate-slide-in" style={{ borderColor: 'rgba(109,179,63,0.15)' }}>
          <form onSubmit={handleSearchSubmit} className="relative mt-3">
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-[17px]" style={{ color: SPRING }}>search</span>
            <input autoFocus value={searchQuery} onChange={e => setSearchQuery(e.target.value)} onFocus={() => setSearchFocused(true)}
              placeholder={lang === 'it' ? 'Cerca prodotti...' : 'Search products...'}
              className="w-full pl-9 pr-4 py-2.5 rounded-lg text-sm text-[#111] placeholder-[#9ca3af] focus:outline-none bg-[#f5f5f5] border transition-all"
              style={{ borderColor: searchFocused ? SPRING : '#e5e7eb', boxShadow: searchFocused ? `0 0 0 3px rgba(109,179,63,0.1)` : 'none' }} />
          </form>
          {searchFocused && searchQuery.trim() && searchResults.length > 0 && (
            <div className="mt-2 rounded-xl overflow-hidden border shadow-lg bg-white animate-slide-in"
              style={{ borderColor: 'rgba(109,179,63,0.2)' }}>
              {searchResults.map(p => (
                <button key={p._id} onClick={() => handleSearchSelect(p._id)}
                  className="w-full flex items-center gap-3 px-4 py-3 hover:bg-[#f8fff4] transition-colors text-left border-t border-[#f5f5f5] first:border-0">
                  <div className="w-9 h-9 rounded-lg flex-shrink-0 bg-[#f5f5f5] overflow-hidden">
                    <img src={p.imageUrl} alt={lang === 'it' ? p.nameIt : p.name} className="w-full h-full object-cover" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-[#111] truncate">{lang === 'it' ? p.nameIt : p.name}</p>
                    <p className="text-[10px] text-[#9ca3af] uppercase tracking-widest">{p.category.replace('-', ' & ')}</p>
                  </div>
                  <p className="text-sm font-bold text-[#111] flex-shrink-0">
                    €{(p.discountPercentage > 0 ? p.price * (1 - p.discountPercentage / 100) : p.price).toFixed(2)}
                  </p>
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden px-6 py-4 space-y-1 border-t bg-white animate-slide-in" style={{ borderColor: 'rgba(109,179,63,0.15)' }}>
          {isManager && (
            <Link to="/manager" className="flex items-center justify-between text-sm font-medium py-3 border-b border-[#e5e7eb]"
              style={{ color: SPRING }}>
              Manager Dashboard
              <span className="material-symbols-outlined text-[15px]">chevron_right</span>
            </Link>
          )}
          <div className="flex gap-2 pt-3">
            {[
              { code: 'it', flag: <svg width="16" height="12" viewBox="0 0 16 12" style={{ borderRadius: 2 }}><rect width="16" height="4" fill="#009246"/><rect y="4" width="16" height="4" fill="#fff"/><rect y="8" width="16" height="4" fill="#ce2b37"/></svg> },
              { code: 'en', flag: <svg width="16" height="12" viewBox="0 0 60 40" style={{ borderRadius: 2 }}><rect width="60" height="40" fill="#012169"/><path d="M0,0 L60,40 M60,0 L0,40" stroke="#fff" strokeWidth="6"/><path d="M0,0 L60,40 M60,0 L0,40" stroke="#C8102E" strokeWidth="4"/><path d="M30,0 V40 M0,20 H60" stroke="#fff" strokeWidth="10"/><path d="M30,0 V40 M0,20 H60" stroke="#C8102E" strokeWidth="6"/></svg> },
            ].map(({ code, flag }) => (
              <button key={code} onClick={() => { setLang(code); setMenuOpen(false) }}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-all"
                style={{
                  background: lang === code ? SPRING : 'transparent',
                  color: lang === code ? '#fff' : '#6b7280',
                  borderColor: lang === code ? SPRING : '#e5e7eb',
                }}>
                {flag}
                <span className="text-[10px] font-bold uppercase">{code.toUpperCase()}</span>
              </button>
            ))}
            {isAuthenticated ? (
              <button onClick={() => { logout(); navigate('/login'); setMenuOpen(false) }}
                className="ml-auto px-3 py-1.5 text-[10px] font-bold uppercase rounded-lg text-red-400 border border-red-100">
                {lang === 'it' ? 'Esci' : 'Logout'}
              </button>
            ) : (
              <button onClick={() => { navigate('/login'); setMenuOpen(false) }}
                className="ml-auto btn-primary text-[10px] py-1.5 px-3">
                {lang === 'it' ? 'Accedi' : 'Sign In'}
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  )
}
