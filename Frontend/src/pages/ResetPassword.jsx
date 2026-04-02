import { useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useLang } from '../context/LangContext'
import { secureFetch } from '../context/AuthContext'

const SPRING = '#6db33f'
const SPRING_DARK = '#4a7c2f'
const SPRING_LIGHT = '#8bc34a'

export default function ResetPassword() {
  const { token } = useParams()
  const { lang } = useLang()
  const navigate = useNavigate()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (password !== confirm) return setError(lang === 'it' ? 'Le password non coincidono.' : 'Passwords do not match.')
    if (password.length < 8) return setError(lang === 'it' ? 'Almeno 8 caratteri.' : 'At least 8 characters.')
    setLoading(true)
    try {
      const res = await secureFetch(`/api/auth/reset-password/${token}`, { 
        method: 'POST', 
        headers: { 'Content-Type': 'application/json' }, 
        body: JSON.stringify({ password }) 
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      navigate('/login')
    } catch (err) { 
      setError(err.message) 
    }
    finally { 
      setLoading(false) 
    }
  }

  const inputStyle = {
    background: `${SPRING}12`,
    border: `1.5px solid ${SPRING}2a`,
    borderRadius: 12,
    padding: '12px 16px',
    fontSize: 14,
    color: '#111',
    width: '100%',
    outline: 'none',
    transition: 'all 0.3s cubic-bezier(0.4,0,0.2,1)',
  }

  return (
    <div className="min-h-screen bg-gradient-to-br flex items-center justify-center px-6 relative overflow-hidden" style={{ background: `linear-gradient(135deg, #f9fdf7 0%, #ffffff 50%, #f0f5ea 100%)` }}>
      
      {/* Animated gradient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/3 w-[400px] h-[400px] rounded-full blur-[100px] opacity-20" style={{ background: SPRING }} />
        <div className="absolute bottom-1/3 right-1/4 w-[350px] h-[350px] rounded-full blur-[100px] opacity-15" style={{ background: SPRING_LIGHT }} />
      </div>

      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(${SPRING}33 1px, transparent 1px), linear-gradient(90deg, ${SPRING}33 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }} />

      {/* Spring green accent line */}
      <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${SPRING}, transparent)` }} />

      <div className="w-full max-w-md relative z-10" style={{
        animation: 'fadeInUp 0.8s cubic-bezier(0.34,1.56,0.64,1) forwards',
        opacity: 0
      }}>
        <style>{`
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>

        <div className="rounded-2xl p-10 backdrop-blur-xl"
          style={{
            background: 'rgba(255,255,255,0.92)',
            border: `1px solid ${SPRING}18`,
            boxShadow: `0 20px 60px ${SPRING}15, 0 1px 3px rgba(0,0,0,0.05)`,
          }}>

          {/* Top accent */}
          <div className="h-1 rounded-full mb-8 -mx-10" style={{
            background: `linear-gradient(90deg, ${SPRING}, ${SPRING_LIGHT}, ${SPRING})`,
            boxShadow: `0 0 20px ${SPRING}40`
          }} />

          <div className="mb-8 text-center">
            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest mb-4" style={{
              background: `${SPRING}15`,
              border: `1px solid ${SPRING}30`,
              color: SPRING
            }}>
              <span className="material-symbols-outlined text-[14px]">lock_reset</span>
              {lang === 'it' ? 'Nuova Password' : 'New Password'}
            </div>
            <h1 className="text-3xl font-bold tracking-tight text-[#111]" style={{ fontFamily: 'Poppins, sans-serif' }}>
              {lang === 'it' ? 'Reimposta Password' : 'Reset Your Password'}
            </h1>
            <p className="text-slate-500 text-sm mt-2">{lang === 'it' ? 'Crea una nuova password sicura' : 'Create a strong new password'}</p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-xl text-red-600 text-sm flex items-center gap-3" style={{
              background: 'rgba(239,68,68,0.08)',
              border: '1px solid rgba(239,68,68,0.25)'
            }}>
              <span className="material-symbols-outlined flex-shrink-0">error</span>
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="text-[11px] uppercase tracking-widest font-bold text-slate-600 block mb-2.5">{lang === 'it' ? 'Nuova Password' : 'New Password'}</label>
              <div className="relative">
                <input type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                  style={{ ...inputStyle, paddingRight: 44 }}
                  onFocus={e => {
                    e.target.style.borderColor = SPRING
                    e.target.style.boxShadow = `0 0 0 3px ${SPRING}18`
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = `${SPRING}2a`
                    e.target.style.boxShadow = 'none'
                  }}
                  placeholder="••••••••" required />
                <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:scale-110 transition-all" style={{ color: showPw ? SPRING : '#9ca3af' }}>
                  <span className="material-symbols-outlined text-[20px]">{showPw ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>

            <div>
              <label className="text-[11px] uppercase tracking-widest font-bold text-slate-600 block mb-2.5">{lang === 'it' ? 'Conferma Password' : 'Confirm Password'}</label>
              <div className="relative">
                <input type={showConfirm ? 'text' : 'password'} value={confirm} onChange={e => setConfirm(e.target.value)}
                  style={{ ...inputStyle, paddingRight: 44 }}
                  onFocus={e => {
                    e.target.style.borderColor = SPRING
                    e.target.style.boxShadow = `0 0 0 3px ${SPRING}18`
                  }}
                  onBlur={e => {
                    e.target.style.borderColor = `${SPRING}2a`
                    e.target.style.boxShadow = 'none'
                  }}
                  placeholder="••••••••" required />
                <button type="button" onClick={() => setShowConfirm(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:scale-110 transition-all" style={{ color: showConfirm ? SPRING : '#9ca3af' }}>
                  <span className="material-symbols-outlined text-[20px]">{showConfirm ? 'visibility_off' : 'visibility'}</span>
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading} className="w-full py-3.5 px-4 rounded-xl font-bold text-white text-sm uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 mt-6 disabled:opacity-50"
              style={{
                background: `linear-gradient(135deg, ${SPRING}, ${SPRING_DARK})`,
                boxShadow: `0 4px 15px ${SPRING}30`
              }}
              onMouseEnter={e => e.target.style.boxShadow = `0 6px 25px ${SPRING}40`}
              onMouseLeave={e => e.target.style.boxShadow = `0 4px 15px ${SPRING}30`}>
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  {lang === 'it' ? 'Aggiornamento...' : 'Updating...'}
                </>
              ) : (
                <>
                  <span className="material-symbols-outlined text-[18px]">check_circle</span>
                  {lang === 'it' ? 'Reimposta Password' : 'Reset Password'}
                </>
              )}
            </button>
          </form>

          <p className="text-center text-sm text-slate-600 mt-8">
            {lang === 'it' ? 'Ricordi la password? ' : 'Remember your password? '}
            <Link to="/login" className="font-bold hover:underline" style={{ color: SPRING }}>{lang === 'it' ? 'Accedi' : 'Sign In'}</Link>
          </p>
        </div>
      </div>
    </div>
  )
}