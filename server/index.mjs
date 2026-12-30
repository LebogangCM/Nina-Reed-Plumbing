import 'dotenv/config';
import express from 'express';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { getStore, updateStore, makeId, makeReference, dataDir } from './store.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const isDevelopment = process.env.NODE_ENV !== 'production';
const port = Number(process.env.PORT || 5173);
const app = express();
const uploadDir = path.join(dataDir, 'uploads');
fs.mkdirSync(uploadDir, { recursive: true });

app.disable('x-powered-by');
app.set('trust proxy', 1);
app.use(helmet({
  hsts: isDevelopment ? false : { maxAge: 31536000, includeSubDomains: true },
  crossOriginResourcePolicy: { policy: 'cross-origin' },
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      scriptSrc: isDevelopment ? ["'self'", "'unsafe-inline'", "'unsafe-eval'"] : ["'self'", "'sha256-n4pfxq8aLHG3p3gLKye2jeNAHmQChbwWup7FJE53Z2s='"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      imgSrc: ["'self'", 'data:', 'https:'],
      fontSrc: ["'self'", 'data:'],
      connectSrc: isDevelopment ? ["'self'", 'ws:', 'wss:'] : ["'self'"],
      frameSrc: ["'self'", 'https://www.openstreetmap.org'],
      objectSrc: ["'none'"],
      baseUri: ["'self'"],
      formAction: ["'self'"]
    }
  }
}));
app.use(express.json({ limit: '32kb' }));
app.use(express.urlencoded({ extended: false, limit: '32kb' }));
app.use((req, res, next) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
  res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
  next();
});
app.use('/api/admin', (req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });
app.use('/api/enquiries', (req, res, next) => { res.setHeader('Cache-Control', 'no-store'); next(); });
app.use('/uploads', express.static(uploadDir, {
  dotfiles: 'deny',
  setHeaders: (res) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'public, max-age=3600');
  }
}));

const submissionLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 30, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Too many submissions. Please wait a few minutes and try again.' } });
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 20, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Too many login attempts. Please wait a few minutes and try again.' } });
const assistantLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 60, standardHeaders: 'draft-7', legacyHeaders: false, message: { error: 'Too many assistant requests. Please try again shortly.' } });

function text(value, max = 500) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}
function sameOrigin(req) {
  const origin = req.get('origin');
  if (!origin) return true;
  try { return new URL(origin).host === req.get('host'); } catch { return false; }
}
function publicMutation(req, res, next) {
  if (!sameOrigin(req)) return res.status(403).json({ error: 'Request origin is not allowed.' });
  next();
}
function adminMutation(req, res, next) {
  if (!sameOrigin(req) || req.get('x-nr-request') !== 'admin') return res.status(403).json({ error: 'Administrative request verification failed.' });
  next();
}
function slugify(value) {
  return text(value, 120).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `item-${Date.now()}`;
}
function publicProduct(product) {
  return {
    id: product.id, name: product.name, slug: product.slug, categoryId: product.categoryId,
    image: product.image, description: product.description, specifications: product.specifications || [],
    reference: product.reference, variants: product.variants || [],
    price: product.inventoryConfirmed ? product.price ?? null : null,
    stock: product.inventoryConfirmed ? product.stock ?? null : null,
    example: Boolean(product.example), inventoryConfirmed: Boolean(product.inventoryConfirmed)
  };
}
function publicCategory(category) {
  const count = getStore().products.filter((p) => p.published && p.categoryId === category.id).length;
  return { ...category, productCount: count };
}

const sessionSecret = process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const sessionCookie = 'nr_admin_session';
const sessionDuration = 8 * 60 * 60 * 1000;
function sign(value) { return crypto.createHmac('sha256', sessionSecret).update(value).digest('base64url'); }
function createSession(username) {
  const payload = Buffer.from(JSON.stringify({ username, exp: Date.now() + sessionDuration })).toString('base64url');
  return `${payload}.${sign(payload)}`;
}
function readSession(req) {
  const cookies = req.get('cookie') || '';
  const pair = cookies.split(';').map((part) => part.trim()).find((part) => part.startsWith(`${sessionCookie}=`));
  if (!pair) return null;
  let token;
  try { token = decodeURIComponent(pair.slice(sessionCookie.length + 1)); } catch { return null; }
  const [payload, signature] = token.split('.');
  if (!payload || !signature) return null;
  const expected = sign(payload);
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const data = JSON.parse(Buffer.from(payload, 'base64url').toString('utf8'));
    if (!data.exp || data.exp < Date.now()) return null;
    return data;
  } catch { return null; }
}
function setSessionCookie(res, token) {
  const secure = !isDevelopment && process.env.COOKIE_SECURE !== 'false' ? '; Secure' : '';
  res.setHeader('Set-Cookie', `${sessionCookie}=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${sessionDuration / 1000}${secure}`);
}
function clearSessionCookie(res) {
  res.setHeader('Set-Cookie', `${sessionCookie}=; Path=/; HttpOnly; SameSite=Strict; Max-Age=0`);
}
function requireAuth(req, res, next) {
  const session = readSession(req);
  if (!session) return res.status(401).json({ error: 'Administrator authentication required.' });
  req.admin = session;
  next();
}
function passwordMatches(candidate) {
  const configuredHash = process.env.ADMIN_PASSWORD_HASH;
  const configuredPassword = process.env.ADMIN_PASSWORD;
  try {
    if (configuredHash) {
      const [salt, expectedHex] = configuredHash.split(':');
      if (!salt || !expectedHex) return false;
      const actual = crypto.scryptSync(candidate, salt, 64);
      const expected = Buffer.from(expectedHex, 'hex');
      return actual.length === expected.length && crypto.timingSafeEqual(actual, expected);
    }
    if (configuredPassword) {
      const actual = crypto.scryptSync(candidate, 'nina-reed-preview-admin', 64);
      const expected = crypto.scryptSync(configuredPassword, 'nina-reed-preview-admin', 64);
      return crypto.timingSafeEqual(actual, expected);
    }
  } catch { return false; }
  return false;
}

app.get('/api/health', (req, res) => res.json({ ok: true, environment: isDevelopment ? 'preview' : 'production' }));
app.get('/api/settings', (req, res) => res.json(getStore().settings));
app.get('/api/categories', (req, res) => res.json(getStore().categories.map(publicCategory)));
app.get('/api/faqs', (req, res) => res.json(getStore().faqs));
app.get('/api/products', (req, res) => {
  const query = text(req.query.q, 100).toLowerCase();
  const category = text(req.query.category, 100);
  let products = getStore().products.filter((product) => product.published);
  if (category) products = products.filter((product) => product.categoryId === category);
  if (query) products = products.filter((product) => `${product.name} ${product.description} ${product.reference}`.toLowerCase().includes(query));
  res.json(products.map(publicProduct));
});
app.get('/api/products/:slug', (req, res) => {
  const product = getStore().products.find((item) => item.slug === req.params.slug && item.published);
  if (!product) return res.status(404).json({ error: 'Product not found.' });
  res.json(publicProduct(product));
});

function validateEnquiry(body) {
  const name = text(body.name, 120);
  const phone = text(body.phone, 60);
  const email = text(body.email, 160);
  const company = text(body.company, 160);
  const message = text(body.message, 3000);
  const type = body.type === 'quote' ? 'quote' : body.type === 'contact' ? 'contact' : 'product';
  if (!name) return { error: 'Please enter your name.' };
  if (!phone && !email) return { error: 'Please provide a phone number or email address so we can respond.' };
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: 'Please enter a valid email address.' };
  if (Array.isArray(body.items) && body.items.some((item) => !item || typeof item !== 'object' || Array.isArray(item))) return { error: 'One of the product items is malformed.' };
  const items = Array.isArray(body.items) ? body.items.slice(0, 20).map((item) => {
    const source = item && typeof item === 'object' ? item : {};
    return {
      productId: text(source.productId, 120),
      reference: text(source.reference, 100),
      name: text(source.name, 160),
      quantity: text(String(source.quantity ?? ''), 80),
      specifications: text(source.specifications, 1200)
    };
  }) : [];
  if (items.length === 0 && !message) return { error: 'Please describe the product or requirement you need.' };
  return { value: { name, phone, email, company, message, type, items } };
}
app.post('/api/enquiries', submissionLimiter, publicMutation, (req, res) => {
  const validated = validateEnquiry(req.body || {});
  if (validated.error) return res.status(400).json({ error: validated.error });
  const invalidItem = validated.value.items.find((item) => item.productId && !getStore().products.some((product) => product.id === item.productId && product.published));
  if (invalidItem) return res.status(400).json({ error: 'One of the selected products is not available in the published catalogue.' });
  const reference = makeReference();
  const enquiry = { id: makeId('enquiry'), reference, ...validated.value, status: 'new', createdAt: new Date().toISOString() };
  updateStore((store) => { store.enquiries.unshift(enquiry); return enquiry; });
  res.status(201).json({ ok: true, reference, message: 'Your enquiry has been received for review. Nina Reed Plumbing & Civils Supplies will need to confirm availability, specifications and pricing.' });
});

app.post('/api/assistant', assistantLimiter, publicMutation, (req, res) => {
  const message = text(req.body?.message, 500).toLowerCase();
  const settings = getStore().settings;
  const categories = getStore().categories;
  let reply = 'Tell me what you are looking for—pipes, fittings, drainage, valves or civil materials—and I can point you to the right page.';
  let link = '/products';
  if (/stock|price|pricing|available|availability|delivery|deliver/.test(message)) {
    reply = `I cannot confirm live stock, prices or delivery from this website. Please call ${settings.phoneDisplay} or send a quotation request so the business can confirm your requirement.`;
    link = '/quote';
  } else if (/hour|open|closing|time/.test(message)) {
    reply = `The supplied listing states 7:00 AM – 5:00 PM for every day, including Sunday. The listing says hours may differ, so please call before travelling.`;
    link = '/contact';
  } else if (/where|location|address|direction|find you|ky a sand|kya sand/.test(message)) {
    reply = `The supplied address is ${settings.address}. Use the directions link for navigation and call ahead if you need to confirm access.`;
    link = '/contact';
  } else if (/quote|quotation|price request/.test(message)) {
    reply = 'You can add multiple products, quantities and specifications to one quotation request. The business will review it and prepare an official quotation; no price is calculated automatically.';
    link = '/quote';
  } else if (/contact|phone|call|whatsapp/.test(message)) {
    reply = `Call ${settings.phoneDisplay}. WhatsApp availability has not been verified, so please call if you are unsure.`;
    link = '/contact';
  } else if (/pipe|fitting|drain|valve|civil|storm|sewer|underground|water/.test(message)) {
    reply = `We can help you explore ${categories.map((category) => category.name).slice(0, 5).join(', ')}. Current stock and specifications must be confirmed by the business.`;
    link = '/products';
  } else if (/hello|hi|help/.test(message)) {
    reply = `Hello. I can help you find product categories, quotation requests, contact details or the Kya Sand location. What do you need?`;
  }
  res.json({ reply, link });
});

app.post('/api/admin/login', loginLimiter, publicMutation, (req, res) => {
  const username = text(req.body?.username, 80);
  const password = typeof req.body?.password === 'string' ? req.body.password.slice(0, 200) : '';
  const expectedUsername = process.env.ADMIN_USERNAME || 'admin';
  if (!process.env.ADMIN_PASSWORD && !process.env.ADMIN_PASSWORD_HASH) return res.status(503).json({ error: 'Administrator authentication is not configured. Set ADMIN_PASSWORD_HASH before going live.' });
  const usernameMatches = username === expectedUsername;
  const passwordMatchesResult = passwordMatches(password);
  if (!usernameMatches || !passwordMatchesResult) return res.status(401).json({ error: 'Invalid administrator username or password.' });
  setSessionCookie(res, createSession(username));
  res.json({ ok: true, username });
});
app.post('/api/admin/logout', requireAuth, adminMutation, (req, res) => { clearSessionCookie(res); res.json({ ok: true }); });
app.get('/api/admin/me', (req, res) => {
  const session = readSession(req);
  if (!session) return res.json({ authenticated: false });
  res.json({ authenticated: true, username: session.username });
});
app.get('/api/admin/products', requireAuth, (req, res) => res.json(getStore().products));
app.get('/api/admin/settings', requireAuth, (req, res) => res.json(getStore().settings));
app.get('/api/admin/categories', requireAuth, (req, res) => res.json(getStore().categories));
app.get('/api/admin/faqs', requireAuth, (req, res) => res.json(getStore().faqs));
app.get('/api/admin/overview', requireAuth, (req, res) => {
  const store = getStore();
  const enquiries = store.enquiries;
  res.json({
    totalEnquiries: enquiries.length,
    newQuotationRequests: enquiries.filter((item) => item.type === 'quote' && item.status === 'new').length,
    productEnquiries: enquiries.filter((item) => item.type === 'product').length,
    publishedProducts: store.products.filter((item) => item.published).length,
    categories: store.categories.length,
    recent: enquiries.slice(0, 6).map((item) => ({ id: item.id, reference: item.reference, name: item.name, type: item.type, status: item.status, createdAt: item.createdAt }))
  });
});
app.get('/api/admin/enquiries', requireAuth, (req, res) => res.json(getStore().enquiries));
app.patch('/api/admin/enquiries/:id', requireAuth, adminMutation, (req, res) => {
  const status = text(req.body?.status, 30);
  if (!['new', 'in_review', 'quoted', 'closed'].includes(status)) return res.status(400).json({ error: 'Invalid enquiry status.' });
  const enquiry = getStore().enquiries.find((item) => item.id === req.params.id);
  if (!enquiry) return res.status(404).json({ error: 'Enquiry not found.' });
  updateStore((store) => { store.enquiries.find((item) => item.id === req.params.id).status = status; });
  res.json({ ok: true, status });
});
app.delete('/api/admin/enquiries/:id', requireAuth, adminMutation, (req, res) => {
  if (!getStore().enquiries.some((item) => item.id === req.params.id)) return res.status(404).json({ error: 'Enquiry not found.' });
  updateStore((store) => { store.enquiries = store.enquiries.filter((item) => item.id !== req.params.id); });
  res.json({ ok: true });
});

function validateProduct(body, existing = {}) {
  const name = text(body.name ?? existing.name, 160);
  const categoryId = text(body.categoryId ?? existing.categoryId, 120);
  const description = text(body.description ?? existing.description, 2500);
  if (name.length < 2) return { error: 'Product name is required.' };
  if (!getStore().categories.some((category) => category.id === categoryId)) return { error: 'Choose a valid product category.' };
  const specifications = Array.isArray(body.specifications) ? body.specifications.slice(0, 12).map((item) => text(item, 300)).filter(Boolean) : (existing.specifications || []);
  const variants = Array.isArray(body.variants) ? body.variants.slice(0, 20).map((item) => text(item, 160)).filter(Boolean) : (existing.variants || []);
  const price = body.price === '' || body.price === null || body.price === undefined ? null : Number(body.price);
  const stock = body.stock === '' || body.stock === null || body.stock === undefined ? null : Number(body.stock);
  if (price !== null && (!Number.isFinite(price) || price < 0)) return { error: 'Price must be a positive number or left blank.' };
  if (stock !== null && (!Number.isInteger(stock) || stock < 0)) return { error: 'Stock must be a whole number or left blank.' };
  const image = text(body.image ?? existing.image, 500) || '/images/plumbing-materials.jpg';
  if (!/^(\/images\/|\/uploads\/|https:\/\/)/.test(image)) return { error: 'Use a local image path or a secure HTTPS image URL.' };
  return { value: {
    name, slug: existing.slug || slugify(name), categoryId, description,
    specifications, variants, reference: text(body.reference ?? existing.reference, 100) || `REF-${Date.now()}`,
    image,
    price, stock, published: body.published === undefined ? existing.published !== false : Boolean(body.published),
    example: body.example === undefined ? Boolean(existing.example) : Boolean(body.example),
    inventoryConfirmed: body.inventoryConfirmed === undefined ? Boolean(existing.inventoryConfirmed) : Boolean(body.inventoryConfirmed)
  } };
}
app.post('/api/admin/products', requireAuth, adminMutation, (req, res) => {
  const validated = validateProduct(req.body || {});
  if (validated.error) return res.status(400).json({ error: validated.error });
  const product = { id: makeId('prod'), ...validated.value, createdAt: new Date().toISOString() };
  updateStore((store) => { store.products.unshift(product); });
  res.status(201).json(product);
});
app.put('/api/admin/products/:id', requireAuth, adminMutation, (req, res) => {
  const existing = getStore().products.find((item) => item.id === req.params.id);
  if (!existing) return res.status(404).json({ error: 'Product not found.' });
  const validated = validateProduct(req.body || {}, existing);
  if (validated.error) return res.status(400).json({ error: validated.error });
  updateStore((store) => { Object.assign(store.products.find((item) => item.id === req.params.id), validated.value); });
  res.json({ ok: true });
});
app.delete('/api/admin/products/:id', requireAuth, adminMutation, (req, res) => {
  if (!getStore().products.some((item) => item.id === req.params.id)) return res.status(404).json({ error: 'Product not found.' });
  updateStore((store) => { store.products = store.products.filter((item) => item.id !== req.params.id); });
  res.json({ ok: true });
});
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 2 * 1024 * 1024, files: 1 },
  fileFilter: (req, file, callback) => callback(null, ['image/jpeg', 'image/png', 'image/webp'].includes(file.mimetype))
});
app.post('/api/admin/upload', requireAuth, adminMutation, (req, res) => {
  upload.single('image')(req, res, (error) => {
    if (error) return res.status(400).json({ error: error.code === 'LIMIT_FILE_SIZE' ? 'Image must be smaller than 2 MB.' : 'Upload could not be processed.' });
    if (!req.file) return res.status(400).json({ error: 'Choose a JPG, PNG or WebP image smaller than 2 MB.' });
    const extension = req.file.mimetype === 'image/png' ? '.png' : req.file.mimetype === 'image/webp' ? '.webp' : '.jpg';
    const filename = `${crypto.randomUUID()}${extension}`;
    fs.writeFileSync(path.join(uploadDir, filename), req.file.buffer, { flag: 'wx' });
    res.status(201).json({ url: `/uploads/${filename}` });
  });
});
app.put('/api/admin/settings', requireAuth, adminMutation, (req, res) => {
  const body = req.body || {};
  const allowed = ['businessName', 'phoneDisplay', 'phoneInternational', 'whatsappInternational', 'address', 'shortAddress', 'hoursNote', 'introduction', 'about', 'premisesImageNote'];
  const changes = {};
  for (const key of allowed) if (body[key] !== undefined) changes[key] = text(body[key], key === 'about' ? 3000 : 500);
  if (changes.businessName !== undefined && !changes.businessName) return res.status(400).json({ error: 'Business name cannot be empty.' });
  updateStore((store) => { Object.assign(store.settings, changes); });
  res.json({ ok: true });
});
app.put('/api/admin/faqs', requireAuth, adminMutation, (req, res) => {
  if (!Array.isArray(req.body?.faqs) || req.body.faqs.length > 30) return res.status(400).json({ error: 'Provide up to 30 FAQ entries.' });
  const faqs = req.body.faqs.map((item, index) => ({ id: text(item.id, 120) || makeId('faq'), question: text(item.question, 300), answer: text(item.answer, 2000) })).filter((item) => item.question && item.answer);
  if (faqs.length !== req.body.faqs.length) return res.status(400).json({ error: 'Every FAQ needs a question and answer.' });
  updateStore((store) => { store.faqs = faqs; });
  res.json({ ok: true });
});
app.post('/api/admin/categories', requireAuth, adminMutation, (req, res) => {
  const name = text(req.body?.name, 160);
  if (!name) return res.status(400).json({ error: 'Category name is required.' });
  const category = { id: makeId('cat'), name, slug: slugify(name), group: text(req.body?.group, 100) || 'Plumbing materials', description: text(req.body?.description, 1000), image: text(req.body?.image, 500) || '/images/plumbing-materials.jpg' };
  updateStore((store) => { store.categories.push(category); });
  res.status(201).json(category);
});
app.put('/api/admin/categories/:id', requireAuth, adminMutation, (req, res) => {
  const category = getStore().categories.find((item) => item.id === req.params.id);
  if (!category) return res.status(404).json({ error: 'Category not found.' });
  const name = text(req.body?.name ?? category.name, 160);
  updateStore((store) => { Object.assign(store.categories.find((item) => item.id === req.params.id), { name, slug: slugify(name), description: text(req.body?.description ?? category.description, 1000), group: text(req.body?.group ?? category.group, 100), image: text(req.body?.image ?? category.image, 500) }); });
  res.json({ ok: true });
});
app.delete('/api/admin/categories/:id', requireAuth, adminMutation, (req, res) => {
  if (getStore().products.some((item) => item.categoryId === req.params.id)) return res.status(400).json({ error: 'Move or remove products in this category first.' });
  updateStore((store) => { store.categories = store.categories.filter((item) => item.id !== req.params.id); });
  res.json({ ok: true });
});

function siteBase(req) {
  return (process.env.PUBLIC_SITE_URL || `${req.protocol}://${req.get('host')}`).replace(/\/$/, '');
}
const publicRoutes = ['/', '/about', '/products', '/categories', '/enquiries', '/quote', '/contact', '/faq', '/privacy', '/terms'];
app.get('/sitemap.xml', (req, res) => {
  const base = siteBase(req);
  const urls = publicRoutes.map((route) => `  <url><loc>${base}${route === '/' ? '/' : route}</loc><changefreq>weekly</changefreq><priority>${route === '/' ? '1.0' : '0.8'}</priority></url>`).join('\n');
  res.type('application/xml').send(`<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>`);
});
app.get('/robots.txt', (req, res) => {
  res.type('text/plain').send(`User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /api/\n\nSitemap: ${siteBase(req)}/sitemap.xml\n`);
});

app.use('/api', (req, res) => res.status(404).json({ error: 'API endpoint not found.' }));

if (isDevelopment) {
  const { createServer: createViteServer } = await import('vite');
  const vite = await createViteServer({ root, server: { middlewareMode: true, allowedHosts: true }, appType: 'spa' });
  app.use(vite.middlewares);
} else {
  app.use(express.static(path.join(root, 'dist'), { maxAge: '1h' }));
  app.get('*', (req, res) => res.sendFile(path.join(root, 'dist', 'index.html')));
}

app.use((error, req, res, next) => {
  console.error(`[request-error] ${req.method} ${req.path}: ${error.message}`);
  if (res.headersSent) return next(error);
  res.status(error.status || 500).json({ error: isDevelopment ? error.message : 'Something went wrong. Please try again.' });
});

app.listen(port, '0.0.0.0', () => console.log(`Nina Reed website listening on http://0.0.0.0:${port} (${isDevelopment ? 'preview' : 'production'})`));
