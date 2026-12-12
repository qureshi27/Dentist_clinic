import express from 'express';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  initDatabase,
  getServices,
  getServiceBySlug,
  getDoctors,
  getDoctorBySlug,
  getArticles,
  getArticleBySlug,
  getTestimonials,
  getFaqs,
  ALL_TIME_SLOTS,
  getBookedSlots,
  createAppointment,
  lookupAppointment,
  listAppointments,
  updateAppointmentStatus,
  createContact,
  listContacts,
  markContactRead,
  subscribeNewsletter,
  getDashboardStats
} from './db/database.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

initDatabase();

const app = express();
const ADMIN_PIN = process.env.ADMIN_PIN || '2026';
const SESSION_SECRET = process.env.SESSION_SECRET || 'smile-care-rwp-session-key';
const IS_PROD_HTTPS = Boolean(process.env.VERCEL || process.env.NODE_ENV === 'production');

const CLINIC_INFO = {
  name: 'Smile Care',
  tagline: 'Dental & Orthodontic Centre',
  city: 'Rawalpindi, Pakistan',
  address: 'Suite 14, Ground Floor, Commercial Boulevard, Chaklala Scheme III, Rawalpindi 46000',
  shortAddress: 'Chaklala Scheme III, Rawalpindi',
  phone: '+92 51 555 0148',
  whatsapp: '+92 300 555 0148',
  email: 'care@smilecarerwp.pk',
  hoursWeekday: 'Mon – Sat: 10:00 AM – 9:00 PM',
  hoursSunday: 'Sun: 11:00 AM – 5:00 PM (Urgent On-Call)',
  pmdcBadge: 'PMDC Certified Specialists'
};

const viewsDir = fs.existsSync(path.join(__dirname, 'views'))
  ? path.join(__dirname, 'views')
  : path.join(process.cwd(), 'views');

const publicDir = fs.existsSync(path.join(__dirname, 'public'))
  ? path.join(__dirname, 'public')
  : path.join(process.cwd(), 'public');

app.set('view engine', 'ejs');
app.set('views', viewsDir);

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(express.static(publicDir, { maxAge: '1h' }));

function signToken(payload) {
  const hmac = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  return `${payload}.${hmac}`;
}

function verifyToken(token) {
  if (!token || !token.includes('.')) return false;
  const idx = token.lastIndexOf('.');
  const payload = token.slice(0, idx);
  const sig = token.slice(idx + 1);
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(payload).digest('hex');
  if (sig.length !== expected.length) return false;
  return crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected)) && payload === 'staff-ok';
}

function parseCookies(req) {
  const header = req.headers.cookie || '';
  const out = {};
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq > 0) {
      out[part.slice(0, eq).trim()] = decodeURIComponent(part.slice(eq + 1).trim());
    }
  }
  return out;
}

function isAdminAuthenticated(req) {
  const cookies = parseCookies(req);
  return verifyToken(cookies.sc_staff);
}

app.use((req, res, next) => {
  res.locals.clinic = CLINIC_INFO;
  res.locals.currentPath = req.path;
  res.locals.servicesNav = getServices();
  res.locals.doctorsNav = getDoctors();
  res.locals.timeSlots = ALL_TIME_SLOTS;
  res.locals.todayIso = new Date().toISOString().slice(0, 10);
  next();
});

// ========================
// PAGE ROUTES
// ========================

app.get('/', (req, res) => {
  res.render('pages/home', {
    pageTitle: 'Smile Care Dental Clinic — Rawalpindi, Pakistan',
    pageDescription: 'Expert dental, orthodontic, whitening, and implant care in Chaklala Scheme III, Rawalpindi. Book your visit online with PMDC-certified specialists.',
    services: getServices(),
    doctors: getDoctors(),
    testimonials: getTestimonials(),
    articles: getArticles(),
    faqs: getFaqs()
  });
});

app.get('/about', (req, res) => {
  res.render('pages/about', {
    pageTitle: 'About Us — Smile Care Rawalpindi',
    pageDescription: 'Meet Smile Care Dental Clinic in Rawalpindi: Class-B autoclave hygiene, 3D digital scanning, and caring PMDC-certified specialists.',
    doctors: getDoctors(),
    testimonials: getTestimonials()
  });
});

app.get('/services', (req, res) => {
  const selectedCategory = req.query.category || 'All';
  const services = getServices();
  const categories = ['All', ...new Set(services.map((s) => s.category))];
  res.render('pages/services', {
    pageTitle: 'Dental Care Services — Smile Care Rawalpindi',
    pageDescription: 'Explore ultrasonic teeth cleaning, LED whitening, clear aligners, implants, and same-day emergency dental care in Rawalpindi.',
    services,
    categories,
    selectedCategory
  });
});

app.get('/services/:slug', (req, res) => {
  const service = getServiceBySlug(req.params.slug);
  if (!service) {
    return res.status(404).render('pages/404', {
      pageTitle: 'Service Not Found — Smile Care',
      pageDescription: 'The requested dental service could not be found.'
    });
  }
  const otherServices = getServices().filter((s) => s.slug !== service.slug).slice(0, 3);
  res.render('pages/service-detail', {
    pageTitle: `${service.title} — Smile Care Rawalpindi`,
    pageDescription: service.short_description,
    service,
    otherServices
  });
});

app.get('/pricing', (req, res) => {
  res.render('pages/pricing', {
    pageTitle: 'Transparent Pricing (PKR) — Smile Care Rawalpindi',
    pageDescription: 'Clear, upfront dental treatment pricing in Pakistani Rupees (PKR) with zero hidden fees and orthodontic installment plans.',
    services: getServices(),
    faqs: getFaqs()
  });
});

app.get('/team', (req, res) => {
  res.render('pages/team', {
    pageTitle: 'Our Dental Specialists — Smile Care Rawalpindi',
    pageDescription: 'Meet our PMDC-certified orthodontists, implant surgeons, endodontists, and dental hygienists in Rawalpindi.',
    doctors: getDoctors()
  });
});

app.get('/team/:slug', (req, res) => {
  const doctor = getDoctorBySlug(req.params.slug);
  if (!doctor) {
    return res.status(404).render('pages/404', {
      pageTitle: 'Doctor Not Found — Smile Care',
      pageDescription: 'The requested doctor profile could not be found.'
    });
  }
  res.render('pages/doctor-detail', {
    pageTitle: `${doctor.name} — Smile Care Rawalpindi`,
    pageDescription: `${doctor.name} (${doctor.credentials}) — ${doctor.specialty} at Smile Care Rawalpindi.`,
    doctor,
    otherDoctors: getDoctors().filter((d) => d.slug !== doctor.slug)
  });
});

app.get('/insights', (req, res) => {
  res.render('pages/insights', {
    pageTitle: 'Dental Health Insights — Smile Care Rawalpindi',
    pageDescription: 'Practical oral hygiene guides, brushing advice, and orthodontic tips written by Smile Care Rawalpindi dentists.',
    articles: getArticles()
  });
});

app.get('/insights/:slug', (req, res) => {
  const article = getArticleBySlug(req.params.slug);
  if (!article) {
    return res.status(404).render('pages/404', {
      pageTitle: 'Article Not Found — Smile Care',
      pageDescription: 'The requested article could not be found.'
    });
  }
  res.render('pages/article-detail', {
    pageTitle: `${article.title} — Smile Care Insights`,
    pageDescription: article.excerpt,
    article,
    relatedArticles: getArticles().filter((a) => a.slug !== article.slug)
  });
});

app.get('/appointments', (req, res) => {
  res.render('pages/appointments', {
    pageTitle: 'Book & Manage Appointment — Smile Care Rawalpindi',
    pageDescription: 'Schedule your visit online at Smile Care Rawalpindi or check an existing booking status using your reference code.',
    preselectedServiceId: req.query.service || '',
    preselectedDoctorId: req.query.doctor || ''
  });
});

app.get('/contact', (req, res) => {
  res.render('pages/contact', {
    pageTitle: 'Contact & Directions — Smile Care Rawalpindi',
    pageDescription: 'Visit Smile Care Dental Clinic in Chaklala Scheme III, Rawalpindi or send a message to our reception team.'
  });
});

app.get('/admin', (req, res) => {
  const authed = isAdminAuthenticated(req);
  const statusFilter = req.query.status || 'All';
  res.render('pages/admin', {
    pageTitle: 'Clinic Staff Portal — Smile Care Rawalpindi',
    pageDescription: 'Staff appointment and patient inquiry management dashboard.',
    authed,
    statusFilter,
    stats: authed ? getDashboardStats() : null,
    appointments: authed ? listAppointments(statusFilter) : [],
    contacts: authed ? listContacts() : []
  });
});

app.get('/privacy-policy', (req, res) => {
  res.render('pages/legal', {
    pageTitle: 'Privacy Policy — Smile Care Rawalpindi',
    pageDescription: 'Patient confidentiality and data protection policy at Smile Care Dental Clinic.',
    docTitle: 'Privacy Policy',
    docTag: 'Legal · Patient Privacy',
    sections: [
      {
        heading: '1. Patient Information Collected',
        body: 'When you book a dental appointment or contact Smile Care Dental Clinic, we collect only your name, phone number, optional email address, and clinical notes required to coordinate your visit in Rawalpindi.'
      },
      {
        heading: '2. Clinical Confidentiality',
        body: 'All dental radiographs, digital 3D scans, and treatment records are kept strictly confidential under Pakistan Medical & Dental Council (PMDC) clinical record standards and are never sold or shared with third-party marketers.'
      },
      {
        heading: '3. Data Updates & Removal',
        body: 'You may request updates or removal of non-clinical contact details anytime by emailing care@smilecarerwp.pk or calling our reception desk.'
      }
    ]
  });
});

app.get('/terms', (req, res) => {
  res.render('pages/legal', {
    pageTitle: 'Terms of Care — Smile Care Rawalpindi',
    pageDescription: 'Clinic terms, appointment scheduling guidelines, and treatment consent policies.',
    docTitle: 'Terms & Conditions',
    docTag: 'Legal · Clinic Terms',
    sections: [
      {
        heading: '1. Appointment Scheduling',
        body: 'Online booking confirms a reserved chair slot with your selected specialist. Please arrive 10 minutes early for new-patient registration or notify us at least 4 hours ahead to reschedule.'
      },
      {
        heading: '2. Clinical Assessments',
        body: 'Treatment estimates listed online in PKR represent standard procedures. Final clinical recommendations are confirmed after an in-clinic exam and diagnostic imaging.'
      },
      {
        heading: '3. Emergency Prioritization',
        body: 'Acute dental trauma and severe pain cases may receive urgent triage priority; our reception team communicates promptly if minor schedule adjustments occur.'
      }
    ]
  });
});

app.get('/refund-policy', (req, res) => {
  res.render('pages/legal', {
    pageTitle: 'Refund & Cancellation Policy — Smile Care Rawalpindi',
    pageDescription: 'Appointment cancellation, installment, and clinical refund terms at Smile Care.',
    docTitle: 'Refund & Cancellation Policy',
    docTag: 'Legal · Billing Policy',
    sections: [
      {
        heading: '1. Appointment Rescheduling',
        body: 'Consultations cancelled or rescheduled at least 4 hours prior to the reserved slot incur zero fees. Advance deposits, if paid for extended surgical slots, transfer directly to your new date.'
      },
      {
        heading: '2. Orthodontic & Implant Plans',
        body: 'Custom fabricated laboratory work (clear aligners, crowns, or surgical guides) cannot be refunded once fabrication begins; unused consultation balances remain refundable within 14 days.'
      }
    ]
  });
});

// ========================
// REST API ROUTES
// ========================

app.get('/api/health', (req, res) => {
  res.json({
    ok: true,
    clinic: CLINIC_INFO.name,
    city: CLINIC_INFO.city,
    runtime: process.env.VERCEL ? 'vercel-serverless' : 'node-server',
    timestamp: new Date().toISOString()
  });
});

app.get('/api/services', (req, res) => {
  res.json({ services: getServices() });
});

app.get('/api/doctors', (req, res) => {
  res.json({ doctors: getDoctors() });
});

app.get('/api/slots', (req, res) => {
  const { date, doctorId } = req.query;
  if (!date || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return res.status(400).json({ error: 'Valid YYYY-MM-DD date is required.' });
  }
  const booked = getBookedSlots(date, doctorId || null);
  const slots = ALL_TIME_SLOTS.map((time) => ({
    time,
    available: !booked.includes(time)
  }));
  res.json({ date, doctorId: doctorId || null, slots });
});

app.post('/api/appointments', (req, res) => {
  const {
    patient_name,
    patient_phone,
    patient_email,
    service_id,
    doctor_id,
    appointment_date,
    appointment_time,
    visit_type,
    notes
  } = req.body || {};

  if (!patient_name || patient_name.trim().length < 2) {
    return res.status(400).json({ error: 'Please enter the patient’s full name (at least 2 characters).' });
  }
  if (!patient_phone || !/^[+\d\s()-]{7,20}$/.test(patient_phone.trim())) {
    return res.status(400).json({ error: 'Please enter a valid Pakistani or international phone number.' });
  }
  if (patient_email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(patient_email.trim())) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  if (!appointment_date || !/^\d{4}-\d{2}-\d{2}$/.test(appointment_date)) {
    return res.status(400).json({ error: 'Please select a valid appointment date.' });
  }
  if (!appointment_time || !ALL_TIME_SLOTS.includes(appointment_time)) {
    return res.status(400).json({ error: 'Please choose an available clinic time slot.' });
  }

  try {
    const appointment = createAppointment({
      patient_name,
      patient_phone,
      patient_email,
      service_id,
      doctor_id,
      appointment_date,
      appointment_time,
      visit_type,
      notes
    });
    return res.status(201).json({
      message: 'Appointment confirmed! Please save your booking reference code.',
      appointment
    });
  } catch (err) {
    return res.status(err.status || 500).json({ error: err.message || 'Unable to book appointment.' });
  }
});

app.get('/api/appointments/lookup', (req, res) => {
  const { code, phone } = req.query;
  if (!code || !phone) {
    return res.status(400).json({ error: 'Please enter both your booking code (e.g., SC-1041) and phone number.' });
  }
  const appointment = lookupAppointment(code, phone);
  if (!appointment) {
    return res.status(404).json({ error: 'No matching appointment found. Please verify your booking code and phone number.' });
  }
  res.json({ appointment });
});

app.post('/api/contact', (req, res) => {
  const { name, phone, email, subject, message } = req.body || {};
  if (!name || name.trim().length < 2) {
    return res.status(400).json({ error: 'Please provide your name.' });
  }
  if (!phone || !/^[+\d\s()-]{7,20}$/.test(phone.trim())) {
    return res.status(400).json({ error: 'Please provide a valid phone number.' });
  }
  if (!message || message.trim().length < 8) {
    return res.status(400).json({ error: 'Please write a short message (at least 8 characters).' });
  }
  const saved = createContact({
    name,
    phone,
    email,
    subject: subject || 'General Clinic Inquiry',
    message
  });
  res.status(201).json({
    message: 'Thank you! Our Rawalpindi reception desk will contact you shortly.',
    contact: saved
  });
});

app.post('/api/newsletter', (req, res) => {
  const { email } = req.body || {};
  if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return res.status(400).json({ error: 'Please enter a valid email address.' });
  }
  const result = subscribeNewsletter(email);
  res.status(result.alreadySubscribed ? 200 : 201).json({
    message: result.alreadySubscribed
      ? 'You are already subscribed to Smile Care Dental Tips.'
      : 'Subscribed! Monthly oral health tips will arrive in your inbox.',
    alreadySubscribed: result.alreadySubscribed
  });
});

// ========================
// ADMIN AUTH & API ROUTES
// ========================

app.post('/api/admin/login', (req, res) => {
  const { pin } = req.body || {};
  if (String(pin || '').trim() !== ADMIN_PIN) {
    return res.status(401).json({ error: 'Incorrect staff PIN. Try demo PIN 2026.' });
  }
  const token = signToken('staff-ok');
  const secureFlag = IS_PROD_HTTPS ? '; Secure' : '';
  res.setHeader('Set-Cookie', `sc_staff=${encodeURIComponent(token)}; Path=/; HttpOnly; SameSite=Lax; Max-Age=28800${secureFlag}`);
  res.json({ ok: true });
});

app.post('/api/admin/logout', (req, res) => {
  const secureFlag = IS_PROD_HTTPS ? '; Secure' : '';
  res.setHeader('Set-Cookie', `sc_staff=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${secureFlag}`);
  res.json({ ok: true });
});

app.get('/api/admin/appointments', (req, res) => {
  if (!isAdminAuthenticated(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const status = req.query.status || 'All';
  res.json({
    stats: getDashboardStats(),
    appointments: listAppointments(status)
  });
});

app.patch('/api/admin/appointments/:id', (req, res) => {
  if (!isAdminAuthenticated(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const { status } = req.body || {};
  try {
    const updated = updateAppointmentStatus(req.params.id, status);
    if (!updated) {
      return res.status(404).json({ error: 'Appointment not found.' });
    }
    res.json({ appointment: updated, stats: getDashboardStats() });
  } catch (err) {
    res.status(err.status || 400).json({ error: err.message });
  }
});

app.patch('/api/admin/contacts/:id', (req, res) => {
  if (!isAdminAuthenticated(req)) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
  const updated = markContactRead(req.params.id);
  if (!updated) {
    return res.status(404).json({ error: 'Inquiry not found.' });
  }
  res.json({ contact: updated, stats: getDashboardStats() });
});

// ========================
// 404 & ERROR HANDLERS
// ========================

app.use((req, res) => {
  if (req.path.startsWith('/api/')) {
    return res.status(404).json({ error: 'API endpoint not found.' });
  }
  res.status(404).render('pages/404', {
    pageTitle: 'Page Not Found — Smile Care',
    pageDescription: 'The page you are looking for does not exist.'
  });
});

app.use((err, req, res, next) => {
  console.error(err);
  if (req.path.startsWith('/api/')) {
    return res.status(500).json({ error: 'Internal server error.' });
  }
  res.status(500).send('Something went wrong. Please try again.');
});

export default app;
