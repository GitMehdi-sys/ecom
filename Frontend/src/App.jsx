import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import { AnimatePresence } from 'framer-motion'
import { LangProvider } from './context/LangContext'
import { CartProvider } from './context/CartContext'
import { AuthProvider } from './context/AuthContext'
import { NotificationProvider } from './context/NotificationContext'
import { CategoryProvider } from './context/CategoryContext'
import ProtectedRoute from './components/ProtectedRoute'
import Home from './pages/Home'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Profile from './pages/Profile'
import Checkout from './pages/Checkout'
import Login from './pages/Login'
import Register from './pages/Register'
import VerifyEmail from './pages/VerifyEmail'
import ForgotPassword from './pages/ForgotPassword'
import ResetPassword from './pages/ResetPassword'
import Notifications from './pages/Notifications'
import NotFound from './pages/NotFound'
import ManagerDashboard from './pages/manager/ManagerDashboard'
import ManagerProducts from './pages/manager/ManagerProducts'
import ManagerOrders from './pages/manager/ManagerOrders'
import ManagerUsers from './pages/manager/ManagerUsers'
import ManagerCategories from './pages/manager/ManagerCategories'

import PageWrapper from './components/PageWrapper'

function AnimatedRoutes() {
  const location = useLocation();
  return (
    <AnimatePresence mode="wait">
      <Routes location={location} key={location.pathname}>
        <Route path="/" element={<PageWrapper><Home /></PageWrapper>} />
        <Route path="/products" element={<PageWrapper><Products /></PageWrapper>} />
        <Route path="/products/:id" element={<PageWrapper><ProductDetail /></PageWrapper>} />
        <Route path="/login" element={<PageWrapper><Login /></PageWrapper>} />
        <Route path="/register" element={<PageWrapper><Register /></PageWrapper>} />
        <Route path="/verify/:token" element={<PageWrapper><VerifyEmail /></PageWrapper>} />
        <Route path="/forgot-password" element={<PageWrapper><ForgotPassword /></PageWrapper>} />
        <Route path="/reset-password/:token" element={<PageWrapper><ResetPassword /></PageWrapper>} />

        {/* Auth-protected routes */}
        <Route path="/profile" element={<ProtectedRoute><PageWrapper><Profile /></PageWrapper></ProtectedRoute>} />
        <Route path="/checkout" element={<PageWrapper><Checkout /></PageWrapper>} />
        <Route path="/notifications" element={<ProtectedRoute><PageWrapper><Notifications /></PageWrapper></ProtectedRoute>} />

        {/* Manager public routes */}
        <Route path="/admin" element={<Navigate to="/manager" replace />} />
        <Route path="/dashboard" element={<Navigate to="/manager" replace />} />
        <Route path="/manager" element={<PageWrapper><ManagerDashboard /></PageWrapper>} />
        <Route path="/manager/products" element={<PageWrapper><ManagerProducts /></PageWrapper>} />
        <Route path="/manager/categories" element={<PageWrapper><ManagerCategories /></PageWrapper>} />
        <Route path="/manager/orders" element={<PageWrapper><ManagerOrders /></PageWrapper>} />
        <Route path="/manager/users" element={<PageWrapper><ManagerUsers /></PageWrapper>} />

        {/* 404 */}
        <Route path="*" element={<PageWrapper><NotFound /></PageWrapper>} />
      </Routes>
    </AnimatePresence>
  );
}

export default function App() {
  return (
    <LangProvider>
      <AuthProvider>
        <CartProvider>
          <NotificationProvider>
            <CategoryProvider>
              <BrowserRouter>
                <AnimatedRoutes />
              </BrowserRouter>
            </CategoryProvider>
          </NotificationProvider>
        </CartProvider>
      </AuthProvider>
    </LangProvider>
  )
}
