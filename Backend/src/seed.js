import mongoose from 'mongoose';
import dotenv from 'dotenv';
import { dirname, join } from 'path';
import { fileURLToPath } from 'url';
import Product from './models/Product.js';
import Category from './models/Category.js';
import User from './models/User.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: join(__dirname, '../.env') });

// ── Categories ────────────────────────────────────────────────────────────────
const categories = [
  { slug: 'smartphone', nameEn: 'Smartphone',  nameIt: 'Smartphone',  icon: 'phone_iphone'   },
  { slug: 'audio',      nameEn: 'Audio',        nameIt: 'Audio',        icon: 'headphones'     },
  { slug: 'wearables',  nameEn: 'Wearables',    nameIt: 'Wearables',    icon: 'watch'          },
  { slug: 'computing',  nameEn: 'Computing',    nameIt: 'Informatica',  icon: 'laptop_mac'     },
  { slug: 'accessories',nameEn: 'Accessories',  nameIt: 'Accessori',    icon: 'cable'          },
  { slug: 'gaming',     nameEn: 'Gaming',       nameIt: 'Gaming',       icon: 'sports_esports' },
];

// ── Products ──────────────────────────────────────────────────────────────────
const products = [
  // Audio e Video
  { category: 'audio-video', name: 'Sony WH-1000XM5 Headphones', nameIt: 'Cuffie Sony WH-1000XM5', price: 349.99, badge: 'HOT', imageUrl: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&q=80', description: 'Industry-leading noise canceling headphones with 30h battery life.', descriptionIt: 'Cuffie con cancellazione del rumore leader del settore, 30h di autonomia.', stock: 45, discountPercentage: 10 },
  { category: 'audio-video', name: 'Samsung 55" QLED 4K TV', nameIt: 'TV Samsung 55" QLED 4K', price: 799.99, badge: 'NEW', imageUrl: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829e1?w=400&q=80', description: 'Stunning 4K QLED display with Quantum HDR and smart features.', descriptionIt: 'Display QLED 4K con Quantum HDR e funzioni smart.', stock: 20, discountPercentage: 15 },
  { category: 'audio-video', name: 'JBL Charge 5 Speaker', nameIt: 'Altoparlante JBL Charge 5', price: 179.99, badge: null, imageUrl: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&q=80', description: 'Portable waterproof Bluetooth speaker with 20h playtime.', descriptionIt: 'Altoparlante Bluetooth portatile impermeabile, 20h di riproduzione.', stock: 60, discountPercentage: 0 },
  // Dyson
  { category: 'dyson', name: 'Dyson V15 Detect Vacuum', nameIt: 'Aspirapolvere Dyson V15 Detect', price: 699.99, badge: 'PRO', imageUrl: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=400&q=80', description: 'Laser dust detection, powerful suction, 60min runtime.', descriptionIt: 'Rilevamento laser della polvere, potente aspirazione, 60 min di autonomia.', stock: 30, discountPercentage: 0 },
  { category: 'dyson', name: 'Dyson Airwrap Complete', nameIt: 'Dyson Airwrap Complete', price: 549.99, badge: 'HOT', imageUrl: 'https://images.unsplash.com/photo-1522338242992-e1a54906a8da?w=400&q=80', description: 'Style and dry hair simultaneously with no extreme heat.', descriptionIt: 'Piega e asciuga i capelli contemporaneamente senza calore estremo.', stock: 25, discountPercentage: 5 },
  { category: 'dyson', name: 'Dyson Pure Cool Air Purifier', nameIt: 'Purificatore Dyson Pure Cool', price: 449.99, badge: null, imageUrl: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&q=80', description: "HEPA air purifier and fan, removes 99.97% of particles.", descriptionIt: "Purificatore d'aria HEPA e ventilatore, rimuove il 99,97% delle particelle.", stock: 40, discountPercentage: 0 },
  // Telefonia
  { category: 'telefonia', name: 'iPhone 15 Pro Max', nameIt: 'iPhone 15 Pro Max', price: 1299.99, badge: 'NEW', imageUrl: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400&q=80', description: 'Titanium design, A17 Pro chip, 48MP camera system.', descriptionIt: 'Design in titanio, chip A17 Pro, sistema fotocamera da 48MP.', stock: 50, discountPercentage: 0 },
  { category: 'telefonia', name: 'Samsung Galaxy S24 Ultra', nameIt: 'Samsung Galaxy S24 Ultra', price: 1199.99, badge: 'HOT', imageUrl: 'https://images.unsplash.com/photo-1610945415295-d9bbf067e59c?w=400&q=80', description: '200MP camera, built-in S Pen, AI-powered features.', descriptionIt: 'Fotocamera da 200MP, S Pen integrata, funzioni AI.', stock: 35, discountPercentage: 8 },
  { category: 'telefonia', name: 'Google Pixel 8 Pro', nameIt: 'Google Pixel 8 Pro', price: 999.99, badge: null, imageUrl: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?w=400&q=80', description: 'Google Tensor G3 chip, 7 years of updates, best-in-class AI.', descriptionIt: 'Chip Google Tensor G3, 7 anni di aggiornamenti, AI di prima classe.', stock: 40, discountPercentage: 12 },
  // Accessori
  { category: 'accessori', name: 'Apple MagSafe Charger', nameIt: 'Caricatore Apple MagSafe', price: 39.99, badge: null, imageUrl: 'https://images.unsplash.com/photo-1583394838336-acd977736f90?w=400&q=80', description: 'Wireless MagSafe charger for iPhone 12 and later.', descriptionIt: 'Caricatore wireless MagSafe per iPhone 12 e successivi.', stock: 100, discountPercentage: 0 },
  { category: 'accessori', name: 'Anker 65W USB-C Hub', nameIt: 'Hub USB-C Anker 65W', price: 59.99, badge: 'NEW', imageUrl: 'https://images.unsplash.com/photo-1625895197185-efcec01cffe0?w=400&q=80', description: '7-in-1 USB-C hub with 4K HDMI, SD card, and 65W PD.', descriptionIt: 'Hub USB-C 7-in-1 con HDMI 4K, scheda SD e PD 65W.', stock: 80, discountPercentage: 0 },
  { category: 'accessori', name: 'Logitech MX Master 3S', nameIt: 'Mouse Logitech MX Master 3S', price: 99.99, badge: null, imageUrl: 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&q=80', description: 'Advanced wireless mouse with 8K DPI and quiet clicks.', descriptionIt: 'Mouse wireless avanzato con 8K DPI e click silenziosi.', stock: 55, discountPercentage: 10 },
  // Tablet
  { category: 'tablet', name: 'iPad Pro 12.9" M2', nameIt: 'iPad Pro 12.9" M2', price: 1099.99, badge: 'PRO', imageUrl: 'https://images.unsplash.com/photo-1544244015-0df4b3ffc6b0?w=400&q=80', description: 'M2 chip, Liquid Retina XDR display, Apple Pencil support.', descriptionIt: 'Chip M2, display Liquid Retina XDR, supporto Apple Pencil.', stock: 30, discountPercentage: 0 },
  { category: 'tablet', name: 'Samsung Galaxy Tab S9', nameIt: 'Samsung Galaxy Tab S9', price: 799.99, badge: 'NEW', imageUrl: 'https://images.unsplash.com/photo-1561154464-82e9adf32764?w=400&q=80', description: 'Dynamic AMOLED 2X display, Snapdragon 8 Gen 2, S Pen included.', descriptionIt: 'Display Dynamic AMOLED 2X, Snapdragon 8 Gen 2, S Pen inclusa.', stock: 25, discountPercentage: 5 },
  { category: 'tablet', name: 'Microsoft Surface Pro 9', nameIt: 'Microsoft Surface Pro 9', price: 1299.99, badge: null, imageUrl: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=400&q=80', description: 'Intel Core i5, 8GB RAM, 256GB SSD, Windows 11 Pro.', descriptionIt: 'Intel Core i5, 8GB RAM, 256GB SSD, Windows 11 Pro.', stock: 20, discountPercentage: 0 },
  // Wearable
  { category: 'wearable', name: 'Apple Watch Series 9', nameIt: 'Apple Watch Series 9', price: 399.99, badge: 'NEW', imageUrl: 'https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=400&q=80', description: 'S9 chip, Double Tap gesture, Always-On Retina display.', descriptionIt: 'Chip S9, gesto Double Tap, display Retina Always-On.', stock: 60, discountPercentage: 0 },
  { category: 'wearable', name: 'Samsung Galaxy Watch 6', nameIt: 'Samsung Galaxy Watch 6', price: 299.99, badge: null, imageUrl: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=80', description: 'Advanced health tracking, sapphire crystal glass, 40h battery.', descriptionIt: 'Monitoraggio avanzato della salute, vetro in cristallo di zaffiro, 40h batteria.', stock: 45, discountPercentage: 15 },
  { category: 'wearable', name: 'Fitbit Charge 6', nameIt: 'Fitbit Charge 6', price: 159.99, badge: 'SALE', imageUrl: 'https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=400&q=80', description: 'Built-in GPS, heart rate, stress management, 7-day battery.', descriptionIt: 'GPS integrato, frequenza cardiaca, gestione dello stress, 7 giorni di batteria.', stock: 70, discountPercentage: 20 },
  // Gaming
  { category: 'gaming', name: 'PlayStation 5 Console', nameIt: 'Console PlayStation 5', price: 499.99, badge: 'HOT', imageUrl: 'https://images.unsplash.com/photo-1559056199-641a0ac8b3f4?w=400&q=80', description: 'Next-gen gaming with 4K support, ultra-fast SSD, and exclusive games.', descriptionIt: 'Gaming di nuova generazione con supporto 4K, SSD ultra-veloce, giochi esclusivi.', stock: 35, discountPercentage: 0 },
  { category: 'gaming', name: 'Xbox Series X', nameIt: 'Xbox Series X', price: 499.99, badge: 'NEW', imageUrl: 'https://images.unsplash.com/photo-1598186871276-8e9dddb3dc15?w=400&q=80', description: '12 TFLOP GPU, 4K gaming at 60fps, Game Pass included.', descriptionIt: 'GPU 12 TFLOP, gioco 4K a 60fps, Game Pass incluso.', stock: 40, discountPercentage: 5 },
  { category: 'gaming', name: 'Nintendo Switch Pro Controller', nameIt: 'Nintendo Switch Pro Controller', price: 69.99, badge: null, imageUrl: 'https://images.unsplash.com/photo-1579706968149-eae4ce893fca?w=400&q=80', description: 'Wireless controller with responsive motion controls and long battery.', descriptionIt: 'Controller wireless con controlli motion reattivi e lunga batteria.', stock: 90, discountPercentage: 0 },
];

// ── Manager ───────────────────────────────────────────────────────────────────
const MANAGER = { name: 'Admin', email: 'mehdielmo2020@gmail.com', password: 'Admin12345!' };

// ── Main ──────────────────────────────────────────────────────────────────────
async function seed() {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('✅ Connected to MongoDB:', mongoose.connection.db.databaseName);

  // Products
  await Product.deleteMany({});
  await Product.insertMany(products);
  console.log(`📦 Seeded ${products.length} products`);

  // Categories
  for (const cat of categories) {
    await Category.findOneAndUpdate({ slug: cat.slug }, cat, { upsert: true });
  }
  console.log(`🗂️  Seeded ${categories.length} categories`);

  // Manager
  let user = await User.findOne({ email: MANAGER.email.toLowerCase() }).select('+password');
  if (user) {
    user.role = 'manager';
    user.isVerified = true;
    user.password = MANAGER.password;
    await user.save();
    console.log('👤 Manager account updated');
  } else {
    await User.create({ ...MANAGER, email: MANAGER.email.toLowerCase(), role: 'manager', isVerified: true });
    console.log('👤 Manager account created');
  }

  await mongoose.disconnect();
  console.log('✅ Seeding complete!');
}

seed().catch(err => { console.error('❌', err); process.exit(1); });
