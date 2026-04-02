import { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { useLang } from '../context/LangContext'

const SPRING = '#6db33f'
const SPRING_DARK = '#4a7c2f'
const SPRING_LIGHT = '#8bc34a'

export default function VerifyEmail() {
  const { token } = useParams()
  const { lang } = useLang()
  const [status, setStatus] = useState('verifying')

  useEffect(() => {
    fetch(`${import.meta.env.VITE_API_URL || '/api'}/auth/verify/${token}`)
      .then(res => setStatus(res.ok ? 'success' : 'error'))
      .catch(() => setStatus('error'))
  }, [token])

  return (
    <div className="min-h-screen bg-gradient-to-br flex items-center justify-center px-6 relative overflow-hidden" style={{ background: `linear-gradient(135deg, #f9fdf7 0%, #ffffff 50%, #f0f5ea 100%)` }}>
      
      {/* Animated gradient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/3 w-[450px] h-[450px] rounded-full blur-[100px] opacity-20" style={{ background: SPRING }} />
        <div className="absolute bottom-1/4 right-1/3 w-[350px] h-[350px] rounded-full blur-[100px] opacity-15" style={{ background: SPRING_LIGHT }} />
      </div>

      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(${SPRING}33 1px, transparent 1px), linear-gradient(90deg, ${SPRING}33 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }} />

      {/* Spring green accent line */}
      <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: `linear-gradient(90deg, transparent, ${SPRING}, transparent)` }} />

      <div className="text-center max-w-md relative z-10" style={{
        animation: 'fadeInUp 0.8s cubic-bezier(0.34,1.56,0.64,1) forwards',
        opacity: 0
      }}>
        <style>{`
          @keyframes fadeInUp {
            from { opacity: 0; transform: translateY(20px); }
            to { opacity: 1; transform: translateY(0); }
          }
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          .spin-slow { animation: spin 2s linear infinite; }
        `}</style>

        {status === 'verifying' && (
          <div className="backdrop-blur-xl rounded-2xl p-12" style={{
            background: 'rgba(255,255,255,0.92)',
            border: `1px solid ${SPRING}18`,
            boxShadow: `0 20px 60px ${SPRING}15`
          }}>
            <div className="w-20 h-20 rounded-full mx-auto mb-6 flex items-center justify-center spin-slow" style={{
              border: `3px solid ${SPRING}30`,
              borderTopColor: SPRING,
            }} />
            <h2 className="text-2xl font-bold text-[#111] mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>
              {lang === 'it' ? 'Verifica in corso...' : 'Verifying your email...'}
            </h2>
            <p className="text-slate-500 text-sm">{lang === 'it' ? 'Attendere mentre verifichiamo il tuo account' : 'Please wait while we verify your account'}</p>
          </div>
        )}

        {status === 'success' && (
          <div className="backdrop-blur-xl rounded-2xl p-12" style={{
            background: 'rgba(255,255,255,0.92)',
            border: `1px solid ${SPRING}18`,
            boxShadow: `0 20px 60px ${SPRING}15`
          }}>
            <div className="w-24 h-24 rounded-full flex items-center justify-center mx-auto mb-6" style={{
              background: `${SPRING}15`,
              border: `2px solid ${SPRING}30`,
              boxShadow: `0 0 40px ${SPRING}25`
            }}>
              <span className="material-symbols-outlined text-5xl" style={{ color: SPRING, fontVariationSettings: "'FILL' 1" }}>mark_email_read</span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest mb-5" style={{
              background: `${SPRING}15`,
              border: `1px solid ${SPRING}30`,
              color: SPRING
            }}>
              <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
              {lang === 'it' ? 'Verificazione Completata' : 'Verification Complete'}
            </div>

            <h2 className="text-3xl font-bold text-[#111] mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
              {lang === 'it' ? 'Email Verificata!' : "You're All Set!"}
            </h2>

            <p className="text-slate-600 text-sm mb-8 leading-relaxed">
              {lang === 'it'
                ? "La tua email è stata confermata. Il tuo account è ora attivo e pronto all'uso."
                : 'Your email has been confirmed. Your account is now active and ready to use.'}
            </p>

            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/products" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-white text-sm uppercase tracking-widest transition-all duration-300"
                style={{
                  background: `linear-gradient(135deg, ${SPRING}, ${SPRING_DARK})`,
                  boxShadow: `0 4px 15px ${SPRING}30`
                }}
                onMouseEnter={e => e.currentTarget.style.boxShadow = `0 6px 25px ${SPRING}40`}
                onMouseLeave={e => e.currentTarget.style.boxShadow = `0 4px 15px ${SPRING}30`}>
                <span className="material-symbols-outlined text-[18px]">storefront</span>
                {lang === 'it' ? 'Scopri Prodotti' : 'Browse Products'}
              </Link>
              <Link to="/login" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-sm uppercase tracking-widest border transition-all duration-300" style={{
                color: SPRING,
                background: `${SPRING}0f`,
                border: `1.5px solid ${SPRING}30`
              }}
                onMouseEnter={e => e.currentTarget.style.background = `${SPRING}18`}
                onMouseLeave={e => e.currentTarget.style.background = `${SPRING}0f`}>
                <span className="material-symbols-outlined text-[18px]">login</span>
                {lang === 'it' ? 'Accedi' : 'Sign In'}
              </Link>
            </div>
          </div>
        )}

        {status === 'error' && (
          <div className="backdrop-blur-xl rounded-2xl p-12" style={{
            background: 'rgba(255,255,255,0.92)',
            border: '1px solid rgba(239,68,68,0.2)',
            boxShadow: '0 20px 60px rgba(239,68,68,0.1)'
          }}>
            <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6" style={{
              background: 'rgba(239,68,68,0.15)',
              border: '2px solid rgba(239,68,68,0.3)'
            }}>
              <span className="material-symbols-outlined text-5xl text-red-500" style={{ fontVariationSettings: "'FILL' 1" }}>error</span>
            </div>

            <h2 className="text-2xl font-bold text-[#111] mb-2" style={{ fontFamily: 'Poppins, sans-serif' }}>
              {lang === 'it' ? 'Verifica Fallita' : 'Verification Failed'}
            </h2>

            <p className="text-slate-600 text-sm mb-8">
              {lang === 'it' ? 'Il token non è valido o è scaduto. Prova a registrarti di nuovo.' : 'The token is invalid or has expired. Please try signing up again.'}
            </p>

            <Link to="/login" className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl font-bold text-white text-sm uppercase tracking-widest transition-all duration-300" style={{
              background: `linear-gradient(135deg, ${SPRING}, ${SPRING_DARK})`,
              boxShadow: `0 4px 15px ${SPRING}30`
            }}
              onMouseEnter={e => e.currentTarget.style.boxShadow = `0 6px 25px ${SPRING}40`}
              onMouseLeave={e => e.currentTarget.style.boxShadow = `0 4px 15px ${SPRING}30`}>
              {lang === 'it' ? 'Torna al Login' : 'Back to Login'}
              <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
            </Link>
          </div>
        )}
      </div>
    </div>
  )
}