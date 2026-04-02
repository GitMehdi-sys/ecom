import { createContext, useContext, useState, useEffect } from 'react'

const CartContext = createContext()

const CART_KEY = 'demo_cart'

const loadCart = () => {
  try {
    const saved = localStorage.getItem(CART_KEY)
    return saved ? JSON.parse(saved) : []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [cart, setCart] = useState(loadCart)

  useEffect(() => {
    localStorage.setItem(CART_KEY, JSON.stringify(cart))
  }, [cart])

  const addToCart = (product) => {
    const qtyToAdd = product.qty || 1
    // Use id + color as the unique cart key so same product in different colors = separate entries
    const cartKey = product.color ? `${product.id}__${product.color}` : product.id
    setCart(prev => {
      const existing = prev.find(i => i.cartKey === cartKey)
      if (existing) return prev.map(i => i.cartKey === cartKey ? { ...i, qty: i.qty + qtyToAdd } : i)
      return [...prev, { ...product, qty: qtyToAdd, cartKey }]
    })
  }

  const removeFromCart = (cartKey) => setCart(prev => prev.filter(i => i.cartKey !== cartKey))

  const updateQty = (cartKey, qty) => {
    if (qty < 1) return removeFromCart(cartKey)
    setCart(prev => prev.map(i => i.cartKey === cartKey ? { ...i, qty } : i))
  }

  const clearCart = () => setCart([])

  const total = cart.reduce((sum, i) => {
    const rawPrice = typeof i.price === 'string' ? parseFloat(i.price.replace(/[^0-9.]/g, '')) : i.price
    const priceWithDiscount = i.discountPercentage > 0 ? rawPrice * (1 - i.discountPercentage / 100) : rawPrice
    return sum + priceWithDiscount * i.qty
  }, 0)

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQty, clearCart, total, count: cart.reduce((s, i) => s + i.qty, 0) }}>
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => useContext(CartContext)
