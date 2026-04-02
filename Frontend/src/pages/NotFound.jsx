import { useNavigate } from 'react-router-dom'
import { useLang } from '../context/LangContext'

const SPRING = '#6db33f'
const SPRING_DARK = '#4a7c2f'
const SPRING_LIGHT = '#8bc34a'

export default function NotFound() {
  const navigate = useNavigate()
  const { lang } = useLang()

  return (
    <div className="min-h-screen bg-gradient-to-br flex flex-col items-center justify-center gap-6 px-6 relative overflow-hidden" style={{ background: `linear-gradient(135deg, #f9fdf7 0%, #ffffff 50%, #f0f5ea 100%)` }}>
      
      {/* Animated gradient orbs */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-1/3 left-1/4 w-[400px] h-[400px] rounded-full blur-[100px] opacity-15" style={{ background: SPRING }} />
        <div className="absolute bottom-1/3 right-1/4 w-[350px] h-[350px] rounded-full blur-[100px] opacity-10" style={{ background: SPRING_LIGHT }} />
      </div>

      {/* Grid pattern */}
      <div className="absolute inset-0 opacity-[0.02] pointer-events-none"
        style={{
          backgroundImage: `linear-gradient(${SPRING}33 1px, transparent 1px), linear-gradient(90deg, ${SPRING}33 1px, transparent 1px)`,
          backgroundSize: '40px 40px'
        }} />

      <div className="text-center max-w-lg relative z-10" style={{
        animation: 'fadeIn 0.8s cubic-bezier(0.34,1.56,0.64,1) forwards',
        opacity: 0
      }}>
        <style>{`
          @keyframes fadeIn {
            from { opacity: 0; transform: translateY(10px); }
            to { opacity: 1; transform: translateY(0); }
          }
        `}</style>

        {/* 404 Icon */}
        <div className="w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-8" style={{
          background: `linear-gradient(135deg, ${SPRING}15, ${SPRING_LIGHT}08)`,
          border: `2px solid ${SPRING}20`,
          boxShadow: `0 0 40px ${SPRING}15`
        }}>
          <p className="text-7xl font-black text-transparent bg-clip-text" style={{
            fontFamily: 'Poppins, sans-serif',
            backgroundImage: `linear-gradient(135deg, ${SPRING}, ${SPRING_DARK})`
          }}>404</p>
        </div>

        <h1 className="text-4xl font-bold text-[#111] mb-3" style={{ fontFamily: 'Poppins, sans-serif' }}>
          {lang === 'it' ? 'Pagina non trovata' : 'Page Not Found'}
        </h1>

        <p className="text-slate-600 text-lg mb-8 leading-relaxed max-w-sm mx-auto">
          {lang === 'it' 
            ? 'La pagina che cerchi potrebbe essere stata spostata o non esiste più.' 
            : 'The page you\'re looking for might have been moved or doesn\'t exist.'}
        </p>

        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <button onClick={() => navigate('/')} className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-bold text-white text-sm uppercase tracking-widest transition-all duration-300"
            style={{
              background: `linear-gradient(135deg, ${SPRING}, ${SPRING_DARK})`,
              boxShadow: `0 4px 15px ${SPRING}30`
            }}
            onMouseEnter={e => e.target.style.boxShadow = `0 6px 25px ${SPRING}40`}
            onMouseLeave={e => e.target.style.boxShadow = `0 4px 15px ${SPRING}30`}>
            <span className="material-symbols-outlined text-[18px]">home</span>
            {lang === 'it' ? 'Torna alla Home' : 'Back to Home'}
          </button>
          
          <button onClick={() => navigate(-1)} className="inline-flex items-center justify-center gap-2 px-8 py-3.5 rounded-xl font-bold text-sm uppercase tracking-widest border transition-all duration-300" style={{
            color: SPRING,
            background: `${SPRING}0f`,
            border: `1.5px solid ${SPRING}30`
          }}
            onMouseEnter={e => e.target.style.background = `${SPRING}18`}
            onMouseLeave={e => e.target.style.background = `${SPRING}0f`}>
            <span className="material-symbols-outlined text-[18px]">arrow_back</span>
            {lang === 'it' ? 'Indietro' : 'Go Back'}
          </button>
        </div>

        {/* Decorative elements */}
        <div className="mt-16 space-y-3 text-sm text-slate-500">
          <p>{lang === 'it' ? 'Errore HTTP' : 'HTTP Error'}: 404</p>
          <p className="text-xs opacity-60">{lang === 'it' ? 'Risorsa non trovata' : 'Resource Not Found'}</p>
        </div>
      </div>
    </div>
  )
}