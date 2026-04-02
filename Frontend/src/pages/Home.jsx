import { useState, useEffect, useRef } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useLang } from '../context/LangContext'
import { useCart } from '../context/CartContext'
import { useCategories } from '../context/CategoryContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

// Categories are now dynamic from CategoryContext
const PISTACHIO = '#67c728'
const PISTACHIO_DARK = '#4e9b1e'

const PERKS = [
  { icon: 'local_shipping', en: '24–48h Delivery', it: 'Consegna 24–48h', sub_en: 'Fast & tracked shipping',   sub_it: 'Spedizione rapida e tracciata' },
  { icon: 'replay',         en: '14-Day Returns',  it: 'Resi 14 Giorni',  sub_en: 'No questions asked',        sub_it: 'Senza domande' },
  { icon: 'support_agent',  en: '24/7 Support',    it: 'Supporto 24/7',   sub_en: 'Always here for you',       sub_it: 'Sempre disponibili' },
]

const staggerContainer = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.15 } }
}
const fadeUp = {
  hidden: { opacity: 0, y: 30 },
  show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } }
}

const SkeletonCard = () => (
  <div className="bg-white rounded-2xl overflow-hidden border border-slate-100 flex flex-col animate-pulse">
    <div className="bg-slate-100 aspect-square" />
    <div className="p-5 space-y-3">
      <div className="h-3 bg-slate-100 rounded w-1/3" />
      <div className="h-4 bg-slate-100 rounded w-3/4" />
      <div className="h-3 bg-slate-100 rounded w-full" />
      <div className="h-3 bg-slate-100 rounded w-2/3" />
    </div>
  </div>
)

const ProductCard = ({ p, size = 'md', lang, navigate, quantities, setQuantities, addedId, handleAdd, categories }) => {
  const disc = p.discountPercentage > 0
  const final = disc ? (p.price * (1 - p.discountPercentage / 100)).toFixed(2) : p.price.toFixed(2)
  const isAdded = addedId === p._id
  const handleImageClick = (e) => {
    if (e.button === 0) navigate(`/products/${p._id || p.id}`)
  }
  const handleTitleClick = (e) => {
    if (e.button === 0) navigate(`/products/${p._id || p.id}`)
  }
  return (
    <motion.div variants={fadeUp}
      className="group bg-white rounded-2xl overflow-hidden border border-slate-100 hover:shadow-xl transition-all duration-300 flex flex-col relative cursor-default"
      style={{ borderColor: 'rgba(0,0,0,0.07)' }}
      onMouseEnter={e => e.currentTarget.style.borderColor = 'rgba(103, 199, 40, 0.3)'}
      onMouseLeave={e => e.currentTarget.style.borderColor = 'rgba(0,0,0,0.07)'}>

      <div className="relative bg-[#f4fbf1] aspect-square overflow-hidden cursor-pointer" onClick={handleImageClick}>
        <img src={p.imageUrl} alt={lang === 'it' ? p.nameIt : p.name}
          className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
        {disc && (
          <span className="absolute top-3 right-3 text-[9px] font-black px-2 py-0.5 rounded-full bg-red-500 text-white shadow-sm pointer-events-none">
            -{p.discountPercentage}%
          </span>
        )}
        {p.badge && (
          <span className="absolute top-3 left-3 text-[9px] font-black px-2 py-0.5 rounded-full bg-[#111] text-white shadow-sm pointer-events-none">
            {p.badge}
          </span>
        )}
      </div>
      <div className={`${size === 'lg' ? 'p-5' : 'p-4'} border-t border-slate-50 flex flex-col flex-grow`}>
        <p className="text-[9px] font-bold uppercase tracking-widest text-[#9ca3af] mb-1">
          {(() => {
            const cat = (categories || []).find(c => c.slug === p.category)
            return cat ? (lang === 'it' ? cat.nameIt : cat.nameEn) : (p.category || '').replace('-', ' & ')
          })()}
        </p>
        <h3 className={`font-bold ${size === 'lg' ? 'text-[15px]' : 'text-sm'} text-[#111] line-clamp-1 mb-1 cursor-pointer hover:text-[#67c728] transition-colors`} 
          style={{ fontFamily: 'Space Grotesk' }}
          onClick={handleTitleClick}>
          {lang === 'it' ? p.nameIt : p.name}
        </h3>
        {size === 'lg' && <p className="text-xs text-[#6b7280] line-clamp-2 flex-grow mb-4">{lang === 'it' ? p.descriptionIt : p.description}</p>}
        <div className="flex items-center justify-between mt-auto">
          <div>
            {disc && <p className="text-[10px] text-[#9ca3af] line-through leading-none mb-0.5">€{p.price.toFixed(2)}</p>}
            <p className={`font-bold ${size === 'lg' ? 'text-lg' : 'text-base'} leading-none`}
              style={{ color: disc ? '#ef4444' : '#111', fontFamily: 'Space Grotesk' }}>€{final}</p>
          </div>
          <div className="flex items-center gap-1">
            <div className="flex items-center rounded-lg border border-[#e5e7eb] overflow-hidden bg-[#fafafa]">
              <button onClick={(e) => { e.stopPropagation(); setQuantities(prev => ({ ...prev, [p._id]: Math.max(1, (prev[p._id] || 1) - 1) })) }}
                className="w-6 h-6 flex items-center justify-center text-[#6b7280] hover:bg-[#e5e7eb] transition-colors">
                <span className="material-symbols-outlined text-[13px]">remove</span>
              </button>
              <span className="w-6 text-center text-[10px] font-bold border-x border-[#e5e7eb]">{quantities[p._id] || 1}</span>
              <button onClick={(e) => { e.stopPropagation(); setQuantities(prev => ({ ...prev, [p._id]: Math.min(p.stock || 99, (prev[p._id] || 1) + 1) })) }}
                className="w-6 h-6 flex items-center justify-center text-[#6b7280] hover:bg-[#e5e7eb] transition-colors">
                <span className="material-symbols-outlined text-[13px]">add</span>
              </button>
            </div>
            <button onClick={(e) => { e.stopPropagation(); handleAdd(e, p) }}
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-all active:scale-90 text-white shadow-sm hover:shadow-md"
              style={{ background: isAdded ? '#10b981' : PISTACHIO }}
              title={lang === 'it' ? 'Aggiungi al carrello' : 'Add to cart'}>
              <span className="material-symbols-outlined text-[15px]">{isAdded ? 'check' : 'add_shopping_cart'}</span>
            </button>
          </div>
        </div>
      </div>
    </motion.div>
  )
}

const ProductCarousel = ({ title, sub, products, loading, size, lang, navigate, quantities, setQuantities, addedId, handleAdd, categories, onSeeAll }) => {
  const scrollRef = useRef(null)
  const [showLeft, setShowLeft] = useState(false)
  const [showRight, setShowRight] = useState(true)

  const checkScroll = () => {
    if (!scrollRef.current) return
    const { scrollLeft, scrollWidth, clientWidth } = scrollRef.current
    setShowLeft(scrollLeft > 20)
    setShowRight(scrollLeft < scrollWidth - clientWidth - 20)
  }

  const scroll = (dir) => {
    if (!scrollRef.current) return
    const amount = scrollRef.current.clientWidth * 0.8
    scrollRef.current.scrollBy({ left: dir === 'left' ? -amount : amount, behavior: 'smooth' })
  }

  useEffect(() => {
    const el = scrollRef.current
    if (el) {
      el.addEventListener('scroll', checkScroll)
      checkScroll()
      // Re-check after images load
      setTimeout(checkScroll, 1000)
    }
    return () => el?.removeEventListener('scroll', checkScroll)
  }, [products, loading])

  return (
    <section className="py-24 overflow-hidden relative">
      <div className="max-w-[1440px] mx-auto px-6">
        <div className="flex items-end justify-between mb-12 relative z-10">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] mb-3" style={{ color: PISTACHIO_DARK }}>{sub}</p>
            <h2 className="text-4xl font-bold text-[#111] tracking-tight" style={{ fontFamily: 'Space Grotesk' }}>{title}</h2>
          </div>
          <div className="flex items-center gap-3">
            <button onClick={onSeeAll} className="btn-ghost hidden sm:flex mr-4">
              {lang === 'it' ? 'Vedi tutti' : 'View all'}
            </button>
            <div className="flex gap-2">
              <button 
                onClick={() => scroll('left')}
                disabled={!showLeft}
                className={`w-12 h-12 rounded-full border border-slate-200 flex items-center justify-center transition-all bg-white shadow-sm ${!showLeft ? 'opacity-30 cursor-not-allowed' : 'hover:border-[#67c728] hover:text-[#67c728] active:scale-95 hover:shadow-md'}`}
              >
                <span className="material-symbols-outlined">arrow_back</span>
              </button>
              <button 
                onClick={() => scroll('right')}
                disabled={!showRight}
                className={`w-12 h-12 rounded-full border border-slate-200 flex items-center justify-center transition-all bg-white shadow-sm ${!showRight ? 'opacity-30 cursor-not-allowed' : 'hover:border-[#67c728] hover:text-[#67c728] active:scale-95 hover:shadow-md'}`}
              >
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
            </div>
          </div>
        </div>
        
        <div 
          ref={scrollRef}
          className="flex gap-6 overflow-x-auto no-scrollbar pb-8 -mx-6 px-6 snap-x snap-mandatory"
          style={{ scrollbarWidth: 'none' }}
        >
          {loading ? (
            Array(4).fill(0).map((_, i) => (
              <div key={i} className="min-w-[280px] md:min-w-[320px] lg:min-w-[350px] snap-start">
                <SkeletonCard />
              </div>
            ))
          ) : products.length > 0 ? (
            products.map(p => (
              <div key={p._id} className={`${size === 'lg' ? 'min-w-[300px] md:min-w-[380px] lg:min-w-[420px]' : 'min-w-[250px] md:min-w-[280px] lg:min-w-[310px]'} snap-start`}>
                <ProductCard 
                  p={p} size={size} lang={lang} navigate={navigate} quantities={quantities} 
                  setQuantities={setQuantities} addedId={addedId} handleAdd={handleAdd} categories={categories} 
                />
              </div>
            ))
          ) : (
            <div className="w-full flex flex-col items-center justify-center py-20 text-slate-400 bg-white/50 rounded-3xl border border-dashed border-slate-200 mx-auto max-w-lg">
               <span className="material-symbols-outlined text-4xl mb-3">inventory_2</span>
               <p className="text-sm font-medium">{lang === 'it' ? 'Nessun prodotto trovato' : 'No products found'}</p>
            </div>
          )}
        </div>
      </div>
    </section>
  )
}

export default function Home() {
  const { lang } = useLang()
  const { addToCart } = useCart()
  const { categories } = useCategories()
  const navigate = useNavigate()
  const [heroProducts, setHeroProducts] = useState([])
  const [topPicks, setTopPicks] = useState([])
  const [latestArrivals, setLatestArrivals] = useState([])
  const [totalProducts, setTotalProducts] = useState(0)
  const [loading, setLoading] = useState(true)
  const [addedId, setAddedId] = useState(null)
  const [quantities, setQuantities] = useState({})

  useEffect(() => {
    let active = true
    const controller = new AbortController()
    
    const fetchAllData = async () => {
      try {
        const [heroRes, topRes, latestRes] = await Promise.all([
          fetch('/api/products/featured', { signal: controller.signal }),
          fetch('/api/products/top-picks', { signal: controller.signal }),
          fetch('/api/products/latest-arrivals', { signal: controller.signal })
        ])

        const results = await Promise.all([
          heroRes.ok ? heroRes.json() : { products: [], totalProducts: 0 },
          topRes.ok ? topRes.json() : { products: [] },
          latestRes.ok ? latestRes.json() : { products: [] }
        ])

        if (active) {
          setHeroProducts(results[0].products || [])
          setTotalProducts(results[0].totalProducts || 0)
          setTopPicks(results[1].products || [])
          setLatestArrivals(results[2].products || [])
          setLoading(false)
        }
      } catch (err) {
        if (err.name !== 'AbortError' && active) {
          console.error('Home data fetch error:', err)
          setLoading(false)
        }
      }
    }

    fetchAllData()
    return () => {
      active = false
      controller.abort()
    }
  }, [])

  const handleAdd = (ev, p) => {
    ev.stopPropagation()
    const q = quantities[p._id] || 1
    addToCart({ id: p._id, name: lang === 'it' ? p.nameIt : p.name, price: p.price, imageUrl: p.imageUrl, discountPercentage: p.discountPercentage, qty: q })
    setAddedId(p._id)
    setTimeout(() => setAddedId(null), 1500)
  }



  return (
    <div className="bg-[#fafafa] text-[#111] overflow-x-hidden">
      <Navbar />
      <main className="pt-[52px]">

        {/* ── HERO ── */}
        <section className="relative min-h-[94vh] flex items-center overflow-hidden bg-white">
          {/* Grid overlay */}
          <div className="absolute inset-0 pointer-events-none grid-pattern opacity-60" />
          
          {/* Pistachio soft glows */}
          <motion.div animate={{ scale: [1, 1.05, 1], rotate: [0, 5, 0] }} transition={{ duration: 15, repeat: Infinity, ease: 'linear' }}
            className="absolute top-0 right-1/4 w-[700px] h-[700px] rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(103, 199, 40, 0.08) 0%, transparent 70%)' }} />
          <motion.div animate={{ scale: [1, 1.1, 1], rotate: [0, -5, 0] }} transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
            className="absolute bottom-10 left-10 w-[600px] h-[600px] rounded-full pointer-events-none"
            style={{ background: 'radial-gradient(circle, rgba(78, 155, 30, 0.05) 0%, transparent 70%)' }} />

          <div className="max-w-[1440px] mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-20 relative z-10">
            {/* Left */}
            <motion.div variants={staggerContainer} initial="hidden" animate="show" className="max-w-xl">
              <motion.div variants={fadeUp} className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full mb-8 text-[10px] font-bold uppercase tracking-widest bg-white shadow-sm border"
                style={{ borderColor: 'rgba(103, 199, 40, 0.2)', color: PISTACHIO_DARK }}>
                <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: PISTACHIO }} />
                {lang === 'it' ? 'Nuovi Arrivi Ogni Settimana' : 'New Arrivals Every Week'}
              </motion.div>
              <motion.h1 variants={fadeUp} className="font-bold tracking-tighter leading-[1.05] mb-6 text-[#111]"
                style={{ fontFamily: 'Space Grotesk', fontSize: 'clamp(3.5rem, 6vw, 6rem)' }}>
                {lang === 'it'
                  ? <>La <span className="brand-gradient-text">Nuova Era</span><br />della Tech.</>
                  : <>The <span className="brand-gradient-text">New Era</span><br />of Tech.</>}
              </motion.h1>
              <motion.p variants={fadeUp} className="text-[#6b7280] max-w-md mb-10 leading-relaxed text-base md:text-lg">
                {lang === 'it'
                  ? 'Audio, telefonia, wearable, tablet e molto altro. I migliori brand, design premium, consegna rapida.'
                  : 'Audio, phones, wearables, tablets and more. Top brands, premium design, fast delivery.'}
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
                <button onClick={() => navigate('/products')} className="btn-primary py-4 px-8 text-[15px]">
                  {lang === 'it' ? 'Acquista Ora' : 'Shop Now'}
                  <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                </button>
                <button onClick={() => navigate('/products?discount=1')} className="btn-ghost py-4 px-8 text-[15px]">
                  {lang === 'it' ? 'Vedi Offerte' : 'View Deals'}
                </button>
              </motion.div>

              {/* Stats */}
              <motion.div variants={fadeUp} className="flex gap-10 mt-16 pt-8 border-t border-[#e5e7eb]">
                {[
                  { val: totalProducts > 0 ? `${totalProducts}+` : '0', label: lang === 'it' ? 'Prodotti' : 'Products' },
                  { val: categories.length.toString(), label: lang === 'it' ? 'Categorie' : 'Categories' },
                  { val: '48h', label: lang === 'it' ? 'Consegna Rapida' : 'Fast Delivery' },
                ].map((s, i) => (
                  <div key={i}>
                    <p className="text-3xl font-bold tracking-tight text-[#111]" style={{ fontFamily: 'Space Grotesk' }}>{s.val}</p>
                    <p className="text-[10px] uppercase tracking-widest text-[#6b7280] mt-1">{s.label}</p>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right — floating product cards */}
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.2 }}
               className="hidden lg:flex justify-end relative">
               <div className="w-[450px] relative">
                 {/* Decorative background shape */}
                 <div className="absolute inset-0 bg-[#f4fbf1] rounded-[40px] rotate-3 transform origin-bottom-right opacity-80 border" style={{ borderColor: 'rgba(103,199,40,0.1)' }} />
                 {loading ? (
                   <div className="relative z-10 p-6 bg-white rounded-[32px] shadow-2xl border border-slate-100 min-h-[400px] flex items-center justify-center">
                     <div className="w-10 h-10 border-4 rounded-full border-t-transparent animate-spin" style={{ borderColor: PISTACHIO, borderTopColor: 'transparent' }} />
                   </div>
                 ) : (
                   <div className="relative z-10 flex flex-col gap-4">
                     {heroProducts.slice(0, 3).map((p, i) => {
                       const disc = p.discountPercentage > 0
                       const final = disc ? (p.price * (1 - p.discountPercentage / 100)).toFixed(2) : p.price.toFixed(2)
                       const handleClick = () => navigate(`/products/${p._id || p.id}`)
                       return (
                         <motion.div key={p._id}
                           initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.4 + i * 0.1 }}
                           onClick={handleClick}
                           className="group flex items-center gap-5 rounded-2xl p-4 bg-white shadow-card hover:-translate-y-1 hover:shadow-hover transition-all duration-300 border border-slate-50 relative cursor-pointer">
                           <div className="w-20 h-20 rounded-xl flex-shrink-0 overflow-hidden bg-[#fafafa] relative">
                             <img src={p.imageUrl} alt={lang === 'it' ? p.nameIt : p.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" />
                           </div>
                           <div className="flex-1 min-w-0">
                             <p className="text-[9px] font-bold uppercase tracking-widest text-[#9ca3af] mb-1">{p.category.replace('-', ' & ')}</p>
                             <p className="font-bold text-[15px] text-[#111] truncate" style={{ fontFamily: 'Space Grotesk' }}>{lang === 'it' ? p.nameIt : p.name}</p>
                           </div>
                           <div className="text-right flex-shrink-0">
                             {disc && <p className="text-[10px] text-[#9ca3af] line-through mb-0.5">€{p.price.toFixed(2)}</p>}
                             <p className="font-bold text-[15px]" style={{ color: disc ? '#ef4444' : PISTACHIO_DARK }}>€{final}</p>
                           </div>
                         </motion.div>
                       )
                     })}
                   </div>
                 )}
               </div>
            </motion.div>
          </div>
        </section>

        {/* ── PERKS BAR ── */}
        <div className="bg-white border-y border-[#e5e7eb]">
          <div className="max-w-[1440px] mx-auto px-6 py-6 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#e5e7eb]">
            {PERKS.map((p, i) => (
              <div key={i} className={`flex items-center gap-4 py-4 md:py-0 px-2 md:px-8 ${i === 0 ? 'md:pl-0' : i === 2 ? 'md:pr-0' : ''}`}>
                <div className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0 shadow-sm"
                  style={{ background: '#f4fbf1', border: `1px solid rgba(103,199,40,0.15)` }}>
                  <span className="material-symbols-outlined text-[24px]" style={{ color: PISTACHIO }}>{p.icon}</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-[#111]" style={{ fontFamily: 'Space Grotesk' }}>{lang === 'it' ? p.it : p.en}</p>
                  <p className="text-xs text-[#6b7280]">{lang === 'it' ? p.sub_it : p.sub_en}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* ── TOP PICKS CAROUSEL ── */}
        <ProductCarousel 
          title={lang === 'it' ? 'Scelti Per Te' : 'Top Picks'}
          sub={lang === 'it' ? 'In Evidenza' : 'Featured'}
          products={topPicks}
          loading={loading}
          size="lg"
          lang={lang}
          navigate={navigate}
          quantities={quantities}
          setQuantities={setQuantities}
          addedId={addedId}
          handleAdd={handleAdd}
          categories={categories}
          onSeeAll={() => navigate('/products')}
        />

        {/* ── CATEGORIES ── */}
        <section className="py-24 bg-white">
          <div className="max-w-[1440px] mx-auto px-6">
            <div className="text-center mb-14">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] mb-3" style={{ color: PISTACHIO_DARK }}>
                {lang === 'it' ? 'Esplora' : 'Browse'}
              </p>
              <h2 className="text-4xl font-bold text-[#111] tracking-tight" style={{ fontFamily: 'Space Grotesk' }}>
                {lang === 'it' ? 'Per Categoria' : 'By Category'}
              </h2>
            </div>
            <motion.div variants={staggerContainer} initial="hidden" whileInView="show" viewport={{ once: true }}
              className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
              {categories.map(c => (
                <motion.button variants={fadeUp} key={c.slug} onClick={() => navigate(`/products?cat=${c.slug}`)}
                  className="group flex flex-col items-center justify-center gap-4 py-8 px-4 rounded-[24px] border border-slate-100 bg-[#fafafa] hover:bg-white hover:shadow-card transition-all duration-300"
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(103,199,40,0.3)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#f1f5f9'; }}>
                  <div className="w-14 h-14 rounded-2xl flex items-center justify-center transition-all bg-white shadow-sm border border-slate-50 group-hover:scale-110">
                    <span className="material-symbols-outlined text-[28px] transition-colors" style={{ color: PISTACHIO_DARK }}>{c.icon}</span>
                  </div>
                  <span className="text-xs font-bold uppercase tracking-widest text-[#111] transition-colors text-center">
                    {lang === 'it' ? c.nameIt : c.nameEn}
                  </span>
                </motion.button>
              ))}
            </motion.div>
          </div>
        </section>

        {/* ── LATEST ARRIVALS CAROUSEL ── */}
        <ProductCarousel 
          title={lang === 'it' ? 'Ultimi Arrivi' : 'Latest Arrivals'}
          sub={lang === 'it' ? 'Novità' : 'New In'}
          products={latestArrivals}
          loading={loading}
          size="sm"
          lang={lang}
          navigate={navigate}
          quantities={quantities}
          setQuantities={setQuantities}
          addedId={addedId}
          handleAdd={handleAdd}
          categories={categories}
          onSeeAll={() => navigate('/products')}
        />

        {/* ── CTA BANNER ── */}
        <section className="py-24 relative overflow-hidden bg-white">
          <div className="absolute inset-0 pointer-events-none dot-pattern opacity-60" />
          <div className="max-w-[1000px] mx-auto px-6 relative z-10 text-center">
            <div className="w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-8 shadow-brand"
              style={{ background: 'linear-gradient(135deg, #8ad955 0%, #67c728 100%)' }}>
              <span className="material-symbols-outlined text-[32px] text-white">electric_bolt</span>
            </div>
            <h2 className="text-5xl font-bold text-[#111] tracking-tight mb-6" style={{ fontFamily: 'Space Grotesk' }}>
              {lang === 'it' ? 'Pronto a fare il salto?' : 'Ready to upgrade?'}
            </h2>
            <p className="text-lg text-[#6b7280] mb-10 max-w-xl mx-auto">
              {lang === 'it'
                ? 'Unisciti a migliaia di professionisti. Spedizione rapida e supporto premium incluso in ogni ordine.'
                : 'Join thousands of professionals. Fast shipping and premium support included with every order.'}
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <button onClick={() => navigate('/products')} className="btn-primary py-4 px-10 text-[15px]">
                {lang === 'it' ? 'Esplora il Catalogo' : 'Explore Catalog'}
              </button>
              <button onClick={() => navigate('/register')} className="btn-ghost py-4 px-10 text-[15px]">
                {lang === 'it' ? 'Crea Account' : 'Create Account'}
              </button>
            </div>
          </div>
        </section>

      </main>
      <Footer />
    </div>
  )
}
