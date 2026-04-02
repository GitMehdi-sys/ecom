import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useLang } from '../context/LangContext'
import { useCart } from '../context/CartContext'
import { useAuth, secureFetch } from '../context/AuthContext'
import { useNotifications } from '../context/NotificationContext'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import { loadStripe } from '@stripe/stripe-js'
import { Elements, PaymentElement, useStripe, useElements } from '@stripe/react-stripe-js'
import { PayPalScriptProvider, PayPalButtons } from '@paypal/react-paypal-js'

import { colorName } from '../utils/colors'

const stripePromise = loadStripe(import.meta.env.VITE_STRIPE_PUBLIC_KEY || 'pk_test_placeholder')

const StripeForm = ({ onSuccess, onError, grandTotal }) => {
  const stripe = useStripe()
  const elements = useElements()
  const [loading, setLoading] = useState(false)
  const [errorMsg, setErrorMsg] = useState('')
  const { lang } = useLang()

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!stripe || !elements) return
    setLoading(true); setErrorMsg('')
    const { error, paymentIntent } = await stripe.confirmPayment({ elements, redirect: 'if_required' })
    if (error) { setErrorMsg(error.message); onError?.(error.message); setLoading(false) }
    else if (paymentIntent?.status === 'succeeded') onSuccess(paymentIntent.id)
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <PaymentElement options={{ layout: 'tabs' }} />
      {errorMsg && <div className="text-red-400 text-sm">{errorMsg}</div>}
      <button disabled={!stripe || loading} type="submit" className="btn-primary w-full justify-center disabled:opacity-50">
        {loading ? (lang === 'it' ? 'Elaborazione...' : 'Processing...') : (lang === 'it' ? `Paga €${grandTotal}` : `Pay €${grandTotal}`)}
      </button>
    </form>
  )
}

const DELIVERY_STEPS = [
  { key: 'processing', icon: 'inventory_2', en: 'Order Placed', it: 'Ordine Ricevuto', desc_en: 'Your order has been received and is being prepared.', desc_it: 'Il tuo ordine è stato ricevuto e viene preparato.' },
  { key: 'confirmed', icon: 'verified', en: 'Confirmed', it: 'Confermato', desc_en: 'Order confirmed and ready for dispatch.', desc_it: 'Ordine confermato e pronto per la spedizione.' },
  { key: 'in_transit', icon: 'local_shipping', en: 'In Transit', it: 'In Transito', desc_en: 'Your package is on its way.', desc_it: 'Il tuo pacco è in viaggio.' },
  { key: 'delivered', icon: 'where_to_vote', en: 'Delivered', it: 'Consegnato', desc_en: 'Package delivered successfully.', desc_it: 'Pacco consegnato con successo.' },
]
const STATUS_ORDER = ['processing', 'confirmed', 'in_transit', 'delivered']

const downloadTicket = (order, lang) => {
  const id = order._id?.slice(-8).toUpperCase()
  const date = new Date(order.createdAt).toLocaleDateString(lang === 'it' ? 'it-IT' : 'en-GB', { year: 'numeric', month: 'long', day: 'numeric' })
  const rows = (order.items || []).map(i => `
    <tr>
      <td style="padding:10px 0;border-bottom:1px solid #f0eded;font-size:13px;color:#1b1c1c;">${i.productName || i.name || '—'}</td>
      <td style="padding:10px 0;border-bottom:1px solid #f0eded;font-size:13px;text-align:center;color:#555;">${i.quantity ?? i.qty ?? 1}</td>
      <td style="padding:10px 0;border-bottom:1px solid #f0eded;font-size:13px;text-align:right;font-weight:700;color:#4e9b1e;">€${((i.price ?? 0) * (i.quantity ?? i.qty ?? 1)).toFixed(2)}</td>
    </tr>`).join('')
  const html = `<!DOCTYPE html><html><head><meta charset="utf-8"/>
  <title>Receipt ${id}</title>
  <style>
    *{margin:0;padding:0;box-sizing:border-box;}
    body{font-family:'Segoe UI',Arial,sans-serif;background:#f8f9fb;display:flex;justify-content:center;padding:40px 20px;}
    .card{background:#fff;border-radius:16px;padding:48px;max-width:560px;width:100%;box-shadow:0 4px 32px rgba(0,0,0,0.08);}
    .logo{color:#4e9b1e;font-size:28px;font-weight:800;letter-spacing:-1px;}
    .logo span{color:#0088ff;}
    .sub{font-size:10px;text-transform:uppercase;letter-spacing:3px;color:#94a3b8;margin-top:4px;}
    .badge{display:inline-block;background:#4e9b1e;color:#fff;font-size:10px;font-weight:700;letter-spacing:2px;text-transform:uppercase;padding:4px 12px;border-radius:20px;margin:24px 0 8px;}
    .order-id{font-size:22px;font-weight:800;color:#1b1c1c;font-family:monospace;}
    .date{font-size:12px;color:#94a3b8;margin-top:4px;}
    hr{border:none;border-top:1px solid #f0eded;margin:24px 0;}
    table{width:100%;border-collapse:collapse;}
    th{font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:#94a3b8;padding-bottom:10px;text-align:left;}
    th:nth-child(2){text-align:center;}th:last-child{text-align:right;}
    .totals td{font-size:12px;color:#555;padding:4px 0;}
    .totals td:last-child{text-align:right;}
    .grand td{font-size:16px;font-weight:800;color:#4e9b1e;padding-top:14px;}
    .grand td:last-child{text-align:right;}
    .ship{background:#f8f9fb;border-radius:10px;padding:16px 20px;margin-top:24px;}
    .ship-label{font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:#94a3b8;margin-bottom:8px;}
    .ship-val{font-size:13px;color:#1b1c1c;font-weight:600;}
    .footer{text-align:center;font-size:10px;color:#94a3b8;text-transform:uppercase;letter-spacing:2px;margin-top:32px;}
    @media print{body{background:#fff;padding:0;}.card{box-shadow:none;border-radius:0;padding:32px;}}
  </style>
  </head><body><div class="card">
    <div class="logo">Demo<span>.</span></div>
    <div class="sub">Precision Engineering</div>
    <hr/>
    <div class="badge">${lang === 'it' ? 'Ricevuta Ordine' : 'Order Receipt'}</div>
    <div class="order-id">#${id}</div>
    <div class="date">${lang === 'it' ? 'Data' : 'Date'}: ${date}</div>
    <hr/>
    <table>
      <thead><tr>
        <th>${lang === 'it' ? 'Prodotto' : 'Product'}</th>
        <th>${lang === 'it' ? 'Qtà' : 'Qty'}</th>
        <th>${lang === 'it' ? 'Totale' : 'Total'}</th>
      </tr></thead>
      <tbody>${rows}</tbody>
    </table>
    <hr/>
    <table class="totals">
      <tr><td>${lang === 'it' ? 'Subtotale' : 'Subtotal'}</td><td>€${(order.subtotal ?? 0).toFixed(2)}</td></tr>
      <tr><td>${lang === 'it' ? 'Spedizione' : 'Shipping'}</td><td>€${(order.shippingCost ?? 24).toFixed(2)}</td></tr>
      <tr><td>${lang === 'it' ? 'Tasse (21%)' : 'Taxes (21%)'}</td><td>€${(order.taxes ?? 0).toFixed(2)}</td></tr>
    </table>
    <table class="grand"><tr><td>${lang === 'it' ? 'Totale Pagato' : 'Total Paid'}</td><td>€${(order.total ?? 0).toFixed(2)}</td></tr></table>
    ${order.shipping ? `<div class="ship"><div class="ship-label">${lang === 'it' ? 'Indirizzo di Spedizione' : 'Shipping Address'}</div><div class="ship-val">${order.shipping.name}<br/>${order.shipping.address}, ${order.shipping.city} ${order.shipping.postalCode}</div></div>` : ''}
    <div class="footer">© ${new Date().getFullYear()} Demo Precision — ${lang === 'it' ? 'Grazie per il tuo acquisto' : 'Thank you for your purchase'}</div>
  </div></body></html>`
  const w = window.open('', '_blank', 'width=680,height=820')
  w.document.write(html)
  w.document.close()
  w.onload = () => { w.focus(); w.print() }
}

const DeliveryStep = ({ orderData, lang, navigate }) => {
  const currentIdx = STATUS_ORDER.indexOf(orderData.status || 'processing')
  return (
    <div className="space-y-8 animate-fade-up">
      <div className="flex items-center gap-4 pb-6 border-b border-[#4e9b1e]/10">
        <div className="w-14 h-14 rounded-full flex items-center justify-center flex-shrink-0" style={{ background: 'rgba(16,185,129,0.15)', border: '1px solid rgba(16,185,129,0.3)' }}>
          <span className="material-symbols-outlined text-emerald-400 text-3xl" style={{ fontVariationSettings: "'FILL' 1" }}>verified</span>
        </div>
        <div>
          <h2 className="text-2xl font-bold text-[#1b1c1c]" style={{ fontFamily: 'Space Grotesk' }}>
            {lang === 'it' ? 'Pagamento Confermato!' : 'Payment Confirmed!'}
          </h2>
          <p className="text-slate-500 text-sm mt-0.5">
            {lang === 'it' ? 'Ordine' : 'Order'} <span className="font-mono font-bold text-[#8ad955]">#{orderData._id?.slice(-8).toUpperCase()}</span>
          </p>
        </div>
      </div>

      <div>
        <p className="text-[10px] font-bold uppercase tracking-widest text-slate-500 mb-6">
          {lang === 'it' ? 'Stato Consegna' : 'Delivery Status'}
        </p>
        <div className="relative">
          <div className="absolute left-5 top-5 bottom-5 w-[2px] bg-[#4e9b1e]/10" />
          <div className="absolute left-5 top-5 w-[2px] bg-emerald-500 transition-all duration-700"
            style={{ height: currentIdx === 0 ? '0%' : `${(currentIdx / (DELIVERY_STEPS.length - 1)) * 100}%` }} />
          <div className="space-y-6 relative">
            {DELIVERY_STEPS.map((s, i) => {
              const done = i <= currentIdx
              const active = i === currentIdx
              return (
                <div key={s.key} className="flex items-start gap-5">
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-all duration-500 ${
                    done ? 'bg-emerald-500 border-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]' : 'bg-white border-[#4e9b1e]/15'
                  }`}>
                    <span className={`material-symbols-outlined text-[18px] ${done ? 'text-white' : 'text-slate-300'}`}
                      style={{ fontVariationSettings: done ? "'FILL' 1" : "'FILL' 0" }}>{s.icon}</span>
                  </div>
                  <div className={`pt-1.5 ${done ? 'opacity-100' : 'opacity-40'}`}>
                    <p className={`text-sm font-bold ${done ? (active ? 'text-emerald-500' : 'text-[#1b1c1c]') : 'text-slate-400'}`}
                      style={{ fontFamily: 'Space Grotesk' }}>
                      {lang === 'it' ? s.it : s.en}
                      {active && (
                        <span className="ml-2 inline-flex items-center gap-1 text-[9px] font-bold uppercase tracking-widest bg-emerald-500/15 text-emerald-500 border border-emerald-500/25 rounded-full px-2 py-0.5">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          {lang === 'it' ? 'Attuale' : 'Current'}
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5">{lang === 'it' ? s.desc_it : s.desc_en}</p>
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <button onClick={() => downloadTicket(orderData, lang)}
          className="flex items-center justify-center gap-2 py-3 px-6 rounded-xl font-bold text-[11px] tracking-widest uppercase transition-all border border-[#4e9b1e]/15 text-[#8ad955] hover:bg-[#4e9b1e]/06 active:scale-95">
          <span className="material-symbols-outlined text-[18px]">download</span>
          {lang === 'it' ? 'Scarica Ricevuta' : 'Download Receipt'}
        </button>
        <button onClick={() => navigate('/profile')} className="btn-primary justify-center">
          <span className="material-symbols-outlined text-[16px]">account_circle</span>
          {lang === 'it' ? 'I Miei Ordini' : 'My Orders'}
        </button>
      </div>
    </div>
  )
}

export default function Checkout() {
  const { t, lang } = useLang()
  const { cart, removeFromCart, updateQty, clearCart } = useCart()
  const { token, isAuthenticated } = useAuth()
  const { refresh: refreshNotifications } = useNotifications()
  const navigate = useNavigate()
  const c = t.checkout

  const [step, setStep] = useState(1)
  const [submitAttempted, setSubmitAttempted] = useState(false)
  const [payMethod, setPayMethod] = useState('card')
  const [shipping, setShipping] = useState({ firstName: '', lastName: '', address: '', city: '', postal: '' })
  const [clientSecret, setClientSecret] = useState(null)
  const [ordered, setOrdered] = useState(false)
  const [orderData, setOrderData] = useState(null)
  const [orderError, setOrderError] = useState('')

  const subtotal = cart.reduce((sum, item) => {
    const price = item.discountPercentage > 0 ? item.price * (1 - item.discountPercentage / 100) : item.price
    return sum + price * item.qty
  }, 0)
  const shippingCost = 24.00
  const taxes = ((subtotal + shippingCost) * 0.21).toFixed(2)
  const grandTotal = (subtotal + shippingCost + parseFloat(taxes)).toFixed(2)

  useEffect(() => {
    if (step === 2 && payMethod === 'card' && isAuthenticated && cart.length > 0) {
      secureFetch('/api/payments/stripe/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ items: cart })
      }).then(r => r.json()).then(data => {
        if (data.clientSecret) setClientSecret(data.clientSecret)
        else setOrderError(data.message || 'Payment gateway error')
      }).catch(err => setOrderError(err.message))
    }
  }, [step, payMethod, isAuthenticated, cart, token])

  const handleFinalizeOrder = async (paymentId) => {
    setOrderError('')
    try {
      const res = await secureFetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          shippingName: `${shipping.firstName} ${shipping.lastName}`,
          shippingAddress: shipping.address, shippingCity: shipping.city, shippingPostal: shipping.postal,
          paymentMethod: payMethod, paymentId, items: cart
        }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message)
      setOrderData(data.order)
      setOrdered(true); clearCart(); refreshNotifications()
      setStep(3)
    } catch (err) { setOrderError(err.message) }
  }

  const createPayPalOrder = async () => {
    const res = await secureFetch('/api/payments/paypal/create-order', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ items: cart })
    })
    return (await res.json()).id
  }

  const onPayPalApprove = async (data) => {
    const res = await secureFetch('/api/payments/paypal/capture-order', {
      method: 'POST', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ orderID: data.orderID })
    })
    const capture = await res.json()
    if (capture.success) handleFinalizeOrder(data.orderID)
    else setOrderError('PayPal capture failed.')
  }

  if (!ordered && cart.length === 0 && step < 3) return (
    <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4">
      <span className="material-symbols-outlined text-slate-300 text-6xl">shopping_cart</span>
      <p className="text-slate-500 font-bold uppercase tracking-widest text-sm">{lang === 'it' ? 'Carrello vuoto' : 'Your cart is empty'}</p>
      <button onClick={() => navigate('/products')} className="btn-primary">{lang === 'it' ? 'Sfoglia Prodotti' : 'Browse Products'}</button>
    </div>
  )

  return (
    <div className="bg-white text-[#1b1c1c]">
      <Navbar />
      <main className="pt-28 pb-24 px-6 max-w-[1440px] mx-auto min-h-screen">

        {/* Steps */}
        <div className="mb-12 max-w-2xl">
          <div className="flex items-center">
            {[c.step1, c.step2, lang === 'it' ? 'Consegna' : 'Delivery'].map((label, i) => (
              <div key={i} className="flex items-center flex-1 last:flex-none">
                <button
                  onClick={() => i + 1 < step && setStep(i + 1)}
                  className={`flex items-center gap-2.5 ${i + 1 < step && step < 3 ? 'cursor-pointer' : 'cursor-default'}`}>
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                    i + 1 < step ? 'bg-emerald-500 text-white'
                    : i + 1 === step ? 'bg-[#67c728] text-white glow-sm'
                    : 'text-slate-400 border border-[#4e9b1e]/12'
                  }`}>
                    {i + 1 < step
                      ? <span className="material-symbols-outlined text-[16px]">check</span>
                      : i + 1}
                  </div>
                  <span className={`text-[11px] font-bold uppercase tracking-widest hidden sm:block ${
                    i + 1 === step ? 'text-[#8ad955]' : i + 1 < step ? 'text-emerald-500' : 'text-slate-400'
                  }`}>{label}</span>
                </button>
                {i < 2 && (
                  <div className={`flex-1 h-[1px] mx-4 transition-all duration-500 ${
                    i + 1 < step ? 'bg-emerald-500' : 'bg-[#4e9b1e]/10'
                  }`} />
                )}
              </div>
            ))}
          </div>
        </div>

        {orderError && (
          <div className="mb-8 p-4 rounded-xl text-red-400 text-sm max-w-lg flex items-center gap-3" style={{ background: 'rgba(239,68,68,0.08)', border: '1px solid rgba(239,68,68,0.2)' }}>
            <span className="material-symbols-outlined">error</span>{orderError}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Form */}
          <div className="lg:col-span-7 glass-card p-10 rounded-2xl border border-[#4e9b1e]/10 relative overflow-hidden">
            <div className="neon-line absolute top-0 left-0 right-0" />

            {step === 1 && (
              <form onSubmit={e => {
                e.preventDefault()
                setSubmitAttempted(true)
                const missing = [
                  !shipping.firstName && (lang === 'it' ? 'Nome' : 'First Name'),
                  !shipping.lastName  && (lang === 'it' ? 'Cognome' : 'Last Name'),
                  !shipping.address   && (lang === 'it' ? 'Indirizzo' : 'Address'),
                  !shipping.city      && (lang === 'it' ? 'Città' : 'City'),
                  !shipping.postal    && (lang === 'it' ? 'CAP' : 'Postal Code'),
                ].filter(Boolean)
                if (missing.length) {
                  setOrderError(
                    lang === 'it'
                      ? `Campi obbligatori mancanti: ${missing.join(', ')}.`
                      : `Please fill in the following fields: ${missing.join(', ')}.`
                  )
                  return
                }
                setOrderError('')
                isAuthenticated ? setStep(2) : navigate('/login?redirect=checkout')
              }} className="space-y-8 animate-fade-up" noValidate>
                <h2 className="text-3xl font-bold tracking-tight text-[#1b1c1c]" style={{ fontFamily: 'Space Grotesk' }}>{lang === 'it' ? 'Dettagli Spedizione' : 'Shipping Details'}</h2>
                <div className="grid grid-cols-2 gap-6">
                  {[{ label: lang === 'it' ? 'Nome' : 'First Name', key: 'firstName', ph: 'Alex' }, { label: lang === 'it' ? 'Cognome' : 'Last Name', key: 'lastName', ph: 'Volkov' }].map(f => (
                    <div key={f.key}>
                      <label className="text-[10px] uppercase tracking-widest text-slate-500 block mb-2">{f.label}</label>
                      <input value={shipping[f.key]} onChange={e => setShipping({ ...shipping, [f.key]: e.target.value })} placeholder={f.ph}
                        className="w-full px-4 py-3 rounded-xl text-[#1b1c1c] text-sm placeholder-slate-400 focus:outline-none transition-all"
                        style={{
                          background: submitAttempted && !shipping[f.key] ? 'rgba(239,68,68,0.05)' : 'rgba(78, 155, 30,0.04)',
                          border: submitAttempted && !shipping[f.key] ? '1px solid #f87171' : '1px solid rgba(78, 155, 30,0.10)'
                        }}
                        onFocus={e => !submitAttempted || shipping[f.key] ? e.target.style.borderColor = '#67c728' : null}
                        onBlur={e => !submitAttempted || shipping[f.key] ? e.target.style.borderColor = 'rgba(78, 155, 30,0.10)' : null} />
                    </div>
                  ))}
                </div>
                <div>
                  <label className="text-[10px] uppercase tracking-widest text-slate-500 block mb-2">{lang === 'it' ? 'Indirizzo' : 'Address'}</label>
                  <input value={shipping.address} onChange={e => setShipping({ ...shipping, address: e.target.value })} placeholder="Via Milano 45"
                    className="w-full px-4 py-3 rounded-xl text-[#1b1c1c] text-sm placeholder-slate-400 focus:outline-none transition-all"
                    style={{
                      background: submitAttempted && !shipping.address ? 'rgba(239,68,68,0.05)' : 'rgba(78, 155, 30,0.04)',
                      border: submitAttempted && !shipping.address ? '1px solid #f87171' : '1px solid rgba(78, 155, 30,0.10)'
                    }}
                    onFocus={e => !submitAttempted || shipping.address ? e.target.style.borderColor = '#67c728' : null}
                    onBlur={e => !submitAttempted || shipping.address ? e.target.style.borderColor = 'rgba(78, 155, 30,0.10)' : null} />
                </div>
                <div className="grid grid-cols-2 gap-6">
                  {[{ label: lang === 'it' ? 'Città' : 'City', key: 'city', ph: 'Milan' }, { label: lang === 'it' ? 'CAP' : 'Postal', key: 'postal', ph: '20121' }].map(f => (
                    <div key={f.key}>
                      <label className="text-[10px] uppercase tracking-widest text-slate-500 block mb-2">{f.label}</label>
                      <input value={shipping[f.key]} onChange={e => setShipping({ ...shipping, [f.key]: e.target.value })} placeholder={f.ph}
                        className="w-full px-4 py-3 rounded-xl text-[#1b1c1c] text-sm placeholder-slate-400 focus:outline-none transition-all"
                        style={{
                          background: submitAttempted && !shipping[f.key] ? 'rgba(239,68,68,0.05)' : 'rgba(78, 155, 30,0.04)',
                          border: submitAttempted && !shipping[f.key] ? '1px solid #f87171' : '1px solid rgba(78, 155, 30,0.10)'
                        }}
                        onFocus={e => !submitAttempted || shipping[f.key] ? e.target.style.borderColor = '#67c728' : null}
                        onBlur={e => !submitAttempted || shipping[f.key] ? e.target.style.borderColor = 'rgba(78, 155, 30,0.10)' : null} />
                    </div>
                  ))}
                </div>
                <button type="submit" className="btn-primary w-full justify-center">
                  {lang === 'it' ? 'Continua al Pagamento' : 'Continue to Payment'}
                  <span className="material-symbols-outlined text-[16px]">arrow_forward</span>
                </button>
              </form>
            )}

            {step === 2 && (
              <div className="space-y-8 animate-fade-up">
                <div className="flex justify-between items-center pb-6 border-b border-[#4e9b1e]/10">
                  <h2 className="text-3xl font-bold tracking-tight text-[#1b1c1c]" style={{ fontFamily: 'Space Grotesk' }}>{lang === 'it' ? 'Pagamento' : 'Payment'}</h2>
                  <button onClick={() => setStep(1)} className="text-[10px] uppercase tracking-widest font-bold text-slate-400 hover:text-[#8ad955] transition-colors">{lang === 'it' ? 'Modifica' : 'Edit'}</button>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  {[
                    { id: 'card', icon: 'credit_card', label: 'Credit Card', sub: 'Stripe Secure' },
                    { id: 'paypal', icon: 'account_balance_wallet', label: 'PayPal', sub: 'Express Checkout' },
                  ].map(m => (
                    <button key={m.id} type="button" onClick={() => setPayMethod(m.id)}
                      className={`flex flex-col items-start p-5 rounded-2xl border-2 text-left transition-all ${payMethod === m.id ? 'border-[#67c728] glow-sm' : 'border-[#4e9b1e]/10 hover:border-[#4e9b1e]/25'}`}
                      style={payMethod === m.id ? { background: 'rgba(103, 199, 40,0.06)' } : { background: 'rgba(78, 155, 30,0.03)' }}>
                      <span className={`material-symbols-outlined mb-3 text-2xl ${payMethod === m.id ? 'text-[#8ad955]' : 'text-slate-400'}`} style={{ fontVariationSettings: "'FILL' 1" }}>{m.icon}</span>
                      <span className="font-bold text-sm text-[#1b1c1c]" style={{ fontFamily: 'Space Grotesk' }}>{m.label}</span>
                      <span className="text-[10px] text-slate-400 uppercase tracking-wider mt-1">{m.sub}</span>
                    </button>
                  ))}
                </div>
                <div className="glass-card rounded-2xl border border-[#4e9b1e]/10 p-6">
                  {payMethod === 'card' && clientSecret ? (
                    <Elements stripe={stripePromise} options={{ clientSecret, appearance: { theme: 'stripe' } }}>
                      <StripeForm onSuccess={handleFinalizeOrder} onError={setOrderError} grandTotal={grandTotal} />
                    </Elements>
                  ) : payMethod === 'card' && orderError ? null : payMethod === 'card' ? (
                    <div className="flex flex-col items-center gap-3 p-8 text-center">
                      <span className="material-symbols-outlined animate-spin text-[#8ad955] text-3xl">hourglass_empty</span>
                      <p className="text-xs text-slate-400">{lang === 'it' ? 'Caricamento pagamento...' : 'Loading payment...'}</p>
                    </div>
                  ) : null}
                  {payMethod === 'paypal' && (
                    <PayPalScriptProvider options={{ 'client-id': import.meta.env.VITE_PAYPAL_CLIENT_ID || 'sb', currency: 'EUR' }}>
                      <PayPalButtons createOrder={createPayPalOrder} onApprove={onPayPalApprove} style={{ layout: 'vertical', shape: 'pill' }} />
                    </PayPalScriptProvider>
                  )}
                </div>
              </div>
            )}

            {step === 3 && orderData && (
              <DeliveryStep orderData={orderData} lang={lang} navigate={navigate} />
            )}
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-5">
            <div className="glass-card rounded-2xl p-8 sticky top-28 border border-[#4e9b1e]/10 relative overflow-hidden">
              <div className="neon-line absolute top-0 left-0 right-0" />
              <h3 className="font-bold text-xl mb-6 flex items-center gap-2 text-[#1b1c1c]" style={{ fontFamily: 'Space Grotesk' }}>
                <span className="material-symbols-outlined text-[#8ad955]">shopping_bag</span>
                {c.orderSummary}
              </h3>
              <div className="space-y-4 mb-8 max-h-[40vh] overflow-y-auto pr-1">
                {cart.map(item => (
                  <div key={item.cartKey} className="flex gap-4 items-center p-3 rounded-xl hover:bg-[#4e9b1e]/03 transition-colors">
                    <div className="w-16 h-16 rounded-xl flex-shrink-0 flex items-center justify-center overflow-hidden border border-[#4e9b1e]/10" style={{ background: 'rgba(78, 155, 30,0.04)' }}>
                      <img src={item.imageUrl} alt={item.name} className="max-w-full max-h-full object-contain p-2" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm truncate text-[#1b1c1c]" style={{ fontFamily: 'Space Grotesk' }}>{item.name}</p>
                      {item.color && (
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="w-3 h-3 rounded-full border border-white shadow-sm flex-shrink-0" style={{ background: item.color }} />
                          <span className="text-[10px] text-slate-400 font-medium">{colorName(item.color, lang)}</span>
                        </div>
                      )}
                      <div className="flex items-center gap-2 mt-2">
                        <button onClick={() => updateQty(item.cartKey, item.qty - 1)} className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-[#4e9b1e]/08 transition-all active:scale-90 text-slate-500 border border-[#4e9b1e]/10">
                          <span className="material-symbols-outlined text-[14px]">remove</span>
                        </button>
                        <span className="text-xs font-bold w-4 text-center text-[#1b1c1c]">{item.qty}</span>
                        <button onClick={() => updateQty(item.cartKey, item.qty + 1)} className="w-6 h-6 rounded-md flex items-center justify-center hover:bg-[#4e9b1e]/08 transition-all active:scale-90 text-slate-500 border border-[#4e9b1e]/10">
                          <span className="material-symbols-outlined text-[14px]">add</span>
                        </button>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="font-bold text-sm text-[#8ad955]">€{(parseFloat(item.price) * (1 - (item.discountPercentage || 0) / 100) * item.qty).toFixed(2)}</p>
                      <button onClick={() => removeFromCart(item.cartKey)} className="text-[10px] font-bold uppercase tracking-widest text-slate-400 hover:text-red-400 transition-colors mt-1">
                        {lang === 'it' ? 'Rimuovi' : 'Remove'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
              <div className="p-6 rounded-2xl space-y-3 border border-[#67c728]/15" style={{ background: 'rgba(103, 199, 40,0.04)' }}>
                <div className="flex justify-between text-xs font-medium text-slate-500"><span>{c.subtotal}</span><span>€{subtotal.toFixed(2)}</span></div>
                <div className="flex justify-between text-xs font-medium text-slate-500"><span>{c.shipping}</span><span>€{shippingCost.toFixed(2)}</span></div>
                <div className="flex justify-between text-xs font-medium text-slate-500"><span>{c.taxes}</span><span>€{taxes}</span></div>
                <div className="flex justify-between items-end pt-4 border-t border-[#4e9b1e]/10 mt-2">
                  <span className="font-bold text-sm uppercase tracking-widest text-[#1b1c1c]">{c.total}</span>
                  <span className="text-3xl font-bold text-[#8ad955]" style={{ fontFamily: 'Space Grotesk' }}>€{grandTotal}</span>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>
      <Footer />
    </div>
  )
}
