import { useState, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { useAuth, secureFetch } from '../../context/AuthContext'
import { useLang } from '../../context/LangContext'
import { ManagerLayout, ConfirmModal } from './ManagerDashboard'
import { useCategories } from '../../context/CategoryContext'
import { COLOR_MAP, isLightColor } from '../../utils/colors'

const SPRING = '#6db33f'
const SPRING_DARK = '#4a7c2f'

const EMPTY = {
  category: '', name: '', nameIt: '', price: '', badge: '',
  imageUrl: '', images: [], videoUrl: '',
  description: '', descriptionIt: '', stock: 100, discountPercentage: 0, warrantyMonths: 0, featured: false,
  topPick: false, latestArrival: false,
  colors: [], suggestedProducts: [], specs: []
}

const inputCls = "w-full px-4 py-3 rounded-xl text-[#1b1c1c] text-[13px] placeholder-slate-300 focus:outline-none transition-all border border-[#ebebeb] focus:border-[#67c728] bg-[#fafbf9] focus:bg-white"

const getBadgeOptions = (lang) => [
  { val: '', label: lang === 'it' ? 'Nessuno' : 'None', style: { background: '#f3f4f6', color: '#9ca3af', border: '1.5px solid #e5e7eb' } },
  { val: 'NEW', label: 'NEW', style: { background: '#111', color: '#fff', border: '1.5px solid #111' } },
  { val: 'HOT', label: 'HOT', style: { background: '#111', color: '#fff', border: '1.5px solid #111' } },
  { val: 'SALE', label: 'SALE', style: { background: '#ef4444', color: '#fff', border: '1.5px solid #ef4444' } },
  { val: 'PRO', label: 'PRO', style: { background: '#111', color: '#fff', border: '1.5px solid #111' } },
  { val: 'LIMITED', label: 'LIMITED', style: { background: '#111', color: '#fff', border: '1.5px solid #111' } },
  { val: 'BUNDLE', label: 'BUNDLE', style: { background: '#111', color: '#fff', border: '1.5px solid #111' } },
  { val: 'FAST', label: 'FAST', style: { background: SPRING, color: '#fff', border: `1.5px solid ${SPRING}` } },
]

// ─── Form Section Wrapper ───────────────────────────────
function FormSection({ title, icon, children }) {
  return (
    <div className="space-y-4">
      <div className="flex items-center gap-2.5 pb-3" style={{ borderBottom: '1px solid #f0f0f0' }}>
        <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: `${SPRING}15` }}>
          <span className="material-symbols-outlined text-[14px]" style={{ color: SPRING, fontVariationSettings: "'FILL' 1" }}>{icon}</span>
        </div>
        <p className="text-[11px] font-black uppercase tracking-wider text-slate-500">{title}</p>
      </div>
      {children}
    </div>
  )
}

// ─── Upload Slot ────────────────────────────────────────
function UploadSlot({ src, isLoading, onClick, onRemove, label, small }) {
  return (
    <div className="relative">
      <div
        onClick={onClick}
        className={`relative rounded-xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-2 overflow-hidden ${small ? 'h-24' : 'h-40 w-full'}`}
        style={{
          borderColor: src ? `${SPRING}30` : '#e5e7eb',
          background: src ? `${SPRING}05` : '#fafbf9'
        }}
        onMouseEnter={e => { if (!src) e.currentTarget.style.borderColor = `${SPRING}60` }}
        onMouseLeave={e => { if (!src) e.currentTarget.style.borderColor = '#e5e7eb' }}
      >
        {src ? (
          <>
            <img src={src} alt="" className="absolute inset-0 w-full h-full object-contain p-2" />
            <div className="absolute inset-0 bg-white/80 opacity-0 hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1">
              <span className="material-symbols-outlined text-[20px]" style={{ color: SPRING }}>upload</span>
              {!small && <span className="text-[10px] font-bold uppercase tracking-wider" style={{ color: SPRING }}>Replace</span>}
            </div>
          </>
        ) : isLoading ? (
          <div className="w-5 h-5 border-2 rounded-full animate-spin" style={{ borderColor: `${SPRING}30`, borderTopColor: SPRING }} />
        ) : (
          <>
            <span className="material-symbols-outlined text-slate-300" style={{ fontSize: small ? '22px' : '30px' }}>image</span>
            {!small && <span className="text-[11px] text-slate-400 font-medium text-center px-4">{label}</span>}
          </>
        )}
      </div>
      {src && onRemove && (
        <button
          type="button"
          onClick={e => { e.stopPropagation(); onRemove() }}
          className="absolute -top-2 -right-2 w-5 h-5 bg-red-500 text-white rounded-full flex items-center justify-center text-[11px] hover:bg-red-600 transition-colors z-10 font-bold leading-none"
        >
          ×
        </button>
      )}
    </div>
  )
}

// ─── Reusable form component ─────────────────────────────
const ProductForm = ({ 
  form, setForm, onSubmit, onCancel, loading, editing,
  uploading, uploadingIdx, uploadError,
  mainFileRef, galleryFileRef, videoFileRef,
  handleMainImage, handleGalleryImage, handleVideoUpload, removeGalleryImage, lang,
  categories, openSuggestedModal, availableProducts, removeSuggestedProduct
}) => {
  const badges = getBadgeOptions(lang);
  const safeForm = { ...EMPTY, ...form }

  return (
    <form onSubmit={onSubmit} className="animate-in fade-in duration-500">
      <div className="space-y-8">
        <FormSection title={lang === 'it' ? 'Immagini & Media' : 'Images & Media'} icon="perm_media">
          <input ref={mainFileRef} type="file" accept="image/*" className="hidden"
            onChange={e => handleMainImage(e.target.files[0])} />
          <input ref={galleryFileRef} type="file" accept="image/*" className="hidden"
            onChange={e => {
              const idx = parseInt(galleryFileRef.current.dataset.idx)
              handleGalleryImage(e.target.files[0], idx)
              e.target.value = ''
            }} />
          <input ref={videoFileRef} type="file" accept="video/*" className="hidden"
            onChange={e => handleVideoUpload(e.target.files[0])} />

          <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-6">
            <div>
              <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                {lang === 'it' ? 'Immagine principale *' : 'Main image *'}
              </p>
              <UploadSlot
                src={safeForm.imageUrl}
                isLoading={uploading && uploadingIdx === null}
                onClick={() => mainFileRef.current.click()}
                label={lang === 'it' ? 'Clicca per caricare' : 'Click to upload'}
              />
              <div className="mt-4 space-y-2">
                <div className="px-3 py-2.5 rounded-lg" style={{ background: `${SPRING}08`, borderLeft: `3px solid ${SPRING}` }}>
                  <p className="text-[10px] font-bold text-slate-700">
                    {lang === 'it' 
                      ? '✅ Carica dalla galleria (consigliato)' 
                      : '✅ Upload from gallery (recommended)'}
                  </p>
                  <p className="text-[9px] text-slate-500 mt-1">
                    {lang === 'it' 
                      ? 'Nessun errore, gestito automaticamente' 
                      : 'No errors, automatically handled'}
                  </p>
                </div>
                <div>
                  <label className="text-[9px] text-slate-500 font-medium block mb-2">
                    {lang === 'it' ? 'O URL esterno (https://...):' : 'Or external URL (https://...):'}
                  </label>
                  <input
                    value={safeForm.imageUrl?.toString().startsWith('data:') ? '' : safeForm.imageUrl || ''}
                    onChange={e => setForm({ ...form, imageUrl: e.target.value })}
                    placeholder="https://example.com/image.jpg"
                    className={inputCls}
                  />
                </div>
              </div>
            </div>

            <div className="w-full md:w-48 space-y-4">
              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">
                  {lang === 'it' ? 'Galleria' : 'Gallery'}
                </p>
                <div className="grid grid-cols-4 md:grid-cols-2 gap-2">
                  {[0, 1, 2, 3].map(idx => (
                    <UploadSlot
                      key={idx}
                      src={form.images[idx] || ''}
                      isLoading={uploading && uploadingIdx === idx}
                      small
                      onClick={() => {
                        galleryFileRef.current.dataset.idx = idx
                        galleryFileRef.current.click()
                      }}
                      onRemove={form.images[idx] ? () => removeGalleryImage(idx) : null}
                    />
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">Video</p>
                <div
                  onClick={() => videoFileRef.current.click()}
                  className="h-24 rounded-xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center gap-1.5 overflow-hidden"
                  style={{
                    borderColor: form.videoUrl ? `${SPRING}30` : '#e5e7eb',
                    background: form.videoUrl ? `${SPRING}05` : '#fafbf9'
                  }}
                >
                  {uploading && uploadingIdx === 'video' ? (
                    <div className="w-5 h-5 border-2 rounded-full animate-spin" style={{ borderColor: `${SPRING}30`, borderTopColor: SPRING }} />
                  ) : form.videoUrl ? (
                    <>
                      <span className="material-symbols-outlined text-[22px]" style={{ color: SPRING, fontVariationSettings: "'FILL' 1" }}>videocam</span>
                      <span className="text-[9px] font-bold uppercase tracking-wider" style={{ color: SPRING }}>{lang === 'it' ? 'Cambia' : 'Replace'}</span>
                    </>
                  ) : (
                    <>
                      <span className="material-symbols-outlined text-[22px] text-slate-300">videocam</span>
                      <span className="text-[9px] text-slate-300">MP4, WebM</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        </FormSection>

        <FormSection title={lang === 'it' ? 'Identità Prodotto' : 'Product Identity'} icon="label">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[{ label: 'Name (EN)', key: 'name' }, { label: 'Name (IT)', key: 'nameIt' }].map(f => (
              <div key={f.key}>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">{f.label}</label>
                <input value={safeForm[f.key] || ''} onChange={e => setForm({ ...form, [f.key]: e.target.value })} required className={inputCls} />
              </div>
            ))}
          </div>

          <div className="mt-4">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">{lang === 'it' ? 'Categoria' : 'Category'}</label>
            <div className="flex flex-wrap gap-2">
              {categories.length === 0 ? (
                <p className="text-[11px] text-slate-400">{lang === 'it' ? 'Caricamento categorie...' : 'Loading categories...'}</p>
              ) : (
                categories.map(c => {
                  const active = form.category === c.slug
                  return (
                    <button key={c.slug} type="button" onClick={() => setForm({ ...form, category: c.slug })}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all"
                      style={{ background: active ? `${SPRING}15` : '#f5f6f4', color: active ? SPRING_DARK : '#8a94a6', border: `1.5px solid ${active ? `${SPRING}40` : '#ebebeb'}` }}>
                      <span className="material-symbols-outlined text-[13px]">{c.icon || 'category'}</span>
                      {lang === 'it' ? c.nameIt : c.nameEn}
                    </button>
                  )
                })
              )}
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">Badge</label>
            <div className="flex flex-wrap gap-2">
              {badges.map(b => (
                <button key={b.val} type="button" onClick={() => setForm({ ...form, badge: b.val })}
                  className="px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest transition-all"
                  style={form.badge === b.val ? b.style : { background: '#f3f4f6', color: '#9ca3af', border: '1.5px solid #ebebeb' }}>
                  {b.label}
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">{lang === 'it' ? 'Colori (Opzionale)' : 'Colors (Optional)'}</label>
            <div className="flex flex-wrap gap-2">
              {COLOR_MAP.map(c => {
                const active = (form.colors || []).includes(c.hex)
                const light = isLightColor(c.hex)
                return (
                  <button
                    key={c.hex}
                    type="button"
                    onClick={() => {
                      const curr = form.colors || []
                      setForm({ ...form, colors: active ? curr.filter(x => x !== c.hex) : [...curr, c.hex] })
                    }}
                    title={lang === 'it' ? c.it : c.en}
                    className={`relative w-8 h-8 rounded-full transition-all active:scale-95 ${active ? 'scale-110 shadow-md ring-2 ring-offset-1 ring-[#6db33f]' : 'hover:scale-105 shadow-sm border border-[#ebebeb]'} `}
                    style={{ background: c.hex }}
                  >
                    {active && (
                      <span className="absolute inset-0 flex items-center justify-center">
                        <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke={light ? '#111' : '#fff'} strokeWidth="3" strokeLinecap="round">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100">
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-3">{lang === 'it' ? 'Posizionamento Home' : 'Home Placement'}</label>
            <div className="flex flex-wrap gap-4">
              <button
                type="button"
                onClick={() => setForm({ ...form, topPick: !form.topPick })}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all"
                style={{ 
                  background: form.topPick ? `${SPRING}15` : '#f5f6f4', 
                  color: form.topPick ? SPRING_DARK : '#8a94a6', 
                  border: `1.5px solid ${form.topPick ? `${SPRING}40` : '#ebebeb'}` 
                }}
              >
                <span className="material-symbols-outlined text-[16px]">{form.topPick ? 'star' : 'star_outline'}</span>
                {lang === 'it' ? 'Scelti Per Te (Top Pick)' : 'Top Picks'}
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, latestArrival: !form.latestArrival })}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all"
                style={{ 
                  background: form.latestArrival ? `${SPRING}15` : '#f5f6f4', 
                  color: form.latestArrival ? SPRING_DARK : '#8a94a6', 
                  border: `1.5px solid ${form.latestArrival ? `${SPRING}40` : '#ebebeb'}` 
                }}
              >
                <span className="material-symbols-outlined text-[16px]">{form.latestArrival ? 'new_releases' : 'auto_awesome'}</span>
                {lang === 'it' ? 'Ultimi Arrivi' : 'Latest Arrivals'}
              </button>
              <button
                type="button"
                onClick={() => setForm({ ...form, featured: !form.featured })}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all"
                style={{ 
                  background: form.featured ? `${SPRING}15` : '#f5f6f4', 
                  color: form.featured ? SPRING_DARK : '#8a94a6', 
                  border: `1.5px solid ${form.featured ? `${SPRING}40` : '#ebebeb'}` 
                }}
              >
                <span className="material-symbols-outlined text-[16px]">{form.featured ? 'visibility' : 'visibility_off'}</span>
                {lang === 'it' ? 'In Evidenza (Hero)' : 'Featured (Hero)'}
              </button>
            </div>
          </div>
        </FormSection>

        <FormSection title={lang === 'it' ? 'Prezzi & Descrizioni' : 'Pricing & Descriptions'} icon="sell">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: 'Price (€)', key: 'price', type: 'number', step: '0.01' },
              { label: 'Stock', key: 'stock', type: 'number' },
              { label: 'Discount %', key: 'discountPercentage', type: 'number' },
              { label: 'Warranty (mo)', key: 'warrantyMonths', type: 'number' },
            ].map(f => (
              <div key={f.key}>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">{f.label}</label>
                <input type={f.type} step={f.step} value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} required className={inputCls} />
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-6">
            {[{ label: 'Description (EN)', key: 'description' }, { label: 'Description (IT)', key: 'descriptionIt' }].map(f => (
              <div key={f.key}>
                <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">{f.label}</label>
                <textarea value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} required rows={4} className={inputCls + ' resize-none'} />
              </div>
            ))}
          </div>
        </FormSection>

        <FormSection title={lang === 'it' ? 'Prodotti Suggeriti' : 'Suggested Products'} icon="recommend">
          <div className="space-y-4">
            <p className="text-[10px] text-slate-500">
              {lang === 'it' 
                ? 'Seleziona prodotti correlati da mostrare come suggerimenti per questo prodotto.' 
                : 'Select related products to show as suggestions for this product.'}
            </p>
            {editing && openSuggestedModal && (
              <button
                type="button"
                onClick={openSuggestedModal}
                className="px-4 py-2 rounded-xl text-[11px] font-bold uppercase tracking-wider transition-all"
                style={{ background: SPRING, color: 'white' }}
              >
                {lang === 'it' ? 'Gestisci Suggeriti' : 'Manage Suggestions'}
              </button>
            )}
            {form.suggestedProducts.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {form.suggestedProducts.map(id => {
                  const product = availableProducts.find(p => p._id === id)
                  return product ? (
                    <div key={id} className="flex items-center gap-2 px-3 py-1 rounded-lg bg-slate-100 text-slate-700 text-xs">
                      <span>{product.name}</span>
                      <button
                        type="button"
                        onClick={() => removeSuggestedProduct(id)}
                        className="text-slate-500 hover:text-red-500"
                      >
                        ×
                      </button>
                    </div>
                  ) : null
                })}
              </div>
            )}
          </div>
        </FormSection>

        {uploadError && (
          <div className="p-4 rounded-xl bg-red-50 text-red-600 text-xs font-medium border border-red-100">{uploadError}</div>
        )}

        <div className="flex gap-3 pt-4">
          <button type="button" onClick={onCancel} className="flex-1 py-3 text-[11px] font-bold uppercase tracking-widest border border-[#ebebeb] rounded-xl text-slate-500 hover:bg-[#f5f6f4] transition-all">
            {lang === 'it' ? 'Annulla' : 'Cancel'}
          </button>
          <button type="submit" disabled={loading} className="flex-[2] py-3 text-[12px] font-bold uppercase tracking-widest rounded-xl text-white transition-all"
            style={{ background: SPRING }}>
            {loading ? '...' : editing ? (lang === 'it' ? 'Aggiorna' : 'Update') : (lang === 'it' ? 'Crea' : 'Create')}
          </button>
        </div>
      </div>
    </form>
  )
}

export default function ManagerProducts() {
  const { token } = useAuth()
  const { lang } = useLang()
  const { categories, fetchCategories } = useCategories()
  const [products, setProducts] = useState([])
  const [form, setForm] = useState(EMPTY)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null)
  const [loading, setLoading] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadingIdx, setUploadingIdx] = useState(null)
  const [uploadError, setUploadError] = useState('')
  const [availableProducts, setAvailableProducts] = useState([])
  const [showSuggestedModal, setShowSuggestedModal] = useState(false)
  const mainFileRef = useRef()
  const galleryFileRef = useRef()
  const videoFileRef = useRef()
  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }

  const fetchProducts = async () => {
    try {
      const res = await fetch('/api/products/admin/all', { headers: { Authorization: `Bearer ${token}` } })
      const data = await res.json()
      setProducts(data.products || [])
    } catch { /* silent */ }
  }

  useEffect(() => { fetchProducts() }, [token])

  const openForm = () => {
    setShowForm(true)
    setEditing(null)
    setForm(EMPTY)
    setUploadError('')
    fetchCategories()
  }

  const uploadFile = async (file) => {
    const fd = new FormData()
    fd.append('image', file)
    const res = await fetch('/api/products/upload-image', {
      method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd,
    })
    const data = await res.json()
    if (!res.ok) throw new Error(data.message)
    return data.imageUrl
  }

  const handleMainImage = async (file) => {
    if (!file) return
    setUploading(true); setUploadingIdx(null); setUploadError('')
    try { const url = await uploadFile(file); setForm(f => ({ ...f, imageUrl: url })) }
    catch (err) { setUploadError(err.message || 'Upload failed') }
    finally { setUploading(false); setUploadingIdx(null) }
  }

  const handleGalleryImage = async (file, idx) => {
    if (!file) return
    setUploading(true); setUploadingIdx(idx); setUploadError('')
    try {
      const url = await uploadFile(file)
      setForm(f => { const imgs = [...(f.images || [])]; imgs[idx] = url; return { ...f, images: imgs } })
    }
    catch (err) { setUploadError(err.message || 'Upload failed') }
    finally { setUploading(false); setUploadingIdx(null) }
  }

  const handleVideoUpload = async (file) => {
    if (!file) return
    setUploading(true); setUploadingIdx('video'); setUploadError('')
    try {
      const fd = new FormData(); fd.append('video', file)
      const res = await fetch('/api/products/upload-video', {
        method: 'POST', headers: { Authorization: `Bearer ${token}` }, body: fd
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setForm(f => ({ ...f, videoUrl: data.videoUrl }))
    }
    catch (err) { setUploadError(err.message || 'Video upload failed') }
    finally { setUploading(false); setUploadingIdx(null) }
  }

  const removeGalleryImage = (idx) => {
    setForm(f => { const imgs = [...(f.images || [])]; imgs.splice(idx, 1); return { ...f, images: imgs } })
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setUploadError('')
    if (!form.name?.trim()) { setUploadError(lang === 'it' ? 'Nome prodotto richiesto' : 'Product name required'); return }
    if (!form.nameIt?.trim()) { setUploadError(lang === 'it' ? 'Nome prodotto (IT) richiesto' : 'Product name (IT) required'); return }
    if (!form.imageUrl?.trim()) { setUploadError(lang === 'it' ? 'Immagine principale richiesta' : 'Main image required'); return }
    if (!form.price || parseFloat(form.price) <= 0) { setUploadError(lang === 'it' ? 'Prezzo valido richiesto' : 'Valid price required'); return }
    
    setLoading(true)
    try {
      const body = {
        ...form,
        price: parseFloat(form.price),
        stock: parseInt(form.stock) || 0,
        discountPercentage: parseInt(form.discountPercentage) || 0,
        warrantyMonths: parseInt(form.warrantyMonths) || 0,
        images: (form.images || []).filter(Boolean),
        videoUrl: form.videoUrl || '',
        colors: form.colors || [],
        suggestedProducts: form.suggestedProducts || []
      }
      if (!body.badge) delete body.badge
      const res = editing
        ? await secureFetch(`/api/products/${editing}`, { method: 'PUT', headers, body: JSON.stringify(body) })
        : await secureFetch('/api/products', { method: 'POST', headers, body: JSON.stringify(body) })
      const data = await res.json()
      if (!res.ok) { setUploadError(data.message || 'Save failed'); return }
      setShowForm(false); setEditing(null); setForm(EMPTY); fetchProducts(); fetchCategories()
    } catch (err) {
      setUploadError(err.message || 'Save failed')
    } finally { setLoading(false) }
  }

  const handleEdit = async (p) => {
    setForm({ 
      ...p, 
      specs: p.specs || [], 
      suggestedProducts: p.suggestedProducts || [],
      images: p.images || [],
      colors: p.colors || []
    })
    setEditing(p._id); setUploadError(''); window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const execDelete = async () => {
    if (!showDeleteConfirm) return
    try { await secureFetch(`/api/products/${showDeleteConfirm._id}`, { method: 'DELETE', headers }); fetchProducts(); fetchCategories() }
    catch { /* silent */ }
    finally { setShowDeleteConfirm(null) }
  }

  const fetchAvailableProducts = async () => {
    try {
      const res = await fetch('/api/products/admin/all', { headers: { Authorization: `Bearer ${token}` } })
      const data = await res.json()
      setAvailableProducts(data.products || [])
    } catch { /* silent */ }
  }

  const openSuggestedModal = () => {
    fetchAvailableProducts()
    setShowSuggestedModal(true)
  }

  const addSuggestedProduct = (productId) => {
    if (!form.suggestedProducts.includes(productId)) {
      setForm({ ...form, suggestedProducts: [...form.suggestedProducts, productId] })
    }
  }

  const removeSuggestedProduct = (productId) => {
    setForm({ ...form, suggestedProducts: form.suggestedProducts.filter(id => id !== productId) })
  }

  const saveSuggestedProducts = async () => {
    if (!editing) return
    try {
      await secureFetch(`/api/products/${editing}/suggested`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ productIds: form.suggestedProducts })
      })
      setShowSuggestedModal(false)
      fetchProducts()
    } catch (err) {
      setUploadError(err.message || 'Failed to save suggested products')
    }
  }

  const suggestedProductsModal = showSuggestedModal && typeof document !== 'undefined'
    ? createPortal(
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-[9999] p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[80vh] overflow-hidden shadow-xl">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-800">
                {lang === 'it' ? 'Gestisci Prodotti Suggeriti' : 'Manage Suggested Products'}
              </h3>
              <button
                onClick={() => setShowSuggestedModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-slate-100 transition-colors"
              >
                <span className="material-symbols-outlined text-slate-400">close</span>
              </button>
            </div>
            
            <div className="p-6 max-h-96 overflow-y-auto">
              <div className="space-y-3">
                {availableProducts
                  .filter(p => p._id !== editing)
                  .map(product => {
                    const isSelected = form.suggestedProducts.includes(product._id)
                    return (
                      <div
                        key={product._id}
                        className={`flex items-center gap-4 p-3 rounded-xl border transition-all cursor-pointer ${
                          isSelected 
                            ? 'border-green-200 bg-green-50' 
                            : 'border-slate-200 hover:border-slate-300'
                        }`}
                        onClick={() => isSelected ? removeSuggestedProduct(product._id) : addSuggestedProduct(product._id)}
                      >
                        <div className="w-12 h-12 rounded-lg overflow-hidden flex-shrink-0">
                          <img src={product.imageUrl} alt={product.name} className="w-full h-full object-cover" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-slate-800 truncate">
                            {lang === 'it' ? product.nameIt : product.name}
                          </p>
                          <p className="text-sm text-slate-500">{product.category}</p>
                        </div>
                        <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                          isSelected ? 'bg-green-500 text-white' : 'border-2 border-slate-300'
                        }`}>
                          {isSelected && <span className="material-symbols-outlined text-sm">check</span>}
                        </div>
                      </div>
                    )
                  })}
              </div>
            </div>
            
            <div className="px-6 py-4 border-t border-slate-200 flex justify-end gap-3">
              <button
                onClick={() => setShowSuggestedModal(false)}
                className="px-4 py-2 rounded-lg text-slate-600 hover:bg-slate-100 transition-colors"
              >
                {lang === 'it' ? 'Annulla' : 'Cancel'}
              </button>
              <button
                onClick={saveSuggestedProducts}
                className="px-6 py-2 rounded-lg text-white font-medium"
                style={{ background: SPRING }}
              >
                {lang === 'it' ? 'Salva' : 'Save'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )
    : null

  return (
    <ManagerLayout title={lang === 'it' ? 'Prodotti' : 'Products'}>
      {/* Header row */}
      <div className="flex items-center justify-between mb-7">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${SPRING}12` }}>
            <span className="material-symbols-outlined text-[17px]" style={{ color: SPRING, fontVariationSettings: "'FILL' 1" }}>inventory_2</span>
          </div>
          <p className="text-[13px] font-semibold text-slate-500">
            {products.length} {lang === 'it' ? 'prodotti' : 'products'}
          </p>
        </div>
        <button
          onClick={openForm}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[12px] font-bold uppercase tracking-wider text-white transition-all"
          style={{ background: SPRING, boxShadow: `0 2px 8px ${SPRING}40` }}
        >
          <span className="material-symbols-outlined text-[16px]">add</span>
          {lang === 'it' ? 'Nuovo Prodotto' : 'New Product'}
        </button>
      </div>

      {/* NEW/EDIT FORM */}
      {(showForm || editing) && (
        <div className="mb-8 p-8 bg-white rounded-2xl border-2 border-dashed border-[#6db33f30] animate-in slide-in-from-top-4 duration-500">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-0.5">
                {lang === 'it' ? 'Pannello Manager' : 'Manager Panel'}
              </p>
              <h2 className="text-lg font-bold text-[#1b1c1c]" style={{ fontFamily: 'Poppins, sans-serif' }}>
                {editing ? (lang === 'it' ? 'Modifica Prodotto' : 'Edit Product') : (lang === 'it' ? 'Nuovo Prodotto' : 'New Product')}
              </h2>
            </div>
            <button
              onClick={() => { setShowForm(false); setEditing(null); setForm(EMPTY) }}
              className="w-9 h-9 rounded-xl border border-[#ebebeb] hover:bg-[#f5f6f4] flex items-center justify-center transition-all"
            >
              <span className="material-symbols-outlined text-[18px] text-slate-400">close</span>
            </button>
          </div>
          <ProductForm 
            form={form} 
            setForm={setForm} 
            onSubmit={handleSave} 
            onCancel={() => { setShowForm(false); setEditing(null); setForm(EMPTY) }}
            loading={loading}
            editing={editing}
            uploading={uploading}
            uploadingIdx={uploadingIdx}
            uploadError={uploadError}
            mainFileRef={mainFileRef}
            galleryFileRef={galleryFileRef}
            videoFileRef={videoFileRef}
            handleMainImage={handleMainImage}
            handleGalleryImage={handleGalleryImage}
            handleVideoUpload={handleVideoUpload}
            removeGalleryImage={removeGalleryImage}
            lang={lang}
            categories={categories}
            openSuggestedModal={openSuggestedModal}
            availableProducts={availableProducts}
            removeSuggestedProduct={removeSuggestedProduct}
          />
        </div>
      )}

      {/* PRODUCTS LIST */}
      <div className="space-y-2">
        {products.length === 0 && (
          <div className="bg-white rounded-2xl flex flex-col items-center justify-center py-24" style={{ border: '1px solid #ebebeb' }}>
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ background: '#f5f6f4' }}>
              <span className="material-symbols-outlined text-4xl text-slate-300">inventory_2</span>
            </div>
            <p className="font-bold text-[15px] text-[#1b1c1c] mb-1">{lang === 'it' ? 'Nessun prodotto' : 'No products'}</p>
            <p className="text-[12px] text-slate-400">{lang === 'it' ? 'Aggiungi il tuo primo prodotto' : 'Add your first product'}</p>
          </div>
        )}

        {products.length > 0 && (
          <div className="bg-white rounded-t-2xl overflow-hidden" style={{ border: '1px solid #ebebeb', borderBottom: 'none' }}>
            <div className="grid grid-cols-[2fr_1fr_0.7fr_0.5fr_0.5fr_auto_auto] gap-4 px-6 py-3.5 items-center"
              style={{ borderBottom: '1px solid #f0f0f0', background: '#fafbf9' }}>
              {[
                lang === 'it' ? 'Prodotto' : 'Product',
                lang === 'it' ? 'Categoria' : 'Category',
                lang === 'it' ? 'Prezzo' : 'Price',
                'Stock',
                lang === 'it' ? 'Media' : 'Media',
                lang === 'it' ? 'Home Placement' : 'Home Placement',
                ''
              ].map((h, i) => (
                <p key={i} className="text-[10px] font-black uppercase tracking-widest text-slate-400">{h}</p>
              ))}
            </div>

            {products.map((p, idx) => {
              const isDeleting = showDeleteConfirm?._id === p._id
              return (
                <div key={p._id} className="animate-in fade-in duration-500">
                  <div
                    className={`grid grid-cols-[2fr_1fr_0.7fr_0.5fr_0.5fr_auto_auto] gap-4 px-6 py-4 items-center transition-all ${editing === p._id || isDeleting ? 'bg-[#fafbf9]' : 'hover:bg-[#fcfdfc]'}`}
                    style={{ borderBottom: idx !== products.length - 1 ? '1px solid #f5f5f5' : 'none' }}
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <div className="w-12 h-12 rounded-xl overflow-hidden flex-shrink-0"
                        style={{ background: '#f5f6f4', border: '1px solid #ebebeb' }}>
                        <img src={p.imageUrl} alt={p.name} className="w-full h-full object-contain p-1.5" />
                      </div>
                      <div className="min-w-0">
                        <p className={`font-semibold text-[13px] leading-tight truncate ${!p.isActive ? 'text-slate-300 line-through' : 'text-[#1b1c1c]'}`}>
                          {lang === 'it' ? p.nameIt : p.name}
                        </p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          {p.badge && (
                            <span className="text-[9px] font-black uppercase tracking-wider px-1.5 py-0.5 rounded"
                              style={{ background: p.badge === 'SALE' ? '#ef444415' : '#11111108', color: p.badge === 'SALE' ? '#ef4444' : '#374151' }}>
                              {p.badge}
                            </span>
                          )}
                          {p.discountPercentage > 0 && <span className="text-[9px] font-bold text-red-400">−{p.discountPercentage}%</span>}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[14px] text-slate-300">{categories.find(c => c.slug === p.category)?.icon || 'category'}</span>
                      <span className="text-[12px] text-slate-500 capitalize">{p.category.replace('-', ' & ')}</span>
                    </div>

                    <p className="font-bold text-[14px] text-[#1b1c1c]">€{p.price.toFixed(2)}</p>

                    <div>
                      <span className="text-[12px] font-bold px-2 py-1 rounded-lg"
                        style={{
                          background: p.stock > 10 ? '#dcfce7' : p.stock > 0 ? '#fed7aa' : '#fee2e2',
                          color: p.stock > 10 ? '#166534' : p.stock > 0 ? '#b45309' : '#991b1b',
                        }}>
                        {p.stock}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className="material-symbols-outlined text-[13px] text-slate-300">image</span>
                      <span className="text-[11px] font-semibold text-slate-400">{(p.images?.length || 0) + 1}</span>
                    </div>

                    {/* Home placement tags */}
                    <div className="flex flex-col gap-1.5 min-w-[120px]">
                      <button
                        onClick={async () => {
                          const res = await secureFetch(`/api/products/${p._id}`, { method: 'PUT', headers, body: JSON.stringify({ topPick: !p.topPick }) })
                          if (res.ok) fetchProducts()
                        }}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold uppercase transition-all ${p.topPick ? 'bg-amber-50 text-amber-600 border border-amber-100 shadow-sm' : 'bg-slate-50 text-slate-400 border border-slate-100 opacity-60'}`}
                      >
                        <span className="material-symbols-outlined text-[12px]">{p.topPick ? 'star' : 'star_outline'}</span>
                        Top
                      </button>
                      <button
                        onClick={async () => {
                          const res = await secureFetch(`/api/products/${p._id}`, { method: 'PUT', headers, body: JSON.stringify({ latestArrival: !p.latestArrival }) })
                          if (res.ok) fetchProducts()
                        }}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold uppercase transition-all ${p.latestArrival ? 'bg-blue-50 text-blue-600 border border-blue-100 shadow-sm' : 'bg-slate-50 text-slate-400 border border-slate-100 opacity-60'}`}
                      >
                        <span className="material-symbols-outlined text-[12px]">{p.latestArrival ? 'new_releases' : 'auto_awesome'}</span>
                        New
                      </button>
                      <button
                        onClick={async () => {
                          const res = await secureFetch(`/api/products/${p._id}`, { method: 'PUT', headers, body: JSON.stringify({ featured: !p.featured }) })
                          if (res.ok) fetchProducts()
                        }}
                        className={`flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold uppercase transition-all ${p.featured ? 'bg-green-50 text-green-600 border border-green-100 shadow-sm' : 'bg-slate-50 text-slate-400 border border-slate-100 opacity-60'}`}
                      >
                        <span className="material-symbols-outlined text-[12px]">{p.featured ? 'visibility' : 'visibility_off'}</span>
                        Hero
                      </button>
                    </div>

                    <div className="flex gap-1.5">
                      <button
                        onClick={() => handleEdit(p)}
                        className={`w-8 h-8 rounded-lg flex items-center justify-center transition-all ${editing === p._id ? 'bg-slate-200' : 'hover:bg-[#6db33f15]'}`}
                        style={{ color: SPRING, border: `1px solid ${editing === p._id ? SPRING : 'transparent'}` }}
                      >
                        <span className="material-symbols-outlined text-[15px]">{editing === p._id ? 'keyboard_arrow_up' : 'edit'}</span>
                      </button>
                      <button
                        onClick={() => setShowDeleteConfirm(isDeleting ? null : p)}
                        className="w-8 h-8 rounded-lg flex items-center justify-center transition-all hover:bg-red-50"
                        style={{ color: '#ef4444' }}
                      >
                        <span className="material-symbols-outlined text-[15px]">{isDeleting ? 'close' : 'delete'}</span>
                      </button>
                    </div>
                  </div>

                  {isDeleting && (
                    <div className="px-6 py-6 border-b border-[#f0f0f0] bg-red-50/30 animate-in slide-in-from-top-2 duration-300">
                      <div className="flex items-center justify-between p-5 bg-white rounded-2xl border border-red-100 shadow-sm">
                        <div className="flex items-center gap-4">
                          <div className="w-10 h-10 rounded-xl bg-red-50 flex items-center justify-center">
                            <span className="material-symbols-outlined text-red-500 text-[20px]">delete_forever</span>
                          </div>
                          <div>
                            <p className="text-[13px] font-bold text-[#1b1c1c]">{lang === 'it' ? 'Sei sicuro?' : 'Are you sure?'}</p>
                            <p className="text-[11px] text-slate-500">{lang === 'it' ? `Elimina "${p.nameIt}" permanentemente.` : `Delete "${p.name}" permanently.`}</p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <button onClick={() => setShowDeleteConfirm(null)} className="px-4 py-2 rounded-lg text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:bg-slate-50 transition-all">{lang === 'it' ? 'Annulla' : 'Cancel'}</button>
                          <button onClick={execDelete} className="px-5 py-2 rounded-lg text-[11px] font-bold uppercase tracking-wider text-white bg-red-500 hover:bg-red-600 transition-all shadow-sm">{lang === 'it' ? 'Elimina' : 'Confirm'}</button>
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
      <ConfirmModal 
        show={showDeleteConfirm && !products.find(p => p._id === showDeleteConfirm._id)} 
        onClose={() => setShowDeleteConfirm(null)} 
        onConfirm={execDelete} 
        title={lang === 'it' ? 'Elimina Prodotto' : 'Delete Product'}
        message={lang === 'it' ? 'Sei sicuro di voler eliminare questo prodotto?' : 'Are you sure you want to delete this product?'}
      />

      {suggestedProductsModal}
    </ManagerLayout>
  )
}
