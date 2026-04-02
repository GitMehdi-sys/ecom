import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLang } from '../context/LangContext'

const SPRING = '#6db33f'

const LEGAL_CONTENT = {
  shipping: {
    en: { title: 'Shipping Policy', body: 'All orders are processed within 1–2 business days. Standard delivery takes 24–48 hours from our hub. Express options are available at checkout. International shipments may be subject to customs duties. Demo Precision is not responsible for delays caused by customs or carrier issues.' },
    it: { title: 'Politica di Spedizione', body: 'Tutti gli ordini vengono elaborati entro 1–2 giorni lavorativi. La consegna standard richiede 24–48 ore dal nostro hub. Opzioni express disponibili al checkout. Le spedizioni internazionali possono essere soggette a dazi doganali. Demo Precision non è responsabile per ritardi causati dalla dogana o dai corrieri.' },
  },
  privacy: {
    en: { title: 'Privacy & GDPR', body: 'We collect only the data necessary to process your orders and improve our services. Your data is never sold to third parties. Under GDPR, you have the right to access, correct, or delete your personal data at any time. For requests, contact privacy@demo.com. Data is stored on EU-based servers compliant with ISO 27001.' },
    it: { title: 'Privacy e GDPR', body: 'Raccogliamo solo i dati necessari per elaborare i tuoi ordini e migliorare i nostri servizi. I tuoi dati non vengono mai venduti a terzi. Ai sensi del GDPR, hai il diritto di accedere, correggere o eliminare i tuoi dati personali in qualsiasi momento. Per richieste, contatta privacy@demo.com. I dati sono archiviati su server UE conformi a ISO 27001.' },
  },
  terms: {
    en: { title: 'Terms of Service', body: 'By using this platform you agree to our terms. All products are sold for professional and industrial use. Warranties are valid for 24 months from purchase. Returns are accepted within 14 days of delivery in original condition. Demo Precision reserves the right to modify pricing and availability without prior notice. Disputes are governed by Swiss law.' },
    it: { title: 'Termini di Servizio', body: "Utilizzando questa piattaforma accetti i nostri termini. Tutti i prodotti sono venduti per uso professionale e industriale. Le garanzie sono valide per 24 mesi dall'acquisto. I resi sono accettati entro 14 giorni dalla consegna nelle condizioni originali. Demo Precision si riserva il diritto di modificare prezzi e disponibilità senza preavviso. Le controversie sono regolate dalla legge svizzera." },
  },
  support: {
    en: { title: 'Technical Support', body: '24/7 dedicated engineering support for enterprise clients. Our team handles hardware troubleshooting, firmware updates, integration issues and RMA requests. Average first-response time is under 1 hour for priority accounts.', email: 'support@demo.com', emailLabel: 'Contact Support' },
    it: { title: 'Supporto Tecnico', body: 'Supporto ingegneristico dedicato 24/7 per clienti enterprise. Il nostro team gestisce risoluzione guasti hardware, aggiornamenti firmware, problemi di integrazione e richieste RMA. Il tempo medio di prima risposta è inferiore a 1 ora per gli account prioritari.', email: 'support@demo.com', emailLabel: 'Contatta il Supporto' },
  },
  docs: {
    en: { title: 'Documentation', body: 'Access our full developer portal including REST API references, hardware datasheets, low-level drivers, SDK packages, integration guides and protocol specifications for all Demo Precision products.', email: 'docs@demo.com', emailLabel: 'Request Documentation' },
    it: { title: 'Documentazione', body: 'Accedi al nostro portale sviluppatori completo con riferimenti API REST, datasheet hardware, driver di basso livello, pacchetti SDK, guide di integrazione e specifiche di protocollo per tutti i prodotti Demo Precision.', email: 'docs@demo.com', emailLabel: 'Richiedi Documentazione' },
  },
}

export default function Footer() {
  const { t, lang } = useLang()
  const f = t.footer
  const navigate = useNavigate()
  const [modal, setModal] = useState(null)

  const open = (key) => setModal(LEGAL_CONTENT[key][lang])

  return (
    <footer style={{ background: '#0d1117', color: 'white', borderTop: '1px solid rgba(109,179,63,0.12)' }}>

      {/* Spring green top accent */}
      <div className="h-[2px]" style={{ background: 'linear-gradient(90deg, transparent, #6db33f, #8fcc5a, #4a7c2f, transparent)' }} />



      <div className="max-w-[1440px] mx-auto px-8 pt-14 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 mb-12">

          {/* Brand */}
          <div className="md:col-span-2">
            <div className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: 'linear-gradient(135deg, #6db33f, #4a7c2f)' }}>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none">
                  <path d="M17 8C15 6 12 5 9 6c-3 1-5 4-4 7 1 3 4 5 7 4 2-1 3-2 4-4 1-2 1-4 1-5z" fill="white" fillOpacity="0.9"/>
                  <path d="M12 22c0 0-2-4-2-8s2-8 2-8" stroke="white" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
              </div>
              <h2 className="text-2xl font-bold tracking-tighter text-white" style={{ fontFamily: 'Space Grotesk' }}>
                Demo<span style={{ color: SPRING }}>.</span>
              </h2>
            </div>
            <p className="text-xs leading-relaxed text-[#6b7280] max-w-sm mb-6">{f.tagline}</p>
            <div className="flex gap-2">
              {[
                { href: 'https://demo.com', icon: 'language', rel: 'noreferrer', target: '_blank' },
                { href: 'mailto:support@demo.com', icon: 'mail' },
                { href: 'tel:+1234567890', icon: 'phone_in_talk' },
              ].map((s, i) => (
                <a key={i} href={s.href} target={s.target} rel={s.rel}
                  className="w-9 h-9 rounded-lg flex items-center justify-center transition-all border"
                  style={{ color: '#6b7280', borderColor: 'rgba(255,255,255,0.08)' }}
                  onMouseEnter={e => { e.currentTarget.style.color = SPRING; e.currentTarget.style.borderColor = 'rgba(109,179,63,0.3)'; e.currentTarget.style.background = 'rgba(109,179,63,0.08)' }}
                  onMouseLeave={e => { e.currentTarget.style.color = '#6b7280'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.background = '' }}>
                  <span className="material-symbols-outlined text-[18px]">{s.icon}</span>
                </a>
              ))}
            </div>
          </div>

          {/* Corporate */}
          <div className="flex flex-col gap-3">
            <span className="text-[10px] font-bold text-white uppercase tracking-widest mb-1">{f.corporate}</span>
            {[
              { label: f.techSupport, action: () => open('support') },
              { label: f.docs,        action: () => open('docs') },
              { label: lang === 'it' ? 'Il Mio Account' : 'My Account', action: () => navigate('/profile') },
            ].map((item, i) => (
              <button key={i} onClick={item.action}
                className="text-xs text-[#6b7280] transition-colors text-left uppercase tracking-widest"
                onMouseEnter={e => e.currentTarget.style.color = SPRING}
                onMouseLeave={e => e.currentTarget.style.color = '#6b7280'}>
                {item.label}
              </button>
            ))}
          </div>

          {/* Legal */}
          <div className="flex flex-col gap-3">
            <span className="text-[10px] font-bold text-white uppercase tracking-widest mb-1">{f.legal}</span>
            {[
              { label: f.shipping, key: 'shipping' },
              { label: f.privacy,  key: 'privacy' },
              { label: f.terms,    key: 'terms' },
            ].map((item, i) => (
              <button key={i} onClick={() => open(item.key)}
                className="text-xs text-[#6b7280] transition-colors text-left uppercase tracking-widest"
                onMouseEnter={e => e.currentTarget.style.color = SPRING}
                onMouseLeave={e => e.currentTarget.style.color = '#6b7280'}>
                {item.label}
              </button>
            ))}
          </div>
        </div>
 
        {/* Inline Detail Section */}
        {modal && (
          <div className="mb-12 p-8 rounded-2xl border animate-in fade-in slide-in-from-bottom-4 duration-500"
            style={{ 
              background: 'rgba(255,255,255,0.03)', 
              borderColor: 'rgba(109,179,63,0.2)',
              backdropFilter: 'blur(10px)'
            }}>
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-white" style={{ fontFamily: 'Space Grotesk' }}>{modal.title}</h3>
              <button onClick={() => setModal(null)}
                className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 flex items-center justify-center transition-colors group">
                <span className="material-symbols-outlined text-[18px] text-slate-400 group-hover:text-white transition-colors">close</span>
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-[1fr_auto] gap-8 items-start">
              <p className="text-sm text-slate-400 leading-relaxed max-w-2xl">{modal.body}</p>
              {modal.email && (
                <a href={`mailto:${modal.email}`}
                  className="flex items-center gap-4 p-5 rounded-2xl bg-[#6db33f10] border border-[#6db33f20] hover:border-[#6db33f50] transition-all group min-w-[280px]">
                  <div className="w-10 h-10 rounded-xl bg-[#6db33f20] flex items-center justify-center">
                    <span className="material-symbols-outlined text-[20px]" style={{ color: SPRING }}>mail</span>
                  </div>
                  <div className="flex-1">
                    <p className="text-[10px] font-black uppercase tracking-wider text-slate-500 mb-0.5">{modal.emailLabel}</p>
                    <p className="text-[13px] font-bold text-white group-hover:text-[#6db33f] transition-colors">{modal.email}</p>
                  </div>
                  <span className="material-symbols-outlined text-slate-600 text-[18px] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform">open_in_new</span>
                </a>
              )}
            </div>
          </div>
        )}

        <div className="pt-6 flex flex-col sm:flex-row justify-between items-center gap-3"
          style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-[10px] uppercase tracking-widest text-[#6b7280]">{f.copyright}</p>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full animate-pulse" style={{ background: SPRING }} />
            <span className="text-[10px] uppercase tracking-widest text-[#6b7280]">
              {lang === 'it' ? 'Tutti i sistemi operativi' : 'All systems operational'}
            </span>
          </div>
        </div>
      </div>
    </footer>
  )
}
