import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import { dirname, join, resolve } from 'path';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '../.env') });

import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import { doubleCsrf } from 'csrf-csrf';
import mongoose from 'mongoose';
import connectDB from './config/db.js';
import authRoutes from './routes/auth.js';
import productRoutes from './routes/products.js';
import cartRoutes from './routes/cart.js';
import orderRoutes from './routes/orders.js';
import userRoutes from './routes/users.js';
import notificationRoutes from './routes/notifications.js';
import profileRoutes from './routes/profile.js';
import paymentRoutes from './routes/payments.js';
import categoryRoutes from './routes/categories.js';

const app = express();
const PORT = process.env.PORT || 5000;

const isProd = process.env.NODE_ENV === 'production';

// ─── MIDDLEWARE ───────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));
app.use(cors({
  origin: [
    process.env.FRONTEND_URL,
    'http://localhost:3000',
    'http://localhost:5173',
    'http://localhost:5174',
  ].filter(Boolean),
  credentials: true,
}));
app.use(cookieParser(process.env.COOKIE_SECRET || process.env.JWT_SECRET));
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true, limit: '1mb' }));
const UPLOADS_DIR = resolve(join(__dirname, '../../uploads'));

// Path traversal guard for static uploads (CWE-22/23)
app.use('/uploads', (req, res, next) => {
  const safePath = resolve(join(UPLOADS_DIR, req.path));
  if (!safePath.startsWith(UPLOADS_DIR + '/') && safePath !== UPLOADS_DIR) {
    return res.status(400).json({ message: 'Invalid path.' });
  }
  next();
});
app.use('/uploads', express.static(UPLOADS_DIR));

// ─── CSRF PROTECTION ─────────────────────────────────
const { generateToken, doubleCsrfProtection } = doubleCsrf({
  getSecret: () => process.env.CSRF_SECRET || process.env.JWT_SECRET,
  cookieName: isProd ? '__Host-psifi.x-csrf-token' : 'x-csrf-token',
  cookieOptions: {
    httpOnly: true,
    sameSite: isProd ? 'none' : 'lax', // Needed for cross-domain cookies (Netlify -> Render)
    secure: isProd,
    path: '/',
    signed: false, 
  },
  getTokenFromRequest: (req) => req.headers['x-csrf-token'],
});

// Endpoint for frontend to fetch a CSRF token
app.get('/api/csrf-token', (req, res) => {
  res.json({ csrfToken: generateToken(req, res) });
});

// ─── CONNECTION HEALTH CHECK ──────────────────────────
app.use((req, res, next) => {
  const dbState = mongoose.connection.readyState;
  // 0 = disconnected, 1 = connected, 2 = connecting, 3 = disconnecting
  if (dbState === 0) {
    return res.status(503).json({ message: 'Database connection lost. Reconnecting...' });
  }
  next();
});

// ─── REQUEST LOGGER ──────────────────────────────────
app.use((req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    const duration = Date.now() - start;
    const color = res.statusCode >= 400 ? '\x1b[31m' : '\x1b[32m';
    console.log(`${color}${req.method}\x1b[0m ${req.originalUrl} → ${res.statusCode} (${duration}ms)`);
  });
  next();
});

// ─── ROUTES ──────────────────────────────────────────
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/categories', categoryRoutes);

// All routes below require CSRF token
// app.use(doubleCsrfProtection); // TEMPORARILY DISABLED FOR TEST DEPLOYMENT (RENDER/NETLIFY)
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/users', userRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/payments', paymentRoutes);

// ─── HEALTH CHECK ─────────────────────────────────────
app.get('/api/health', (req, res) => {
  res.json({ status: 'operational', timestamp: new Date().toISOString() });
});

// ─── 404 ──────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({ message: `Route ${req.originalUrl} not found.` });
});

// ─── ERROR HANDLER ────────────────────────────────────
app.use((err, req, res, next) => {
  // Handle CSRF token validation failures specifically
  if (err.code === 'EBADCSRFTOKEN' || err.message?.toLowerCase().includes('csrf')) {
    console.error('CSRF validation failed:', req.method, req.originalUrl);
    return res.status(403).json({ message: 'Session expired. Please refresh the page and try again.' });
  }
  console.error('Server error:', err);
  res.status(500).json({ message: 'Internal server error.' });
});

// ─── START ────────────────────────────────────────────
const start = async () => {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'CHANGE_THIS_TO_A_LONG_RANDOM_SECRET') {
    console.error('FATAL: JWT_SECRET is not set or is using the default placeholder. Set a strong secret in .env');
    process.exit(1);
  }
  await connectDB();
  app.listen(PORT, () => {
    console.log('\n══════════════════════════════════════════');
    console.log(`  Demo Precision API`);
    console.log(`  Running on: http://localhost:${PORT}`);
    console.log(`  Health:     http://localhost:${PORT}/api/health`);
    console.log('══════════════════════════════════════════\n');
  });
};

start();
