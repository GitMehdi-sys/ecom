import { useEffect, useRef } from 'react'
import { useLang } from '../context/LangContext'

const GOOGLE_SCRIPT_ID = 'google-identity-services'

function loadGoogleScript(locale) {
  const scriptSrc = `https://accounts.google.com/gsi/client?hl=${encodeURIComponent(locale)}`
  const existing = document.getElementById(GOOGLE_SCRIPT_ID)

  if (window.google?.accounts?.id && existing?.getAttribute('data-locale') === locale) {
    return Promise.resolve(window.google)
  }

  return new Promise((resolve, reject) => {
    if (existing) {
      if (existing.getAttribute('src') !== scriptSrc) {
        existing.remove()
        delete window.google
      } else {
        existing.addEventListener('load', () => resolve(window.google), { once: true })
        existing.addEventListener('error', () => reject(new Error('Failed to load Google script.')), { once: true })
        return
      }
    }

    const script = document.createElement('script')
    script.id = GOOGLE_SCRIPT_ID
    script.src = scriptSrc
    script.setAttribute('data-locale', locale)
    script.async = true
    script.defer = true
    script.onload = () => resolve(window.google)
    script.onerror = () => reject(new Error('Failed to load Google script.'))
    document.head.appendChild(script)
  })
}

export default function GoogleAuthButton({ text = 'signin_with', onSuccess, onError, disabled = false }) {
  const buttonRef = useRef(null)
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID
  const { lang } = useLang()
  const locale = lang === 'it' ? 'it' : 'en'

  useEffect(() => {
    let cancelled = false

    if (!clientId || !buttonRef.current) return undefined

    loadGoogleScript(locale)
      .then((google) => {
        if (cancelled || !buttonRef.current || !google?.accounts?.id) return
        buttonRef.current.innerHTML = ''
        google.accounts.id.initialize({
          client_id: clientId,
          callback: onSuccess,
        })
        google.accounts.id.renderButton(buttonRef.current, {
          type: 'standard',
          theme: 'outline',
          shape: 'pill',
          size: 'large',
          text,
          locale,
          width: buttonRef.current.offsetWidth || 320,
          logo_alignment: 'left',
        })
      })
      .catch((err) => {
        if (!cancelled) onError?.(err)
      })

    return () => {
      cancelled = true
    }
  }, [clientId, locale, onError, onSuccess, text])

  if (!clientId) return null

  return (
    <div className={disabled ? 'pointer-events-none opacity-60' : ''}>
      <div ref={buttonRef} className="min-h-[44px] w-full flex justify-center" />
    </div>
  )
}
