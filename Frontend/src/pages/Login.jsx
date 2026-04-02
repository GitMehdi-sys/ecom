import { useState, useEffect } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useLang } from '../context/LangContext'
import { useAuth } from '../context/AuthContext'
import GoogleAuthButton from '../components/GoogleAuthButton'

const SPRING = '#6db33f'
const SPRING_DARK = '#4a7c2f'
const SPRING_LIGHT = '#8bc34a'

export default function Login() {
  const { lang, setLang } = useLang()
  const { login, loginWithGoogle } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const redirectTo = searchParams.get('redirect')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [cloudflareChecking, setCloudflareChecking] = useState(true)

  useEffect(() => {
    const timer = setTimeout(() => {
      setCloudflareChecking(false)
    }, 1500)
    return () => clearTimeout(timer)
  }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (cloudflareChecking) return
    setError('')
    setLoading(true)
    try {
      const data = await login(email, password)
      navigate(redirectTo && /^\/[a-zA-Z0-9/-]*$/.test(`/${redirectTo}`) ? `/${redirectTo}` : (data.user.role === 'manager' ? '/manager' : '/profile'))
    } catch (err) {
      const msg = err.message || ''
      if (msg.toLowerCase().includes('failed to fetch') || msg.toLowerCase().includes('network') || msg.toLowerCase().includes('load')) {
        setError(lang === 'it' ? 'Impossibile raggiungere il server. Controlla la connessione.' : 'Cannot reach server. Check your connection and ensure the backend is running.')
      } else {
        setError(msg)
      }
    } finally {
      setLoading(false)
    }
  }

  const handleGoogleSuccess = async (response) => {
    if (cloudflareChecking) return
    setError('')
    setLoading(true)
    try {
      const data = await loginWithGoogle(response.credential)
      navigate(redirectTo && /^\/[a-zA-Z0-9/-]*$/.test(`/${redirectTo}`) ? `/${redirectTo}` : (data.user.role === 'manager' ? '/manager' : '/profile'))
    } catch (err) {
      setError(err.message || (lang === 'it' ? 'Accesso Google fallito.' : 'Google sign-in failed.'))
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
    <div className="min-h-screen flex flex-col relative overflow-hidden"
      style={{ background: `linear-gradient(135deg, #f9fdf7 0%, #ffffff 50%, #f0f5ea 100%)` }}>

      {/* Animated gradient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/4 left-1/4 w-[400px] h-[400px] rounded-full blur-[100px] opacity-20" style={{ background: SPRING }} />
        <div className="absolute bottom-1/3 right-1/4 w-[350px] h-[350px] rounded-full blur-[100px] opacity-15" style={{ background: SPRING_LIGHT }} />
      </div>

      {/* Animated grid pattern */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(${SPRING}33 1px, transparent 1px), linear-gradient(90deg, ${SPRING}33 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }} />

      {/* Spring green accent line */}
      <div className="neon-line absolute top-0 left-0 right-0" style={{ background: `linear-gradient(90deg, transparent, ${SPRING}, transparent)`, height: '2px' }} />

      {/* Header */}
      <header className="w-full px-6 py-5 flex justify-between items-center max-w-[1440px] mx-auto relative z-10">
        <Link to="/" className="flex items-center gap-2 group" style={{ fontFamily: 'Poppins, sans-serif' }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center group-hover:scale-110 transition-transform"
            style={{ background: `linear-gradient(135deg, ${SPRING}, ${SPRING_DARK})` }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
              <path d="M17 8C15 6 12 5 9 6c-3 1-5 4-4 7 1 3 4 5 7 4 2-1 3-2 4-4 1-2 1-4 1-5z" fill="white" fillOpacity="0.95"/>
            </svg>
          </div>
          <span className="text-xl font-bold tracking-tight text-[#111]">
            Demo<span style={{ color: SPRING }}>.</span>
          </span>
        </Link>

        <div className="flex items-center gap-1 p-1.5 rounded-full text-[10px] font-bold tracking-widest uppercase"
          style={{ background: `${SPRING}0f`, border: `1px solid ${SPRING}25` }}>
          {['en', 'it'].map(code => (
            <button key={code} onClick={() => setLang(code)}
              className="px-3 py-1.5 rounded-full transition-all duration-300"
              style={{
                background: lang === code ? SPRING : 'transparent',
                color: lang === code ? '#fff' : '#6b7280',
                fontWeight: lang === code ? '700' : '600'
              }}>
              {code === 'en' ? 'ENG' : 'ITA'}
            </button>
          ))}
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
          
          {cloudflareChecking ? (
            <div className="rounded-2xl p-10 flex flex-col items-center justify-center text-center backdrop-blur-xl" style={{
              background: 'rgba(255,255,255,0.92)',
              border: `1px solid ${SPRING}18`,
              boxShadow: `0 20px 60px ${SPRING}15, 0 1px 3px rgba(0,0,0,0.05)`,
            }}>
              <div className="w-16 h-16 rounded-full border-4 border-[#f5f5f5] border-t-orange-500 animate-spin mb-6" />
              <h2 className="text-xl font-bold text-[#111] mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>Verifying you are human...</h2>
              <p className="text-sm text-slate-500 mb-6">This may take a few seconds.</p>
              <div className="flex items-center gap-2 pt-6 border-t border-slate-100 w-full justify-center opacity-60">
                <span className="text-[10px] uppercase font-bold tracking-widest text-slate-400">Secured by Cloudflare</span>
              </div>
            </div>
          ) : (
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
                  {lang === 'it' ? 'Accesso Sicuro' : 'Secure Access'}
                </div>
                <h1 className="text-3xl font-bold tracking-tight text-[#111]" style={{ fontFamily: 'Poppins, sans-serif' }}>
                  {lang === 'it' ? 'Bentornato' : 'Welcome Back'}
                </h1>
                <p className="text-slate-500 text-sm mt-2">{lang === 'it' ? 'Accedi al tuo account' : 'Sign in to your account'}</p>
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
                  <label className="text-[11px] uppercase tracking-widest font-bold text-slate-600 block mb-2.5">{lang === 'it' ? 'Email' : 'Email Address'}</label>
                  <input
                    type="email" value={email} onChange={e => setEmail(e.target.value)}
                    style={inputStyle}
                    onFocus={e => {
                      e.target.style.borderColor = SPRING
                      e.target.style.boxShadow = `0 0 0 3px ${SPRING}18`
                      e.target.style.background = `${SPRING}18`
                    }}
                    onBlur={e => {
                      e.target.style.borderColor = `${SPRING}2a`
                      e.target.style.boxShadow = 'none'
                      e.target.style.background = `${SPRING}12`
                    }}
                    placeholder="you@example.com" required />
                </div>

                <div>
                  <label className="text-[11px] uppercase tracking-widest font-bold text-slate-600 block mb-2.5">{lang === 'it' ? 'Password' : 'Password'}</label>
                  <div className="relative">
                    <input
                      type={showPw ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                      style={{ ...inputStyle, paddingRight: 44 }}
                      onFocus={e => {
                        e.target.style.borderColor = SPRING
                        e.target.style.boxShadow = `0 0 0 3px ${SPRING}18`
                        e.target.style.background = `${SPRING}18`
                      }}
                      onBlur={e => {
                        e.target.style.borderColor = `${SPRING}2a`
                        e.target.style.boxShadow = 'none'
                        e.target.style.background = `${SPRING}12`
                      }}
                      placeholder="••••••••" required />
                    <button type="button" onClick={() => setShowPw(v => !v)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition-colors hover:scale-110"
                      style={{ color: showPw ? SPRING : '#9ca3af' }}>
                      <span className="material-symbols-outlined text-[20px]">{showPw ? 'visibility_off' : 'visibility'}</span>
                    </button>
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <Link to="/forgot-password"
                    className="text-[11px] uppercase tracking-widest font-bold hover:underline transition-colors"
                    style={{ color: SPRING }}>
                    {lang === 'it' ? 'Password Dimenticata?' : 'Forgot Password?'}
                  </Link>
                </div>

                <button type="submit" disabled={loading} className="w-full py-3.5 px-4 rounded-xl font-bold text-white text-sm uppercase tracking-widest transition-all duration-300 flex items-center justify-center gap-2 group disabled:opacity-50"
                  style={{
                    background: `linear-gradient(135deg, ${SPRING}, ${SPRING_DARK})`,
                    boxShadow: `0 4px 15px ${SPRING}30`,
                    hover: 'scale(1.02)'
                  }}
                  onMouseEnter={e => e.target.style.boxShadow = `0 6px 25px ${SPRING}40`}
                  onMouseLeave={e => e.target.style.boxShadow = `0 4px 15px ${SPRING}30`}>
                  {loading ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      {lang === 'it' ? 'Accesso...' : 'Signing in...'}
                    </>
                  ) : (
                    <>
                      <span>{lang === 'it' ? 'Accedi' : 'Sign In'}</span>
                      <span className="material-symbols-outlined text-[18px] group-hover:translate-x-1 transition-transform">arrow_forward</span>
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
                text="signin_with"
                onSuccess={handleGoogleSuccess}
                onError={handleGoogleError}
                disabled={loading || cloudflareChecking}
              />

              <p className="text-center text-sm text-slate-600 mt-8">
                {lang === 'it' ? 'Non hai un account? ' : "Don't have an account? "}
                <Link to="/register" className="font-bold hover:underline" style={{ color: SPRING }}>{lang === 'it' ? 'Registrati' : 'Sign Up'}</Link>
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
