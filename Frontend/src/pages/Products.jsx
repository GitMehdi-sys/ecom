import { useState, useEffect, useRef } from 'react'
import { useNavigate, useSearchParams, Link } from 'react-router-dom'
import { useLang } from '../context/LangContext'
import { useCart } from '../context/CartContext'
import { useCategories } from '../context/CategoryContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

// Categories are now dynamic from CategoryContext
const BADGE_COLORS = {
  NEW:     'bg-[#111111] text-white border-[#111111]',
  HOT:     'bg-[#111111] text-white border-[#111111]',
  PRO:     'bg-[#111111] text-white border-[#111111]',
  LIMITED: 'bg-[#111111] text-white border-[#111111]',
  BUNDLE:  'bg-[#111111] text-white border-[#111111]',
  FAST:    'bg-[#67c728] text-white border-[#67c728]',
  SALE:    'bg-red-500 text-white border-red-500',
}

export default function Products() {
  const { lang } = useLang()
  const { categories } = useCategories()
  const { addToCart } = useCart()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [sort, setSort] = useState('default')
  const [filterOpen, setFilterOpen] = useState(false)
  const [priceMax, setPriceMax] = useState(5000)
  const [onlyDiscount, setOnlyDiscount] = useState(false)
  const [onlyInStock, setOnlyInStock] = useState(false)
  const [selectedColors, setSelectedColors] = useState([])
  const [addedId, setAddedId] = useState(null)
  const [modalProduct, setModalProduct] = useState(null)
  const [modalPos, setModalPos] = useState({ top: '50%', left: '50%', transform: 'translate(-50%, -50%)' })
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)
  const [quantities, setQuantities] = useState({})
  const filterRef = useRef(null)

  useEffect(() => {
    const discount = searchParams.get('discount')
    const instock = searchParams.get('instock')
    const maxprice = searchParams.get('maxprice')
    const sortParam = searchParams.get('sort')
    if (!discount && !instock && !maxprice && !sortParam) return
    if (discount === '1') setOnlyDiscount(true)
    if (instock === '1') setOnlyInStock(true)
    if (maxprice) setPriceMax(Number(maxprice))
    if (sortParam) setSort(sortParam)
    setSearchParams(prev => {
      const p = new URLSearchParams()
      if (prev.get('cat')) p.set('cat', prev.get('cat'))
      return p
    }, { replace: true })
  }, [searchParams.toString()])

  useEffect(() => {
    const h = (e) => { if (filterRef.current && !filterRef.current.contains(e.target)) setFilterOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    setLoading(true)
    fetch(`${import.meta.env.VITE_API_URL || '/api'}/products`, { signal: controller.signal })
      .then(r => r.json())
      .then(d => { setProducts(d.products || []); setLoading(false) })
      .catch(() => setLoading(false))
      .finally(() => clearTimeout(timer))
    return () => controller.abort()
  }, [])

  // Body scroll locking removed to prevent page freezing behavior

  const activeCat = searchParams.get('cat') || 'all'
  const activeFilters = (onlyDiscount ? 1 : 0) + (onlyInStock ? 1 : 0) + (priceMax < 5000 ? 1 : 0) + (selectedColors.length > 0 ? 1 : 0)

  // Collect all unique colors from loaded products
  const allColors = [...new Set(products.flatMap(p => p.colors || []).filter(Boolean))]

  const toggleColor = (c) => setSelectedColors(prev => prev.includes(c) ? prev.filter(x => x !== c) : [...prev, c])

  const catLabel = c => {
    if (c === 'all') return lang === 'it' ? 'Tutti' : 'All'
    const cat = categories.find(x => x.slug === c)
    return cat ? (lang === 'it' ? cat.nameIt : cat.nameEn) : c
  }

  const catIcon = c => {
    if (c === 'all') return 'apps'
    const cat = categories.find(x => x.slug === c)
    return cat ? cat.icon : 'category'
  }

  const filtered = products
    .filter(p => activeCat === 'all' || p.category === activeCat)
    .filter(p => !onlyDiscount || p.discountPercentage > 0)
    .filter(p => !onlyInStock || p.stock > 0)
    .filter(p => p.price <= priceMax)
    .filter(p => selectedColors.length === 0 || (p.colors || []).some(c => selectedColors.includes(c)))
    .sort((a, b) => {
      if (sort === 'price-asc') return a.price - b.price
      if (sort === 'price-desc') return b.price - a.price
      if (sort === 'name') return (lang === 'it' ? a.nameIt : a.name).localeCompare(lang === 'it' ? b.nameIt : b.name)
      return 0
    })

  const handleAdd = (e, p) => {
    e.stopPropagation()
    e.preventDefault()
    
    // Force user to choose a color on the details page
    if (p.colors?.length > 0) {
      navigate(`/products/${p._id || p.id}`)
      return
    }

    const q = quantities[p._id] || 1
    addToCart({ id: p._id, name: lang === 'it' ? p.nameIt : p.name, price: p.price, imageUrl: p.imageUrl, discountPercentage: p.discountPercentage, qty: q })
    setAddedId(p._id)
    setTimeout(() => setAddedId(null), 1500)
  }

  return (
    <div className="bg-[#f5f5f5] text-[#111111] min-h-screen">
      <Navbar />

      {/* MODAL */}
      {modalProduct && (
        <div className="fixed inset-0 z-[200]" onClick={() => setModalProduct(null)}>
          <div className="modal-box p-0 fixed border border-[#e5e7eb] shadow-2xl" 
               style={{ ...modalPos, margin: 0, maxWidth: '600px', maxHeight: '85vh', overflowY: 'auto' }} 
               onClick={e => e.stopPropagation()}>
            <div className="relative p-7 border-b border-[#e5e7eb]">
              <div className="flex gap-5 items-start">
                <img src={modalProduct.imageUrl} alt={modalProduct.name} className="w-20 h-20 object-contain rounded-xl bg-[#f5f5f5] border border-[#e5e7eb] p-2 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#67c728] mb-2 inline-block">
                    {lang === 'it' ? 'Scheda Tecnica' : 'Technical Data Sheet'}
                  </span>
                  <h2 className="text-xl font-bold text-[#111111] truncate" style={{ fontFamily: 'Space Grotesk' }}>
                    {lang === 'it' ? modalProduct.nameIt : modalProduct.name}
                  </h2>
                  <p className="text-[#6b7280] text-sm mt-1 line-clamp-2">{lang === 'it' ? modalProduct.descriptionIt : modalProduct.description}</p>
                </div>
                <button onClick={() => setModalProduct(null)} className="w-10 h-10 rounded-xl bg-[#f5f5f5] hover:bg-[#e5e7eb] flex items-center justify-center transition-colors border border-[#e5e7eb] flex-shrink-0">
                  <span className="material-symbols-outlined text-[20px]">close</span>
                </button>
              </div>
            </div>
            <div className="p-7 grid grid-cols-2 gap-3">
              {[
                { label: 'SKU', value: modalProduct._id?.slice(-8).toUpperCase() },
                { label: lang === 'it' ? 'Categoria' : 'Category', value: catLabel(modalProduct.category) },
                { label: lang === 'it' ? 'Prezzo Base' : 'Base Price', value: `€${modalProduct.price?.toFixed(2)}` },
                { label: lang === 'it' ? 'Sconto' : 'Discount', value: modalProduct.discountPercentage > 0 ? `${modalProduct.discountPercentage}%` : '—' },
                { label: lang === 'it' ? 'Disponibilità' : 'Availability', value: modalProduct.stock > 0 ? `${modalProduct.stock} units` : 'Out of Stock' },
                { label: lang === 'it' ? 'Spedizione' : 'Shipping', value: '24–48h' },
              ].map((sp, i) => (
                <div key={i} className="flex justify-between items-center p-4 rounded-xl bg-[#f5f5f5] border border-[#e5e7eb]">
                  <span className="text-xs text-[#6b7280] uppercase tracking-widest font-bold">{sp.label}</span>
                  <span className="text-sm font-bold text-[#67c728]" style={{ fontFamily: 'Space Grotesk' }}>{sp.value}</span>
                </div>
              ))}
            </div>
            <div className="px-7 pb-7 flex gap-3">
              <Link to={`/products/${modalProduct._id}`} className="btn-primary flex-1 justify-center" onClick={() => setModalProduct(null)}>
                {lang === 'it' ? 'Vedi Prodotto' : 'View Product'}
                <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
              </Link>
              <button onClick={e => { handleAdd(e, modalProduct); setModalProduct(null) }} className="btn-ghost">
                <span className="material-symbols-outlined text-[16px]">add_shopping_cart</span>
                {lang === 'it' ? 'Carrello' : 'Add'}
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="pt-20">

        {/* ── CATEGORY PILLS ── */}
        <div className="bg-white border-b border-[#e5e7eb] px-6 py-3">
          <div className="max-w-[1440px] mx-auto">
            <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide">
              {['all', ...categories.map(c => c.slug)].map(c => {
                const active = activeCat === c
                return (
                  <button key={c} onClick={() => setSearchParams(c === 'all' ? {} : { cat: c })}
                    className={`flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-full text-[11px] font-bold uppercase tracking-widest transition-all duration-200 active:scale-95 ${
                      active
                        ? 'bg-[#67c728] text-white shadow-sm'
                        : 'bg-[#f5f5f5] text-[#6b7280] hover:bg-[#e5e7eb]'
                    }`}>
                    <span className="material-symbols-outlined text-[15px]" style={{ fontVariationSettings: "'FILL' 1" }}>{catIcon(c)}</span>
                    {catLabel(c)}
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="max-w-[1440px] mx-auto px-6 py-6">

          {/* ── FILTER ROW ── */}
          <div className="flex items-center justify-between mb-6 relative z-[100]">
            <p className="text-sm font-semibold text-[#6b7280]">
              {lang === 'it' ? `${filtered.length} prodotti` : `${filtered.length} products`}
              {activeCat !== 'all' && <span className="ml-2 text-[#67c728] font-bold">· {catLabel(activeCat)}</span>}
            </p>
            <div className="flex items-center gap-2">
              {/* Active filter chips */}
              {priceMax < 5000 && (
                <span className="flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#67c728]/10 text-[#67c728] border border-[#67c728]/20">
                  €0–€{priceMax}
                  <button onClick={() => setPriceMax(5000)}><span className="material-symbols-outlined text-[13px]">close</span></button>
                </span>
              )}
              {selectedColors.length > 0 && (
                <span className="flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#67c728]/10 text-[#67c728] border border-[#67c728]/20">
                  {selectedColors.length} {lang === 'it' ? 'colori' : 'colors'}
                  <button onClick={() => setSelectedColors([])}><span className="material-symbols-outlined text-[13px]">close</span></button>
                </span>
              )}
              {onlyDiscount && (
                <span className="flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#67c728]/10 text-[#67c728] border border-[#67c728]/20">
                  {lang === 'it' ? 'In Sconto' : 'On Sale'}
                  <button onClick={() => setOnlyDiscount(false)}><span className="material-symbols-outlined text-[13px]">close</span></button>
                </span>
              )}
              {onlyInStock && (
                <span className="flex items-center gap-1 px-3 py-1.5 rounded-full text-[11px] font-bold bg-[#67c728]/10 text-[#67c728] border border-[#67c728]/20">
                  {lang === 'it' ? 'Disponibile' : 'In Stock'}
                  <button onClick={() => setOnlyInStock(false)}><span className="material-symbols-outlined text-[13px]">close</span></button>
                </span>
              )}
              {/* Filters button */}
              <div ref={filterRef} className="relative">
                <button onClick={() => setFilterOpen(v => !v)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-widest transition-all ${
                    filterOpen || activeFilters > 0
                      ? 'bg-[#67c728] text-white'
                      : 'bg-white border border-[#e5e7eb] text-[#6b7280] hover:border-[#67c728]/40 hover:text-[#67c728]'
                  }`}>
                  <span className="material-symbols-outlined text-[16px]">tune</span>
                  {lang === 'it' ? 'Filtri' : 'Filters'}
                  {activeFilters > 0 && <span className="w-4 h-4 rounded-full bg-white text-[#67c728] text-[9px] font-black flex items-center justify-center">{activeFilters}</span>}
                </button>
                {filterOpen && (
                  <div className="absolute right-0 top-full mt-2 w-72 rounded-2xl z-[999] overflow-hidden bg-white border border-[#e5e7eb] shadow-xl">
                    <div className="px-5 pt-5 pb-3 border-b border-[#e5e7eb]">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold uppercase tracking-widest text-[#111111]">{lang === 'it' ? 'Filtri Avanzati' : 'Advanced Filters'}</p>
                        {activeFilters > 0 && (
                          <button onClick={() => { setPriceMax(5000); setOnlyDiscount(false); setOnlyInStock(false); setSelectedColors([]) }}
                            className="text-[10px] font-bold uppercase tracking-widest text-red-400 hover:text-red-500">
                            {lang === 'it' ? 'Azzera' : 'Reset'}
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="px-5 py-4 space-y-5">
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <p className="text-[10px] font-bold uppercase tracking-widest text-[#6b7280]">
                            {lang === 'it' ? 'Prezzo Massimo' : 'Max Price'}
                          </p>
                          <span className="text-sm font-bold text-[#67c728]">€{priceMax.toLocaleString()}</span>
                        </div>
                        <input type="range" min={0} max={5000} step={50} value={priceMax}
                          onChange={e => setPriceMax(Number(e.target.value))}
                          className="w-full h-1.5 rounded-full appearance-none cursor-pointer"
                          style={{ accentColor: '#67c728' }} />
                        <div className="flex justify-between mt-1">
                          <span className="text-[9px] text-[#6b7280]">€0</span>
                          <span className="text-[9px] text-[#6b7280]">€5,000</span>
                        </div>
                      </div>
                      <div>
                        <p className="text-[10px] font-bold uppercase tracking-widest text-[#6b7280] mb-2">
                          {lang === 'it' ? 'Ordina per' : 'Sort by'}
                        </p>
                        <div className="grid grid-cols-2 gap-1.5">
                          {[
                            { val: 'default', label: 'Default' },
                            { val: 'price-asc', label: lang === 'it' ? 'Prezzo ↑' : 'Price ↑' },
                            { val: 'price-desc', label: lang === 'it' ? 'Prezzo ↓' : 'Price ↓' },
                            { val: 'name', label: 'A – Z' },
                          ].map(o => (
                            <button key={o.val} onClick={() => setSort(o.val)}
                              className={`py-2 px-3 rounded-lg text-[10px] font-bold uppercase tracking-widest transition-all ${
                                sort === o.val ? 'bg-[#67c728] text-white' : 'bg-[#f5f5f5] border border-[#e5e7eb] text-[#6b7280] hover:border-[#67c728]/30'
                              }`}>
                              {o.label}
                            </button>
                          ))}
                        </div>
                      </div>
                      {allColors.length > 0 && (
                        <div>
                          <p className="text-[10px] font-bold uppercase tracking-widest text-[#6b7280] mb-2">
                            {lang === 'it' ? 'Colore' : 'Color'}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {allColors.map(color => {
                              const active = selectedColors.includes(color)
                              return (
                                <button key={color} onClick={() => toggleColor(color)}
                                  title={color}
                                  className={`w-7 h-7 rounded-full border-2 transition-all active:scale-90 ${
                                    active ? 'border-[#67c728] scale-110 shadow-md' : 'border-white shadow hover:scale-105'
                                  }`}
                                  style={{ background: color }}>
                                  {active && (
                                    <span className="flex items-center justify-center w-full h-full">
                                      <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"><polyline points="20 6 9 17 4 12"/></svg>
                                    </span>
                                  )}
                                </button>
                              )
                            })}
                          </div>
                        </div>
                      )}
                      <div className="space-y-2">
                        {[
                          { state: onlyDiscount, set: setOnlyDiscount, icon: 'local_offer', label: lang === 'it' ? 'Solo in Sconto' : 'On Sale Only' },
                          { state: onlyInStock, set: setOnlyInStock, icon: 'inventory_2', label: lang === 'it' ? 'Solo Disponibili' : 'In Stock Only' },
                        ].map((t, i) => (
                          <button key={i} onClick={() => t.set(v => !v)}
                            className={`w-full flex items-center justify-between px-4 py-3 rounded-xl border transition-all ${
                              t.state ? 'bg-[#67c728]/08 border-[#67c728]/30 text-[#67c728]' : 'bg-[#f5f5f5] border-[#e5e7eb] text-[#6b7280] hover:border-[#67c728]/25'
                            }`}>
                            <span className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-widest">
                              <span className="material-symbols-outlined text-[15px]">{t.icon}</span>
                              {t.label}
                            </span>
                            <div className={`w-8 h-4 rounded-full transition-all relative ${t.state ? 'bg-[#67c728]' : 'bg-[#e5e7eb]'}`}>
                              <div className={`absolute top-0.5 w-3 h-3 rounded-full bg-white shadow transition-all ${t.state ? 'left-4' : 'left-0.5'}`} />
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* ── PRODUCT GRID ── */}
          {loading ? (
            <div className="flex justify-center items-center py-32">
              <span className="material-symbols-outlined animate-spin text-[#67c728] text-4xl">hourglass_empty</span>
            </div>
          ) : filtered.length === 0 ? (
            <div className="text-center py-32 text-[#6b7280]">
              <span className="material-symbols-outlined text-6xl mb-4 block opacity-30">search_off</span>
              <p className="font-bold text-xl mb-2 text-[#111111]" style={{ fontFamily: 'Space Grotesk' }}>{lang === 'it' ? 'Nessun prodotto trovato' : 'No products found'}</p>
              <p className="text-sm">{lang === 'it' ? 'Prova a cambiare i filtri' : 'Try adjusting your filters'}</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
              {filtered.map(p => {
                const disc = p.discountPercentage > 0
                const final = disc ? (p.price * (1 - p.discountPercentage / 100)).toFixed(2) : p.price.toFixed(2)
                const handleImageClick = () => navigate(`/products/${p._id || p.id}`)
                const handleTitleClick = () => navigate(`/products/${p._id || p.id}`)
                return (
                  <div key={p._id} className="group bg-white rounded-2xl overflow-hidden border border-[#e5e7eb] hover:border-[#67c728]/30 hover:shadow-lg transition-all duration-300 flex flex-col relative">

                    {/* Image */}
                    <div className="relative bg-white aspect-square overflow-hidden cursor-pointer" onClick={handleImageClick}>
                      <img src={p.imageUrl} alt={lang === 'it' ? p.nameIt : p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      {/* Badges */}
                      <div className="absolute top-3 left-3 flex flex-col gap-1 pointer-events-none">
                        {p.badge && <span className={`text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full border ${BADGE_COLORS[p.badge] || BADGE_COLORS.NEW}`}>{p.badge}</span>}
                        {disc && <span className="text-[9px] font-black uppercase tracking-widest px-2 py-0.5 rounded-full bg-red-500 text-white">-{p.discountPercentage}%</span>}
                      </div>
                      {/* Quick info button */}
                      <button onClick={ev => { 
                        ev.preventDefault(); 
                        ev.stopPropagation(); 
                        const x = ev.clientX;
                        const y = ev.clientY;
                        let left = x + 25;
                        let top = y - 20;
                        if (left + 600 > window.innerWidth) left = x - 600 - 25;
                        if (left < 10) left = 10;
                        if (top + 450 > window.innerHeight) top = window.innerHeight - 450 - 20;
                        if (top < 10) top = 10;
                        setModalPos({ top: top + 'px', left: left + 'px', transform: 'none' });
                        setModalProduct(p); 
                      }}
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white shadow-sm flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#67c728] hover:text-white text-[#6b7280] border border-[#e5e7eb]">
                        <span className="material-symbols-outlined text-[16px]">info</span>
                      </button>
                    </div>

                    {/* Info */}
                    <div className="p-4 flex flex-col flex-grow">
                      <p className="text-[9px] font-bold text-[#6b7280] uppercase tracking-widest mb-1">{catLabel(p.category)}</p>
                      <h3 className="font-semibold text-sm text-[#111111] leading-snug mb-3 line-clamp-2 flex-grow cursor-pointer hover:text-[#67c728] transition-colors" 
                        style={{ fontFamily: 'Space Grotesk' }}
                        onClick={handleTitleClick}>
                        {lang === 'it' ? p.nameIt : p.name}
                      </h3>
                      <div className="flex items-end justify-between mt-auto">
                        <div>
                          {disc && <p className="text-[10px] text-[#6b7280] line-through leading-none mb-0.5">€{p.price.toFixed(2)}</p>}
                          <p className={`text-base font-black ${disc ? 'text-red-500' : 'text-[#111111]'}`} style={{ fontFamily: 'Space Grotesk' }}>€{final}</p>
                          {p.colors?.length > 0 && (
                            <div className="flex gap-1 mt-1.5">
                              {p.colors.slice(0, 5).map(c => (
                                <span key={c} className="w-3 h-3 rounded-full border border-white shadow-sm" style={{ background: c }} />
                              ))}
                              {p.colors.length > 5 && <span className="text-[9px] text-[#6b7280] font-bold">+{p.colors.length - 5}</span>}
                            </div>
                          )}
                        </div>
                        <div className="flex items-center gap-1">
                          <div className="flex items-center rounded-lg border border-[#e5e7eb] overflow-hidden">
                            <button onClick={(e) => { e.stopPropagation(); setQuantities(prev => ({ ...prev, [(p._id || p.id)]: Math.max(1, (prev[(p._id || p.id)] || 1) - 1) })) }}
                              className="w-6 h-6 flex items-center justify-center text-[#6b7280] hover:bg-[#f5f5f5] transition-colors">
                              <span className="material-symbols-outlined text-[13px]">remove</span>
                            </button>
                            <span className="w-6 text-center text-[10px] font-bold border-x border-[#e5e7eb]">{quantities[(p._id || p.id)] || 1}</span>
                            <button onClick={(e) => { e.stopPropagation(); setQuantities(prev => ({ ...prev, [(p._id || p.id)]: Math.min(p.stock || 99, (prev[(p._id || p.id)] || 1) + 1) })) }}
                              className="w-6 h-6 flex items-center justify-center text-[#6b7280] hover:bg-[#f5f5f5] transition-colors">
                              <span className="material-symbols-outlined text-[13px]">add</span>
                            </button>
                          </div>
                          <button onClick={(ev) => { ev.stopPropagation(); handleAdd(ev, p) }}
                            className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all active:scale-90 ${
                              addedId === (p._id || p.id) ? 'bg-emerald-500 text-white' : 'bg-[#67c728] text-white hover:bg-[#4e9b1e]'
                            }`}
                            title={lang === 'it' ? 'Aggiungi al carrello' : 'Add to cart'}>
                            <span className="material-symbols-outlined text-[16px]">{addedId === (p._id || p.id) ? 'check' : 'add_shopping_cart'}</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          )}
        </div>
      </main>
      <Footer />
    </div>
  )
}