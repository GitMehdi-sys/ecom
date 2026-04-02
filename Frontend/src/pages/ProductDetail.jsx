import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { useLang } from '../context/LangContext'
import { useCart } from '../context/CartContext'
import { useCategories } from '../context/CategoryContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'

import { colorName, isLightColor, COLOR_MAP } from '../utils/colors'

export default function ProductDetail() {
  const { id } = useParams()
  const { lang } = useLang()
  const { addToCart } = useCart()
  const { categories } = useCategories()
  const navigate = useNavigate()

  const [product, setProduct] = useState(null)
  const [loading, setLoading] = useState(true)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const [selectedColor, setSelectedColor] = useState(null)
  const [colorError, setColorError] = useState(false)
  const [activeTab, setActiveTab] = useState('specs')
  const [activeMedia, setActiveMedia] = useState(0)
  const [suggested, setSuggested] = useState([])
  const [addedSugId, setAddedSugId] = useState(null)
  const [sugQty, setSugQty] = useState({})

  useEffect(() => {
    const controller = new AbortController()
    const timer = setTimeout(() => controller.abort(), 8000)
    setLoading(true)
    setProduct(null)
    setSuggested([])
    setActiveMedia(0)
    setSelectedColor(null)
    setColorError(false)
    window.scrollTo(0, 0)

    fetch(`/api/products/${id}`, { signal: controller.signal })
      .then(r => r.json())
      .then(data => {
        const p = data.product
        setProduct(p)
        setLoading(false)
        if (p?.suggestedProducts?.length) {
          setSuggested(p.suggestedProducts.filter(Boolean).slice(0, 4))
        } else if (p?.category) {
          // Fallback for products without explicit suggestions
          fetch(`/api/products?cat=${p.category}`, { signal: controller.signal })
            .then(r => r.json())
            .then(d => {
              const others = (d.products || []).filter(x => x._id !== p._id)
              setSuggested(others.slice(0, 4))
            })
            .catch(() => {})
        }
      })
      .catch(() => setLoading(false))
      .finally(() => clearTimeout(timer))

    return () => controller.abort()
  }, [id])

  if (loading) return (
    <div className="min-h-screen bg-white flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-[#e5e7eb] border-t-[#67c728] rounded-full animate-spin" />
    </div>
  )

  if (!product) return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4">
      <span className="material-symbols-outlined text-[#d1d5db] text-6xl">error_outline</span>
      <h2 className="text-2xl font-bold text-[#111111]" style={{ fontFamily: 'Space Grotesk' }}>
        {lang === 'it' ? 'Prodotto non trovato' : 'Product not found'}
      </h2>
      <button onClick={() => navigate('/products')} className="btn-primary">
        {lang === 'it' ? 'Torna al Negozio' : 'Back to Shop'}
      </button>
    </div>
  )

  const productName = lang === 'it' ? product.nameIt : product.name
  const productDesc = lang === 'it' ? product.descriptionIt : product.description
  const isDiscounted = product.discountPercentage > 0
  const finalPrice = isDiscounted
    ? (product.price * (1 - product.discountPercentage / 100)).toFixed(2)
    : product.price.toFixed(2)

  const galleryImages = product.images?.filter(Boolean) || []
  const allImages = [product.imageUrl, ...galleryImages]
  const hasVideo = !!product.videoUrl

  const getEmbedUrl = (url) => {
    if (!url) return ''
    const ytFull = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]+)/)
    if (ytFull) return `https://www.youtube.com/embed/${ytFull[1]}?rel=0`
    const vm = url.match(/vimeo\.com\/(\d+)/)
    if (vm) return `https://player.vimeo.com/video/${vm[1]}`
    return null
  }
  const isLocalVideo = (url) => url && !url.match(/youtube|youtu\.be|vimeo/)

  const handleAddToCart = () => {
    const hasColors = product.colors?.length > 0
    if (hasColors && !selectedColor) {
      setColorError(true)
      setTimeout(() => setColorError(false), 2000)
      return false
    }
    addToCart({
      id: product._id,
      name: productName,
      price: product.price,
      imageUrl: product.imageUrl,
      discountPercentage: product.discountPercentage,
      qty,
      ...(selectedColor && { color: selectedColor }),
    })
    setAdded(true)
    setTimeout(() => setAdded(false), 2000)
    return true
  }

  const handleAddSuggested = (e, p) => {
    e.stopPropagation()
    e.preventDefault()
    const productId = p?._id || p?.id
    if (!productId) return
    
    // Force user to choose a color on the details page if colors exist
    if (p.colors?.length > 0) {
      navigate(`/products/${productId}`)
      return
    }

    const q = sugQty[productId] || 1
    addToCart({ id: productId, name: lang === 'it' ? p.nameIt : p.name, price: p.price, imageUrl: p.imageUrl, discountPercentage: p.discountPercentage, qty: q })
    setAddedSugId(productId)
    setTimeout(() => setAddedSugId(null), 1500)
  }

  const totalMedia = allImages.length + (hasVideo ? 1 : 0)
  const activeIndex = activeMedia === 'video' ? allImages.length : activeMedia

  const goPrev = () => {
    if (totalMedia <= 1) return
    if (activeMedia === 'video') setActiveMedia(allImages.length - 1)
    else setActiveMedia(activeMedia === 0 ? (hasVideo ? 'video' : allImages.length - 1) : activeMedia - 1)
  }

  const goNext = () => {
    if (totalMedia <= 1) return
    if (activeMedia === 'video') setActiveMedia(0)
    else {
      const next = activeMedia + 1
      setActiveMedia(next >= allImages.length ? (hasVideo ? 'video' : 0) : next)
    }
  }

  const TABS = [
    { key: 'specs',    label: lang === 'it' ? 'Specifiche' : 'Specs' },
    { key: 'shipping', label: lang === 'it' ? 'Spedizione' : 'Shipping' },
    { key: 'warranty', label: lang === 'it' ? 'Garanzia' : 'Warranty' },
  ]

  return (
    <div className="bg-white text-[#111111] min-h-screen">
      <Navbar />
      <main className="max-w-[1440px] mx-auto px-6 pt-24 pb-20">

        {/* Breadcrumb */}
        <nav className="flex items-center gap-2 mb-8 text-[11px] font-bold uppercase tracking-widest text-[#9ca3af]">
          <button onClick={() => navigate('/')} className="hover:text-[#67c728] transition-colors">
            {lang === 'it' ? 'Home' : 'Home'}
          </button>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <button onClick={() => navigate('/products')} className="hover:text-[#67c728] transition-colors">
            {lang === 'it' ? 'Prodotti' : 'Products'}
          </button>
          <span className="material-symbols-outlined text-[14px]">chevron_right</span>
          <span className="text-[#67c728] truncate max-w-[200px]">{productName}</span>
        </nav>

        {/* ── PRODUCT HERO ── */}
        <section className="grid grid-cols-1 lg:grid-cols-2 gap-12 mb-16 animate-fade-up">

          {/* Left — media */}
          <div>
            {/* Main viewer */}
            <div className="relative rounded-2xl overflow-hidden border border-[#e5e7eb] bg-white" style={{ aspectRatio: '1/1' }}>
              {activeMedia === 'video' ? (
                isLocalVideo(product.videoUrl) ? (
                  <video key={product.videoUrl} controls className="absolute inset-0 w-full h-full object-contain bg-black" preload="metadata">
                    <source src={product.videoUrl} />
                  </video>
                ) : (
                  <iframe src={getEmbedUrl(product.videoUrl)} className="absolute inset-0 w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen title={productName} />
                )
              ) : (
                <img
                  src={allImages[activeMedia] || product.imageUrl}
                  alt={productName}
                  className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 hover:scale-105"
                />
              )}

              {/* Badges */}
              {isDiscounted && (
                <span className="absolute top-4 left-4 text-[10px] font-black px-2.5 py-1 rounded-full bg-red-500 text-white">
                  -{product.discountPercentage}%
                </span>
              )}
              {product.badge && (
                <span className="absolute top-4 right-4 text-[10px] font-black px-2.5 py-1 rounded-full bg-[#111111] text-white">
                  {product.badge}
                </span>
              )}

              {/* Prev / Next arrows */}
              {totalMedia > 1 && (
                <>
                  <button onClick={goPrev}
                    className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-[#e5e7eb] shadow flex items-center justify-center hover:bg-white hover:border-[#67c728]/40 transition-all active:scale-90 z-10">
                    <span className="material-symbols-outlined text-[20px] text-[#111111]">chevron_left</span>
                  </button>
                  <button onClick={goNext}
                    className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 border border-[#e5e7eb] shadow flex items-center justify-center hover:bg-white hover:border-[#67c728]/40 transition-all active:scale-90 z-10">
                    <span className="material-symbols-outlined text-[20px] text-[#111111]">chevron_right</span>
                  </button>
                  {/* Dot indicators */}
                  <div className="absolute bottom-14 left-1/2 -translate-x-1/2 flex items-center gap-1.5 z-10">
                    {Array.from({ length: totalMedia }).map((_, i) => (
                      <button key={i}
                        onClick={() => setActiveMedia(i === allImages.length ? 'video' : i)}
                        className={`rounded-full transition-all ${
                          activeIndex === i
                            ? 'w-4 h-1.5 bg-[#67c728]'
                            : 'w-1.5 h-1.5 bg-white/60 hover:bg-white'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}

              {/* Stock pill */}
              <div className="absolute bottom-4 left-4 flex items-center gap-2 px-3 py-1.5 rounded-full bg-white border border-[#e5e7eb] shadow-sm">
                <span className={`w-2 h-2 rounded-full ${product.stock > 0 ? 'bg-emerald-500 animate-pulse' : 'bg-red-500'}`} />
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#111111]">
                  {product.stock > 0
                    ? (lang === 'it' ? `${product.stock} disponibili` : `${product.stock} in stock`)
                    : (lang === 'it' ? 'Esaurito' : 'Out of Stock')}
                </span>
              </div>
            </div>

            {/* Thumbnails */}
            {(allImages.length > 1 || hasVideo) && (
              <div className="flex gap-2 mt-3 overflow-x-auto pb-1">
                {allImages.map((src, i) => (
                  <button key={i} onClick={() => setActiveMedia(i)}
                    className={`relative flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                      activeMedia === i
                        ? 'border-[#67c728] shadow-[0_0_0_3px_rgba(103, 199, 40,0.15)]'
                        : 'border-[#e5e7eb] hover:border-[#67c728]/50'
                    } bg-white`}>
                    <img src={src} alt={`view ${i + 1}`} className="absolute inset-0 w-full h-full object-cover" />
                  </button>
                ))}
                {hasVideo && (
                  <button onClick={() => setActiveMedia('video')}
                    className={`flex-shrink-0 w-20 h-20 rounded-xl border-2 transition-all flex flex-col items-center justify-center gap-1 ${
                      activeMedia === 'video'
                        ? 'border-[#67c728] shadow-[0_0_0_3px_rgba(103, 199, 40,0.15)] bg-[#f4fbf1]'
                        : 'border-[#e5e7eb] hover:border-[#67c728]/50 bg-[#f5f5f5]'
                    }`}>
                    <svg width="18" height="18" viewBox="0 0 24 24" fill={activeMedia === 'video' ? '#67c728' : '#9ca3af'}><polygon points="5 3 19 12 5 21 5 3"/></svg>
                    <span className="text-[9px] font-bold uppercase tracking-widest" style={{ color: activeMedia === 'video' ? '#67c728' : '#9ca3af' }}>Video</span>
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Right — info */}
          <div className="flex flex-col">
            <span className="chip chip-blue mb-4 self-start capitalize">
              {(product.category || '').replace('-', ' & ')}
            </span>
            <h1 className="text-3xl lg:text-4xl font-bold tracking-tight text-[#111111] mb-4 leading-tight" style={{ fontFamily: 'Space Grotesk' }}>
              {productName}
            </h1>
            <p className="text-[#6b7280] text-base mb-6 leading-relaxed">{productDesc}</p>

            {/* Price */}
            <div className="flex items-end gap-3 mb-6 pb-6 border-b border-[#e5e7eb]">
              {isDiscounted ? (
                <>
                  <span className="text-xl font-bold text-[#9ca3af] line-through" style={{ fontFamily: 'Space Grotesk' }}>€{product.price.toFixed(2)}</span>
                  <span className="text-4xl font-bold text-red-500" style={{ fontFamily: 'Space Grotesk' }}>€{finalPrice}</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#9ca3af] mb-1">
                    {lang === 'it' ? 'IVA escl.' : 'excl. VAT'}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-4xl font-bold text-[#111111]" style={{ fontFamily: 'Space Grotesk' }}>€{finalPrice}</span>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#9ca3af] mb-1">
                    {lang === 'it' ? 'IVA escl.' : 'excl. VAT'}
                  </span>
                </>
              )}
            </div>

            {product.stock > 0 ? (
              <>
                {/* Color picker */}
                {product.colors?.length > 0 && (
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-3">
                      <span className="text-[10px] font-bold uppercase tracking-widest text-[#6b7280]">
                        {lang === 'it' ? 'Colore' : 'Color'}
                      </span>
                      {selectedColor && (
                        <span className="flex items-center gap-1.5 text-[11px] font-bold text-[#111111]">
                          <span className="w-3 h-3 rounded-full border border-[#e5e7eb]" style={{ background: selectedColor }} />
                          {colorName(selectedColor, lang)}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-2.5">
                      {product.colors.map(color => {
                        const active = selectedColor === color
                        const light = isLightColor(color)
                        return (
                          <button
                            key={color}
                            type="button"
                            title={colorName(color, lang)}
                            onClick={() => { setSelectedColor(color); setColorError(false) }}
                            className={`relative w-9 h-9 rounded-full transition-all duration-200 active:scale-90 ${
                              active
                                ? 'scale-110 shadow-lg ring-2 ring-offset-2 ring-[#67c728]'
                                : `hover:scale-105 shadow-sm ${light ? 'border border-[#e5e7eb]' : ''}`
                            }`}
                            style={{ background: color }}
                          >
                            {active && (
                              <span className="absolute inset-0 flex items-center justify-center">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none"
                                  stroke={light ? '#111111' : '#ffffff'}
                                  strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                                  <polyline points="20 6 9 17 4 12" />
                                </svg>
                              </span>
                            )}
                          </button>
                        )
                      })}
                    </div>
                    {colorError && (
                      <p className="mt-2 text-[11px] font-bold text-red-500 flex items-center gap-1">
                        <span className="material-symbols-outlined text-[14px]">error</span>
                        {lang === 'it' ? 'Seleziona un colore prima di aggiungere al carrello.' : 'Please select a color before adding to cart.'}
                      </p>
                    )}
                  </div>
                )}

                {/* Qty */}
                <div className="flex items-center gap-4 mb-6">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#6b7280]">
                    {lang === 'it' ? 'Quantità' : 'Quantity'}
                  </span>
                  <div className="flex items-center rounded-lg border border-[#e5e7eb] overflow-hidden">
                    <button onClick={() => setQty(q => Math.max(1, q - 1))}
                      className="w-9 h-9 flex items-center justify-center text-[#6b7280] hover:bg-[#f5f5f5] transition-colors active:scale-95">
                      <span className="material-symbols-outlined text-[18px]">remove</span>
                    </button>
                    <span className="w-10 text-center font-bold text-sm border-x border-[#e5e7eb]">{qty}</span>
                    <button onClick={() => setQty(q => Math.min(product.stock, q + 1))}
                      className="w-9 h-9 flex items-center justify-center text-[#6b7280] hover:bg-[#f5f5f5] transition-colors active:scale-95">
                      <span className="material-symbols-outlined text-[18px]">add</span>
                    </button>
                  </div>
                </div>

                {/* Actions */}
                <div className="grid grid-cols-2 gap-3 mb-8">
                  <button onClick={() => { if (handleAddToCart()) navigate('/checkout') }} className="btn-primary justify-center">
                    <span className="material-symbols-outlined text-[16px]">bolt</span>
                    {lang === 'it' ? 'Acquista Ora' : 'Buy Now'}
                  </button>
                  <button onClick={handleAddToCart}
                    className={`flex items-center justify-center gap-2 py-3 px-4 rounded-lg font-bold text-[11px] tracking-widest uppercase transition-all active:scale-95 border ${
                      added
                        ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-600'
                        : 'bg-white border-[#e5e7eb] text-[#111111] hover:bg-[#f5f5f5]'
                    }`}>
                    <span className="material-symbols-outlined text-[16px]">{added ? 'check_circle' : 'add_shopping_cart'}</span>
                    {added ? (lang === 'it' ? 'Aggiunto!' : 'Added!') : (lang === 'it' ? 'Aggiungi' : 'Add to Cart')}
                  </button>
                </div>
              </>
            ) : (
              <div className="mb-8 p-4 rounded-xl flex items-center gap-3 bg-red-50 border border-red-100">
                <span className="material-symbols-outlined text-red-400 text-xl">event_busy</span>
                <p className="font-bold text-sm text-red-500">{lang === 'it' ? 'Prodotto Esaurito' : 'Out of Stock'}</p>
              </div>
            )}

            {/* Tabs */}
            <div className="border-t border-[#e5e7eb] pt-6">
              <div className="flex gap-1 mb-5 bg-[#f5f5f5] rounded-lg p-1">
                {TABS.map(tab => (
                  <button key={tab.key} onClick={() => setActiveTab(tab.key)}
                    className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-md transition-all ${
                      activeTab === tab.key
                        ? 'bg-white text-[#67c728] shadow-sm'
                        : 'text-[#6b7280] hover:text-[#111111]'
                    }`}>
                    {tab.label}
                  </button>
                ))}
              </div>

              {activeTab === 'specs' && (
                <div className="divide-y divide-[#f5f5f5]">
                  {[
                    { label: lang === 'it' ? 'Categoria' : 'Category', value: (() => {
                      const cat = categories?.find(c => c.slug === product.category)
                      return cat ? (lang === 'it' ? cat.nameIt : cat.nameEn) : (product.category || 'N/A')
                    })() },
                    { label: lang === 'it' ? 'Disponibilità' : 'Stock', value: `${product.stock} units` },
                    ...(product.specs || []).map(s => ({
                      label: lang === 'it' ? s.labelIt : s.labelEn,
                      value: lang === 'it' ? s.valueIt : s.valueEn
                    }))
                  ].map((s, i) => (
                    <div key={i} className="flex justify-between items-center py-2.5 text-sm">
                      <span className="text-[#6b7280]">{s.label}</span>
                      <span className="font-bold text-[#111111]">{s.value}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'shipping' && (
                <div className="space-y-3">
                  {[
                    { icon: 'local_shipping', text: lang === 'it' ? 'Spedizione standard 24–48h dal nostro hub' : 'Standard shipping 24–48h from our hub' },
                    { icon: 'public', text: lang === 'it' ? 'Spedizione globale disponibile' : 'Global express shipping available' },
                    { icon: 'replay', text: lang === 'it' ? 'Resi accettati entro 14 giorni' : 'Returns accepted within 14 days' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[#f5f5f5] border border-[#e5e7eb]">
                      <span className="material-symbols-outlined text-[#67c728] text-[20px]">{item.icon}</span>
                      <span className="text-sm text-[#374151]">{item.text}</span>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'warranty' && (
                <div className="space-y-3">
                  {[
                    { icon: 'verified_user', text: lang === 'it' ? 'Garanzia 6 mesi' : '6-month warranty' },
                    { icon: 'support_agent', text: lang === 'it' ? 'Supporto tecnico 24/7' : '24/7 technical support' },
                    { icon: 'build', text: lang === 'it' ? 'Riparazione o sostituzione garantita' : 'Guaranteed repair or replacement' },
                  ].map((item, i) => (
                    <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-[#f5f5f5] border border-[#e5e7eb]">
                      <span className="material-symbols-outlined text-[#67c728] text-[20px]">{item.icon}</span>
                      <span className="text-sm text-[#374151]">{item.text}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* ── YOU MAY ALSO LIKE ── */}
        {suggested.length > 0 && (
          <section className="border-t border-[#e5e7eb] pt-14">
            <div className="flex items-center justify-between mb-8">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#67c728] mb-1">
                  {lang === 'it' ? 'Correlati' : 'Related'}
                </p>
                <h2 className="text-2xl font-bold text-[#111111]" style={{ fontFamily: 'Space Grotesk' }}>
                  {lang === 'it' ? 'Potrebbe Interessarti' : 'You May Also Like'}
                </h2>
              </div>
              <button onClick={() => navigate(`/products?cat=${product.category}`)}
                className="group flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-widest text-[#6b7280] hover:text-[#67c728] transition-colors">
                {lang === 'it' ? 'Vedi tutti' : 'View all'}
                <span className="material-symbols-outlined text-[15px] group-hover:translate-x-0.5 transition-transform">arrow_forward</span>
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {suggested.map(p => {
                const productId = p?._id || p?.id
                const disc = p.discountPercentage > 0
                const final = disc ? (p.price * (1 - p.discountPercentage / 100)).toFixed(2) : p.price.toFixed(2)
                const isAdded = addedSugId === productId
                return (
                  <div key={productId}
                    className="group bg-white rounded-xl overflow-hidden border border-[#e5e7eb] hover:border-[#d1d5db] hover:shadow-md transition-all duration-300 flex flex-col cursor-pointer"
                    onClick={() => productId && navigate(`/products/${productId}`)}>

                    <div className="relative bg-white aspect-square overflow-hidden">
                      <img src={p.imageUrl} alt={lang === 'it' ? p.nameIt : p.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                      {disc && (
                        <span className="absolute top-3 right-3 text-[9px] font-black px-2 py-0.5 rounded-full bg-red-500 text-white">
                          -{p.discountPercentage}%
                        </span>
                      )}
                      {p.badge && (
                        <span className="absolute top-3 left-3 text-[9px] font-black px-2 py-0.5 rounded-full bg-[#111111] text-white">
                          {p.badge}
                        </span>
                      )}
                    </div>

                    <div className="p-4 flex flex-col flex-grow border-t border-[#f5f5f5]">
                      <p className="text-[9px] font-bold uppercase tracking-widest text-[#9ca3af] mb-1 capitalize">
                        {(p.category || '').replace('-', ' & ')}
                      </p>
                      <h5 className="font-bold text-sm text-[#111111] group-hover:text-[#67c728] transition-colors leading-tight mb-1 line-clamp-2" style={{ fontFamily: 'Space Grotesk' }}>
                        {lang === 'it' ? p.nameIt : p.name}
                      </h5>
                      <p className="text-[11px] text-[#6b7280] line-clamp-2 flex-grow mb-3 leading-relaxed">
                        {lang === 'it' ? p.descriptionIt : p.description}
                      </p>

                      <div className="pt-3 border-t border-[#f5f5f5] space-y-2">
                        <div className="flex items-center justify-between">
                          <div>
                            {disc && <p className="text-[10px] text-[#9ca3af] line-through">€{p.price.toFixed(2)}</p>}
                            <span className={`font-bold text-base ${disc ? 'text-red-500' : 'text-[#111111]'}`} style={{ fontFamily: 'Space Grotesk' }}>
                              €{final}
                            </span>
                          </div>
                          <button onClick={e => { e.stopPropagation(); productId && navigate(`/products/${productId}`) }}
                            className="px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-widest rounded-lg bg-[#f5f5f5] border border-[#e5e7eb] text-[#6b7280] hover:border-[#67c728]/40 hover:text-[#67c728] transition-all">
                            {lang === 'it' ? 'Dettagli' : 'Details'}
                          </button>
                        </div>
                        <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                          <div className="flex items-center rounded-lg border border-[#e5e7eb] overflow-hidden">
                            <button onClick={() => setSugQty(prev => ({ ...prev, [productId]: Math.max(1, (prev[productId] || 1) - 1) }))}
                              className="w-7 h-7 flex items-center justify-center text-[#6b7280] hover:bg-[#f5f5f5] transition-colors">
                              <span className="material-symbols-outlined text-[13px]">remove</span>
                            </button>
                            <span className="w-7 text-center text-[11px] font-bold border-x border-[#e5e7eb]">{sugQty[productId] || 1}</span>
                            <button onClick={() => setSugQty(prev => ({ ...prev, [productId]: Math.min(p.stock || 99, (prev[productId] || 1) + 1) }))}
                              className="w-7 h-7 flex items-center justify-center text-[#6b7280] hover:bg-[#f5f5f5] transition-colors">
                              <span className="material-symbols-outlined text-[13px]">add</span>
                            </button>
                          </div>
                          <button onClick={e => handleAddSuggested(e, p)}
                            className={`flex-1 py-2 text-[10px] font-bold uppercase tracking-widest rounded-lg transition-all active:scale-95 ${
                              isAdded
                                ? 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/25'
                                : 'bg-[#67c728] text-white hover:bg-[#4e9b1e]'
                            }`}>
                            {isAdded ? (lang === 'it' ? '✓ Aggiunto' : '✓ Added') : (lang === 'it' ? 'Acquista' : 'Buy')}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </section>
        )}
      </main>
      <Footer />
    </div>
  )
}
