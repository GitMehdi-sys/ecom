import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useLang } from '../context/LangContext'
import { useAuth } from '../context/AuthContext'
import GoogleAuthButton from '../components/GoogleAuthButton'

const SPRING = '#6db33f'
const SPRING_DARK = '#4a7c2f'
const SPRING_LIGHT = '#8bc34a'

export default function Register() {
  const { lang, setLang } = useLang()
  const { register: registerUser, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [showPw, setShowPw] = useState(false)
  const [showConfirm, setShowConfirm] = useState(false)

  const handle = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name || !form.email || !form.password || !form.confirm) 
      return setError(lang === 'it' ? 'Tutti i campi sono obbligatori.' : 'All fields are required.')
    if (form.password !== form.confirm) 
      return setError(lang === 'it' ? 'Le password non coincidono.' : 'Passwords do not match.')
    if (form.password.length < 8) 
      return setError(lang === 'it' ? 'Minimo 8 caratteri.' : 'Minimum 8 characters.')
    setLoading(true)
    try {
      await registerUser(form.name, form.email, form.password)
      navigate('/profile')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSuccess = async (response) => {
    setError('')
    setLoading(true)
    try {
      await loginWithGoogle(response.credential)
      navigate('/profile')
    } catch (err) {
      setError(err.message || (lang === 'it' ? 'Registrazione Google fallita.' : 'Google sign-up failed.'))
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleError = () => {
    setError(lang === 'it' ? 'Impossibile inizializzare Google Sign-In.' : 'Could not initialize Google Sign-In.')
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
    <div className="min-h-screen bg-gradient-to-br flex flex-col relative overflow-hidden" style={{ background: `linear-gradient(135deg, #f9fdf7 0%, #ffffff 50%, #f0f5ea 100%)` }}>
      
      {/* Animated gradient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 right-1/4 w-[400px] h-[400px] rounded-full blur-[100px] opacity-20" style={{ background: SPRING }} />
        <div className="absolute bottom-1/4 left-1/3 w-[350px] h-[350px] rounded-full blur-[100px] opacity-15" style={{ background: SPRING_LIGHT }} />
      </div>

      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(${SPRING}33 1px, transparent 1px), linear-gradient(90deg, ${SPRING}33 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }} />

      {/* Spring green accent line */}
      <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${SPRING}, transparent)` }} />

      {/* Header */}
      <header className="w-full px-6 py-5 flex justify-between items-center max-w-[1440px] mx-auto relative z-10">
        <Link to="/" className="text-xl font-bold tracking-tight text-[#111]" style={{ fontFamily: 'Poppins, sans-serif' }}>
          Demo<span style={{ color: SPRING }}>.</span>
        </Link>
        <div className="flex items-center gap-1 px-2 py-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase" style={{ background: `${SPRING}0f`, border: `1px solid ${SPRING}25` }}>
          <button onClick={() => setLang('en')} className={`px-3 py-1 rounded transition-all ${lang === 'en' ? 'text-white' : 'text-slate-500 hover:text-slate-700'}`} style={{ background: lang === 'en' ? SPRING : 'transparent' }}>ENG</button>
          <button onClick={() => setLang('it')} className={`px-3 py-1 rounded transition-all ${lang === 'it' ? 'text-white' : 'text-slate-500 hover:text-slate-700'}`} style={{ background: lang === 'it' ? SPRING : 'transparent' }}>ITA</button>
        </div>
      </header>

      {/* Form Container */}
      <div className="flex flex-1 items-center justify-center px-6 py-12 relative z-10">
        <div className="w-full max-w-md" style={{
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
                <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
                {lang === 'it' ? 'Nuovo Account' : 'New Account'}
              </div>
              <h1 className="text-3xl font-bold tracking-tight text-[#111]" style={{ fontFamily: 'Poppins, sans-serif' }}>{lang === 'it' ? 'Registrati' : 'Create Account'}</h1>
              <p className="text-slate-500 text-sm mt-2">{lang === 'it' ? 'Unisciti alla nostra community' : 'Join our community'}</p>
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

            <form onSubmit={handleSubmit} className="space-y-4" noValidate>
              <div>
                <label className="text-[11px] uppercase tracking-widest font-bold text-slate-600 block mb-2">{lang === 'it' ? 'Nome Completo' : 'Full Name'}</label>
                <input type="text" name="name" value={form.name} onChange={handle}
                  style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = SPRING; e.target.style.boxShadow = `0 0 0 3px ${SPRING}18` }}
                  onBlur={e => { e.target.style.borderColor = `${SPRING}2a`; e.target.style.boxShadow = 'none' }}
                  placeholder="John Doe" required />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-widest font-bold text-slate-600 block mb-2">{lang === 'it' ? 'Email' : 'Email Address'}</label>
                <input type="email" name="email" value={form.email} onChange={handle}
                  style={inputStyle}
                  onFocus={e => { e.target.style.borderColor = SPRING; e.target.style.boxShadow = `0 0 0 3px ${SPRING}18` }}
                  onBlur={e => { e.target.style.borderColor = `${SPRING}2a`; e.target.style.boxShadow = 'none' }}
                  placeholder="you@example.com" required />
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-widest font-bold text-slate-600 block mb-2">{lang === 'it' ? 'Password' : 'Password'}</label>
                <div className="relative">
                  <input type={showPw ? 'text' : 'password'} name="password" value={form.password} onChange={handle}
                    style={{ ...inputStyle, paddingRight: 44 }}
                    onFocus={e => { e.target.style.borderColor = SPRING; e.target.style.boxShadow = `0 0 0 3px ${SPRING}18` }}
                    onBlur={e => { e.target.style.borderColor = `${SPRING}2a`; e.target.style.boxShadow = 'none' }}
                    placeholder="••••••••" required />
                  <button type="button" onClick={() => setShowPw(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:scale-110 transition-all" style={{ color: showPw ? SPRING : '#9ca3af' }}>
                    <span className="material-symbols-outlined text-[20px]">{showPw ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>

              <div>
                <label className="text-[11px] uppercase tracking-widest font-bold text-slate-600 block mb-2">{lang === 'it' ? 'Conferma Password' : 'Confirm Password'}</label>
                <div className="relative">
                  <input type={showConfirm ? 'text' : 'password'} name="confirm" value={form.confirm} onChange={handle}
                    style={{ ...inputStyle, paddingRight: 44 }}
                    onFocus={e => { e.target.style.borderColor = SPRING; e.target.style.boxShadow = `0 0 0 3px ${SPRING}18` }}
                    onBlur={e => { e.target.style.borderColor = `${SPRING}2a`; e.target.style.boxShadow = 'none' }}
                    placeholder="••••••••" required />
                  <button type="button" onClick={() => setShowConfirm(v => !v)} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:scale-110 transition-all" style={{ color: showConfirm ? SPRING : '#9ca3af' }}>
                    <span className="material-symbols-outlined text-[20px]">{showConfirm ? 'visibility_off' : 'visibility'}</span>
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="w-full py-3.5 px-4 rounded-xl font-bold text-white text-sm uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
                style={{
                  background: `linear-gradient(135deg, ${SPRING}, ${SPRING_DARK})`,
                  boxShadow: `0 4px 15px ${SPRING}30`
                }}
                onMouseEnter={e => e.target.style.boxShadow = `0 6px 25px ${SPRING}40`}
                onMouseLeave={e => e.target.style.boxShadow = `0 4px 15px ${SPRING}30`}>
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                    {lang === 'it' ? 'Creazione...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    <span>{lang === 'it' ? 'Registrati' : 'Sign Up'}</span>
                    <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
                  </>
                )}
              </button>
            </form>

            <div className="my-6 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[10px] uppercase tracking-[0.25em] font-bold text-slate-400">
                {lang === 'it' ? 'oppure' : 'or'}
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <GoogleAuthButton
              text="signup_with"
              onSuccess={handleGoogleSuccess}
              onError={handleGoogleError}
              disabled={loading}
            />

            <p className="text-center text-sm text-slate-600 mt-8">
              {lang === 'it' ? 'Hai già un account? ' : 'Already have an account? '}
              <Link to="/login" className="font-bold hover:underline" style={{ color: SPRING }}>{lang === 'it' ? 'Accedi' : 'Sign In'}</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
