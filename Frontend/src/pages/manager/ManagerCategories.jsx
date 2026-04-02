import { useState, useEffect } from 'react'
import { useAuth, secureFetch } from '../../context/AuthContext'
import { useLang } from '../../context/LangContext'
import { useCategories } from '../../context/CategoryContext'
import { ManagerLayout, ConfirmModal } from './ManagerDashboard'

const SPRING = '#6db33f'
const SPRING_DARK = '#4a7c2f'

const EMPTY_CAT = { slug: '', nameEn: '', nameIt: '', icon: 'category' }

const inputCls = "w-full px-4 py-3 rounded-xl text-[#1b1c1c] text-[13px] placeholder-slate-300 focus:outline-none transition-all border border-[#ebebeb] focus:border-[#67c728] bg-[#fafbf9] focus:bg-white"

const CategoryForm = ({ form, setForm, onSubmit, onCancel, loading, editing, error, lang }) => (
  <form onSubmit={onSubmit} className="animate-in fade-in duration-500 space-y-6">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div>
        <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">Slug (URL)</label>
        <input value={form.slug} onChange={e => setForm({ ...form, slug: e.target.value.toLowerCase().replace(/\s+/g, '-') })} required className={inputCls} />
      </div>
      <div className="grid grid-cols-2 gap-4">
        {[{ label: 'Name (EN)', key: 'nameEn' }, { label: 'Name (IT)', key: 'nameIt' }].map(f => (
          <div key={f.key}>
            <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">{f.label}</label>
            <input value={form[f.key]} onChange={e => setForm({ ...form, [f.key]: e.target.value })} required className={inputCls} />
          </div>
        ))}
      </div>
    </div>
    <div>
      <label className="block text-[10px] font-black uppercase tracking-wider text-slate-400 mb-2">Material Icon</label>
      <div className="flex gap-4 items-center">
        <div className="w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0" style={{ background: `${SPRING}12`, border: `1px solid ${SPRING}20` }}>
          <span className="material-symbols-outlined text-[20px]" style={{ color: SPRING }}>{form.icon || 'category'}</span>
        </div>
        <input value={form.icon} onChange={e => setForm({ ...form, icon: e.target.value })} required className={inputCls} />
      </div>
    </div>
    {error && <div className="p-4 rounded-xl bg-red-50 text-red-600 text-xs font-medium border border-red-100">{error}</div>}
    <div className="flex gap-3 pt-2">
      <button type="button" onClick={onCancel} className="flex-1 py-3 text-[11px] font-bold uppercase tracking-widest border border-[#ebebeb] rounded-xl text-slate-500 hover:bg-[#f5f6f4] transition-all">{lang === 'it' ? 'Annulla' : 'Cancel'}</button>
      <button type="submit" disabled={loading} className="flex-1 py-3 text-[11px] font-bold uppercase tracking-widest rounded-xl text-white transition-all shadow-sm" style={{ background: SPRING }}>{loading ? '...' : (lang === 'it' ? 'Salva' : 'Save')}</button>
    </div>
  </form>
)

export default function ManagerCategories() {
  const { token } = useAuth()
  const { lang } = useLang()
  const { categories, fetchCategories } = useCategories()

  const [form, setForm] = useState(EMPTY_CAT)
  const [editing, setEditing] = useState(null)
  const [showForm, setShowForm] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [deleteConfirm, setDeleteConfirm] = useState(null)

  const headers = { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' }

  const handleSave = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    try {
      const res = editing
        ? await secureFetch(`/api/categories/${editing}`, { method: 'PUT', headers, body: JSON.stringify(form) })
        : await secureFetch('/api/categories', { method: 'POST', headers, body: JSON.stringify(form) })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setShowForm(false)
      setEditing(null)
      setForm(EMPTY_CAT)
      fetchCategories()
    } catch (err) {
      setError(err.message || 'Save failed')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (c) => {
    setForm({ slug: c.slug, nameEn: c.nameEn, nameIt: c.nameIt, icon: c.icon })
    setEditing(c._id)
    setError('')
    setShowForm(true)
  }

  const handleDelete = async () => {
    if (!deleteConfirm) return
    try {
      await secureFetch(`/api/categories/${deleteConfirm}`, { method: 'DELETE', headers })
      fetchCategories()
    } catch (err) {
      console.error(err)
    } finally {
      setDeleteConfirm(null)
    }
  }


  return (
    <ManagerLayout title={lang === 'it' ? 'Categorie' : 'Categories'}>

      {/* Header row */}
      <div className="flex items-center justify-between mb-7">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: `${SPRING}12` }}>
            <span className="material-symbols-outlined text-[17px]" style={{ color: SPRING, fontVariationSettings: "'FILL' 1" }}>category</span>
          </div>
          <p className="text-[13px] font-semibold text-slate-500">
            {categories.length} {lang === 'it' ? 'categorie' : 'categories'}
          </p>
        </div>
        <button
          onClick={() => { setShowForm(true); setEditing(null); setForm(EMPTY_CAT); setError('') }}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl text-[12px] font-bold uppercase tracking-wider text-white transition-all"
          style={{ background: SPRING, boxShadow: `0 2px 8px ${SPRING}40` }}
        >
          <span className="material-symbols-outlined text-[16px]">add</span>
          {lang === 'it' ? 'Nuova Categoria' : 'New Category'}
        </button>
      </div>

      {/* ══════════════════════════════════════════════ FORM INLINE (NEW) */}
      {showForm && !editing && (
        <div className="mb-8 p-8 bg-white rounded-2xl border-2 border-dashed border-[#6db33f30] animate-in slide-in-from-top-4 duration-500">
          <div className="flex items-center justify-between mb-8">
            <div>
              <p className="text-[10px] font-black uppercase tracking-[0.2em] text-slate-400 mb-0.5">
                {lang === 'it' ? 'Pannello Manager' : 'Manager Panel'}
              </p>
              <h2 className="text-lg font-bold text-[#1b1c1c]" style={{ fontFamily: 'Poppins, sans-serif' }}>
                {lang === 'it' ? 'Nuova Categoria' : 'New Category'}
              </h2>
            </div>
            <button
              onClick={() => setShowForm(false)}
              className="w-9 h-9 rounded-xl border border-[#ebebeb] hover:bg-[#f5f6f4] flex items-center justify-center transition-all"
            >
              <span className="material-symbols-outlined text-[18px] text-slate-400">close</span>
            </button>
          </div>
          <CategoryForm 
            form={form} setForm={setForm} onSubmit={handleSave} onCancel={() => setShowForm(false)}
            loading={loading} editing={editing} error={error} lang={lang}
          />
        </div>
      )}

      {/* Categories List */}
      <div className="bg-white rounded-2xl overflow-hidden border border-[#ebebeb]">
        {/* Grid Header */}
        <div className="grid grid-cols-[0.8fr_2fr_2fr_1.5fr_auto] gap-4 px-6 py-4 items-center bg-[#fafbf9] border-b border-[#f0f0f0]">
          {['Icon', 'Name (EN)', 'Name (IT)', 'Slug', ''].map((h, i) => (
            <p key={i} className={`text-[10px] font-black uppercase tracking-widest text-slate-400 ${i === 4 ? 'text-right' : ''}`}>{h}</p>
          ))}
        </div>

        {/* Rows */}
        <div className="divide-y divide-[#f5f5f5]">
          {categories.map((c, idx) => {
            const isEditing = editing === c._id
            const isDeleting = deleteConfirm === c._id

            return (
              <div key={c._id} className="animate-in fade-in duration-500">
                <div
                  className={`grid grid-cols-[0.8fr_2fr_2fr_1.5fr_auto] gap-4 px-6 py-4 items-center transition-all ${isEditing || isDeleting ? 'bg-[#fafbf9]' : 'hover:bg-[#fcfdfc]'}`}
                >
                  {/* Icon */}
                  <div className="w-10 h-10 rounded-xl flex items-center justify-center" style={{ background: `${SPRING}12`, border: `1px solid ${SPRING}20` }}>
                    <span className="material-symbols-outlined text-[20px]" style={{ color: SPRING }}>{c.icon}</span>
                  </div>

                  {/* Names */}
                  <p className="font-bold text-[13px] text-[#1b1c1c]">{c.nameEn}</p>
                  <p className="font-semibold text-[13px] text-[#1b1c1c]">{c.nameIt}</p>

                  {/* Slug */}
                  <div>
                    <span className="font-mono text-[11px] px-2.5 py-1 rounded-lg text-slate-500 bg-[#f5f6f4] border border-[#ebebeb]">
                      {c.slug}
                    </span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-1.5 justify-end">
                    <button onClick={() => handleEdit(c)} className={`w-9 h-9 rounded-xl flex items-center justify-center transition-all ${isEditing ? 'bg-slate-200' : 'hover:bg-[#6db33f15] text-[#6db33f]'}`}>
                      <span className="material-symbols-outlined text-[16px]">{isEditing ? 'keyboard_arrow_up' : 'edit'}</span>
                    </button>
                    <button onClick={() => setDeleteConfirm(isDeleting ? null : c._id)} className="w-9 h-9 rounded-xl flex items-center justify-center transition-all hover:bg-red-50 text-red-400">
                      <span className="material-symbols-outlined text-[16px]">{isDeleting ? 'close' : 'delete'}</span>
                    </button>
                  </div>
                </div>

                {/* INLINE EDIT FORM */}
                {isEditing && (
                  <div className="px-8 py-10 bg-[#fafbf9] border-y border-[#f0f0f0] animate-in slide-in-from-top-2 duration-300">
                    <div className="max-w-4xl mx-auto">
                      <CategoryForm 
                        form={form} setForm={setForm} onSubmit={handleSave} onCancel={() => setEditing(null)}
                        loading={loading} editing={editing} error={error} lang={lang}
                      />
                    </div>
                  </div>
                )}

                {/* INLINE DELETE CONFIRM */}
                {isDeleting && (
                  <div className="px-6 py-6 bg-red-50/30 border-y border-[#f0f0f0] animate-in slide-in-from-top-2 duration-300">
                    <div className="flex items-center justify-between p-5 bg-white rounded-2xl border border-red-100 shadow-sm max-w-4xl mx-auto">
                      <div className="flex items-center gap-4">
                        <div className="w-11 h-11 rounded-xl bg-red-50 flex items-center justify-center">
                          <span className="material-symbols-outlined text-red-500 text-[22px]">delete_forever</span>
                        </div>
                        <div>
                          <p className="text-[14px] font-bold text-[#1b1c1c]">{lang === 'it' ? 'Elimina Categoria?' : 'Remove Category?'}</p>
                          <p className="text-[11px] text-slate-500">{lang === 'it' ? `Sei sicuro di voler eliminare "${c.nameIt}"?` : `Are you sure about removing "${c.nameEn}"?`}</p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => setDeleteConfirm(null)} className="px-5 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider text-slate-400 hover:bg-slate-50 transition-all">{lang === 'it' ? 'Annulla' : 'Cancel'}</button>
                        <button onClick={handleDelete} className="px-6 py-2.5 rounded-xl text-[11px] font-bold uppercase tracking-wider text-white bg-red-500 hover:bg-red-600 transition-all shadow-md">{lang === 'it' ? 'Elimina' : 'Confirm'}</button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            )
          })}
        </div>

        {categories.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-24 text-center">
            <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-2" style={{ background: '#f5f6f4' }}>
              <span className="material-symbols-outlined text-3xl text-slate-300">category</span>
            </div>
            <p className="text-[15px] font-bold text-[#1b1c1c]">{lang === 'it' ? 'Nessuna categoria' : 'No categories'}</p>
            <p className="text-[12px] text-slate-400">{lang === 'it' ? 'Inizia aggiungendo la tua prima categoria.' : 'Start by adding your first category.'}</p>
          </div>
        )}
      </div>



    </ManagerLayout>
  )
}