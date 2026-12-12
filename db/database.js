import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const isVercel = Boolean(process.env.VERCEL);
const dataDir = isVercel ? '/tmp' : path.join(__dirname, '..', 'data');
const storePath = path.join(dataDir, 'smilecare.json');

export const ALL_TIME_SLOTS = [
  '10:00 AM',
  '11:00 AM',
  '12:00 PM',
  '02:00 PM',
  '03:00 PM',
  '04:00 PM',
  '05:00 PM',
  '06:30 PM',
  '07:30 PM'
];

function createSeedData() {
  const today = new Date();
  const fmtDate = (offset) => {
    const d = new Date(today);
    d.setDate(d.getDate() + offset);
    return d.toISOString().slice(0, 10);
  };

  return {
    services: [
      {
        id: 1,
        code: '01',
        slug: 'teeth-cleaning',
        title: 'Teeth Cleaning & Scaling',
        category: 'Preventive Care',
        short_description: 'Gentle ultrasonic scaling, stain polishing, and comprehensive oral hygiene checkup.',
        full_description: 'Our ultrasonic scaling and air-polishing treatment removes plaque, stubborn tea/coffee tartar, and surface stains comfortably without enamel abrasion. Every visit includes an intraoral camera review and personalized gum-health plan.',
        duration_minutes: 40,
        price_pkr: 4500,
        price_label: 'PKR 4,500',
        highlights: ['Ultrasonic painless scaling', 'Air-flow stain & tea/coffee polish', 'Digital gum health charting', 'Fluoride protective glaze'],
        steps: ['Digital intraoral scan & plaque map', 'Gentle ultrasonic tartar removal', 'Diamond-paste polishing & rinse', 'Preventive home care briefing'],
        is_featured: 1,
        sort_order: 1
      },
      {
        id: 2,
        code: '02',
        slug: 'teeth-whitening',
        title: 'Teeth Whitening',
        category: 'Cosmetic Dentistry',
        short_description: 'In-clinic LED enamel brightening delivering up to 6 shades lighter results in a single visit.',
        full_description: 'Formulated with desensitizing potassium nitrate, our clinical LED whitening brightens teeth safely in 60 minutes while protecting enamel hydration—ideal for weddings, graduations, and professional confidence.',
        duration_minutes: 60,
        price_pkr: 22000,
        price_label: 'PKR 22,000',
        highlights: ['Up to 6–8 shades brighter', 'Desensitizing mineral gel', 'Single 60-minute session', 'Take-home shade maintenance kit'],
        steps: ['Baseline digital shade recording', 'Protective gingival barrier application', 'Three 15-minute LED gel cycles', 'Post-whitening enamel remineralization'],
        is_featured: 1,
        sort_order: 2
      },
      {
        id: 3,
        code: '03',
        slug: 'orthodontics',
        title: 'Orthodontics & Clear Aligners',
        category: 'Alignment',
        short_description: '3D-scanned clear aligners and low-profile ceramic or metal braces for teens and adults.',
        full_description: 'Led by our FCPS-certified orthodontist in Rawalpindi, we design predictable bite correction using digital 3D intraoral scanning—eliminating messy putty impressions. Choose discreet clear aligners or precision self-ligating braces.',
        duration_minutes: 45,
        price_pkr: 95000,
        price_label: 'From PKR 95,000',
        highlights: ['3D digital bite simulation', 'Clear aligners & ceramic braces', 'Flexible monthly installments', 'Custom retention care included'],
        steps: ['Digital 3D smile & jaw scan', 'Custom treatment simulation preview', 'Precision appliance or aligner fit', 'Monthly milestone progress reviews'],
        is_featured: 1,
        sort_order: 3
      },
      {
        id: 4,
        code: '04',
        slug: 'dental-implants',
        title: 'Dental Implants',
        category: 'Restorative',
        short_description: 'Titanium and zirconia implants engineered for lifelong strength and natural aesthetics.',
        full_description: 'Replace missing teeth permanently with Swiss and German titanium implant systems guided by CBCT 3D bone imaging. Our implantologist ensures minimal surgical discomfort and lifelike porcelain crown matching.',
        duration_minutes: 75,
        price_pkr: 85000,
        price_label: 'From PKR 85,000',
        highlights: ['3D CBCT guided placement', 'Biocompatible titanium fixtures', 'Custom shade-matched crown', '10-year clinical fixture warranty'],
        steps: ['3D CBCT bone density assessment', 'Guided minimally invasive placement', 'Healing abutment & integration check', 'Final custom porcelain crown fit'],
        is_featured: 1,
        sort_order: 4
      },
      {
        id: 5,
        code: '05',
        slug: 'emergency-care',
        title: 'Emergency Dental Care',
        category: 'Urgent Relief',
        short_description: 'Same-day pain relief for acute toothaches, knocked-out teeth, swelling, and broken crowns.',
        full_description: 'Dental emergencies cannot wait. Smile Care reserves dedicated same-day urgent slots in Rawalpindi for severe tooth pain, trauma, abscesses, or fractured restorations—stabilizing comfort within the hour.',
        duration_minutes: 30,
        price_pkr: 3500,
        price_label: 'PKR 3,500',
        highlights: ['Same-day urgent appointments', 'Digital periapical X-ray included', 'Immediate pain & infection control', 'Sunday on-call emergency line'],
        steps: ['Rapid triage & digital radiograph', 'Local comfort anesthesia', 'Targeted stabilization or drainage', 'Clear follow-up recovery plan'],
        is_featured: 1,
        sort_order: 5
      },
      {
        id: 6,
        code: '06',
        slug: 'fillings-restorations',
        title: 'Fillings & Root Canals',
        category: 'Endodontics',
        short_description: 'Tooth-colored composite restorations and single-sitting microscopic root canal therapy.',
        full_description: 'Save natural teeth comfortably using apex-located rotary endodontics and BPA-free nano-hybrid composite fillings that blend invisibly with your natural enamel shade.',
        duration_minutes: 50,
        price_pkr: 12000,
        price_label: 'From PKR 6,500',
        highlights: ['Single-sitting rotary RCT option', 'Invisible nano-composite fillings', 'Electronic apex precision', 'Digital low-radiation X-rays'],
        steps: ['Pain-free topical & local numbing', 'Precision decay or canal cleaning', 'Bioceramic seal & light-cured layer', 'Bite balancing & smooth polish'],
        is_featured: 1,
        sort_order: 6
      }
    ],
    doctors: [
      {
        id: 1,
        slug: 'dr-ayesha-siddiqui',
        name: 'Dr. Ayesha Siddiqui',
        role: 'Lead Orthodontist',
        credentials: 'BDS, FCPS (Orthodontics)',
        experience_years: 11,
        specialty: 'Clear Aligners & Smile Architecture',
        bio: 'Dr. Ayesha leads orthodontic care at Smile Care Rawalpindi, combining 3D digital treatment planning with gentle, conservative biomechanics for children, teens, and working adults.',
        languages: 'English, Urdu, Punjabi',
        schedule_days: 'Mon, Tue, Thu, Sat',
        image_url: '/images/doctor-ayesha.jpg',
        pmdc_reg: 'PMDC #44812-D',
        sort_order: 1
      },
      {
        id: 2,
        slug: 'dr-muhammad-awais',
        name: 'Dr. Muhammad Awais',
        role: 'FCPS Dentistry',
        credentials: 'BDS, FCPS Dentistry',
        experience_years: 13,
        specialty: 'Restorative, Implant & Cosmetic Dentistry',
        bio: 'Lead dental specialist at Smile Care Rawalpindi, Dr. Muhammad Awais (FCPS Dentistry) combines minimally invasive restorative and implant dentistry with calm, patient-focused care.',
        languages: 'English, Urdu',
        schedule_days: 'Mon, Wed, Fri, Sat',
        image_url: '/images/doctor-awais.jpg',
        pmdc_reg: 'PMDC #39205-D',
        sort_order: 2
      },
      {
        id: 3,
        slug: 'dr-sanaullah-khan',
        name: 'Dr. Sanaullah Khan',
        role: 'Consultant Endodontist',
        credentials: 'BDS, MCPS (Operative Dentistry)',
        experience_years: 14,
        specialty: 'Painless Root Canals & Restorations',
        bio: 'Known by patients for calm, unhurried consultations, Dr. Sanaullah performs single-sitting rotary root canal therapy and microscopic tooth preservation.',
        languages: 'English, Urdu, Pashto',
        schedule_days: 'Tue, Wed, Thu, Fri',
        image_url: '/images/doctor-sanaullah.jpg',
        pmdc_reg: 'PMDC #36190-D',
        sort_order: 3
      },
      {
        id: 4,
        slug: 'dr-mahnoor-raza',
        name: 'Dr. Mahnoor Raza',
        role: 'Cosmetic & Hygiene Specialist',
        credentials: 'BDS, Cert. Aesthetic Dentistry',
        experience_years: 7,
        specialty: 'Whitening, Scaling & Pediatric Care',
        bio: 'Dr. Mahnoor focuses on preventive hygiene, gentle children’s dentistry, and enamel-safe teeth whitening tailored to sensitive teeth.',
        languages: 'English, Urdu',
        schedule_days: 'Mon – Sat',
        image_url: '/images/doctor-mahnoor.jpg',
        pmdc_reg: 'PMDC #58144-D',
        sort_order: 4
      }
    ],
    articles: [
      {
        id: 1,
        slug: '5-tips-to-keep-your-teeth-healthy',
        title: '5 Daily Habits to Protect Enamel & Prevent Sensitivity',
        excerpt: 'Learn simple, evidence-backed daily habits that keep your teeth clean, bright, and cavity-free between checkups.',
        content: `Consistent oral care does not require complicated routines—just intentional timing and the right technique. Here are five clinical habits our Rawalpindi dentists recommend to every patient:\n\n1. Wait 30 minutes after chai or citrus before brushing. Acidic drinks temporarily soften enamel; rinsing with plain water first protects tooth structure.\n\n2. Switch to an extra-soft bristle brush angled at 45 degrees toward the gumline rather than scrubbing horizontally.\n\n3. Floss or use interdental brushes once every night before sleep, when salivary flow naturally drops.\n\n4. Choose fluoride toothpaste (1,450 ppm) and spit without immediately rinsing with large amounts of water so the minerals stay active.\n\n5. Schedule ultrasonic scaling every six months so minor plaque never hardens into gum-irritating calculus.`,
        category: 'Preventive Care',
        read_time: '4 min read',
        published_date: 'Oct 18, 2026',
        author_name: 'Dr. Mahnoor Raza',
        image_url: '/images/clinic-suite.jpg'
      },
      {
        id: 2,
        slug: 'how-to-choose-the-right-toothbrush',
        title: 'Manual vs. Electric Toothbrushes: Which Suits Your Gums?',
        excerpt: 'Find out what bristle softness, head size, and brushing pressure suit sensitive gums, braces, and crowns.',
        content: `Walking down a pharmacy aisle in Saddar or Bahria Town presents dozens of toothbrush claims. From a clinical standpoint, bristle softness matters far more than brand packaging.\n\nPatients with gum recession or tooth-colored fillings should always select ultra-soft or soft rounded nylon bristles. Medium and hard bristles gradually wear away root cementum and expose sensitive dentin.\n\nFor patients undergoing clear aligner therapy or braces, an oscillating electric toothbrush with a built-in two-minute timer and pressure sensor helps clean around brackets without bruising gum tissue. Replace your brush head every 90 days—or sooner after recovering from a seasonal cold.`,
        category: 'Patient Guide',
        read_time: '3 min read',
        published_date: 'Nov 04, 2026',
        author_name: 'Dr. Ayesha Siddiqui',
        image_url: '/images/hero-dental.jpg'
      },
      {
        id: 3,
        slug: 'clear-aligners-vs-braces-rawalpindi',
        title: 'Clear Aligners vs. Ceramic Braces: Choosing Your Smile Path',
        excerpt: 'Compare treatment duration, comfort, maintenance, and PKR cost transparency before starting orthodontics.',
        content: `Both clear aligners and modern low-profile braces move teeth predictably when planned by a specialist orthodontist. The right choice depends on your bite complexity and daily lifestyle.\n\nClear aligners are removable, nearly invisible in photos, and allow normal brushing and meals—ideal for university students and professionals across Rawalpindi and Islamabad. Ceramic or self-ligating braces work 24/7 without relying on daily wear discipline, making them highly effective for complex crowding or deep bite corrections.\n\nAt Smile Care, your initial consultation includes a 3D digital scan so you can preview your projected smile outcome before committing.`,
        category: 'Orthodontics',
        read_time: '5 min read',
        published_date: 'Nov 22, 2026',
        author_name: 'Dr. Ayesha Siddiqui',
        image_url: '/images/clinic-suite.jpg'
      }
    ],
    testimonials: [
      { id: 1, patient_name: 'Zainab Tariq', treatment: 'Teeth Whitening & Scaling', location: 'Chaklala Scheme III, Rawalpindi', rating: 5, quote: 'The best dental experience I have ever had! Friendly staff, spotless sterilization, and completely pain-free whitening.', is_featured: 1 },
      { id: 2, patient_name: 'Bilal Ahmed', treatment: 'Dental Implant', location: 'Bahria Town Phase 4, Rawalpindi', rating: 5, quote: 'Dr. Muhammad Awais explained every scan clearly and the implant procedure was gentler than a routine filling. Truly world-class care right here in Rawalpindi.', is_featured: 0 },
      { id: 3, patient_name: 'Hira Mansoor', treatment: 'Clear Aligners', location: 'Satellite Town, Rawalpindi', rating: 5, quote: 'From the 3D digital scan to monthly check-ins, Dr. Ayesha made my aligner journey effortless. My confidence in photos is completely transformed.', is_featured: 0 },
      { id: 4, patient_name: 'Usman Farooq', treatment: 'Root Canal Therapy', location: 'Saddar, Rawalpindi', rating: 5, quote: 'Came in with severe toothache on a Sunday morning and walked out pain-free in under an hour. Transparent PKR pricing with zero surprises.', is_featured: 0 }
    ],
    faqs: [
      { id: 1, question: 'Where is Smile Care located in Rawalpindi, and is parking available?', answer: 'Smile Care Dental Clinic is located at Suite 14, Ground Floor, Commercial Boulevard, Chaklala Scheme III, Rawalpindi (5 minutes from Saddar and Koral Interchange). Dedicated patient parking and wheelchair-accessible ground-floor entry are available right outside the clinic.', category: 'Location & Hours', sort_order: 1 },
      { id: 2, question: 'What are your clinic hours and do you handle dental emergencies?', answer: 'We are open Monday to Saturday from 10:00 AM to 9:00 PM. On Sundays, our emergency dental team operates on-call urgent slots between 11:00 AM and 5:00 PM for acute toothaches, swelling, or trauma.', category: 'Location & Hours', sort_order: 2 },
      { id: 3, question: 'How do you ensure instrument sterilization and hygiene?', answer: 'Every reusable handpiece and surgical instrument goes through ultrasonic enzymatic cleaning, individual medical-grade pouching, and Class-B vacuum autoclave sterilization monitored with chemical indicators before every single patient.', category: 'Safety & Hygiene', sort_order: 3 },
      { id: 4, question: 'Are consultation fees and treatment prices transparent in PKR?', answer: 'Yes. A comprehensive specialist consultation including digital checkup is PKR 2,000 (waived when proceeding with same-day treatment). Before any procedure begins, you receive a written PKR treatment estimate with installment options for orthodontics and implants.', category: 'Pricing & Payments', sort_order: 4 },
      { id: 5, question: 'Can I reschedule or verify my booked appointment online?', answer: 'Yes. After booking you receive a unique reference code (such as SC-1042). You can check your confirmation status anytime on our Appointments page or call our reception desk at +92 51 555 0148.', category: 'Appointments', sort_order: 5 }
    ],
    appointments: [
      {
        id: 1,
        booking_code: 'SC-1041',
        patient_name: 'Fatima Javed',
        patient_phone: '0300-5128490',
        patient_email: 'fatima.j@example.pk',
        service_id: 1,
        doctor_id: 4,
        appointment_date: fmtDate(1),
        appointment_time: '11:00 AM',
        visit_type: 'In-Clinic Consultation',
        notes: 'Routine 6-month scaling and checkup',
        status: 'Confirmed',
        created_at: new Date().toISOString()
      },
      {
        id: 2,
        booking_code: 'SC-1042',
        patient_name: 'Saad Mehmood',
        patient_phone: '0333-5489201',
        patient_email: 'saad.mehmood@example.pk',
        service_id: 3,
        doctor_id: 1,
        appointment_date: fmtDate(1),
        appointment_time: '03:00 PM',
        visit_type: '3D Smile Scan',
        notes: 'Interested in clear aligners',
        status: 'Confirmed',
        created_at: new Date().toISOString()
      },
      {
        id: 3,
        booking_code: 'SC-1043',
        patient_name: 'Amna Qaiser',
        patient_phone: '0321-5901122',
        patient_email: 'amna.q@example.pk',
        service_id: 2,
        doctor_id: 4,
        appointment_date: fmtDate(2),
        appointment_time: '12:00 PM',
        visit_type: 'In-Clinic Treatment',
        notes: 'Pre-wedding teeth whitening',
        status: 'Pending',
        created_at: new Date().toISOString()
      },
      {
        id: 4,
        booking_code: 'SC-1044',
        patient_name: 'Tariq Mahmood',
        patient_phone: '0345-5112398',
        patient_email: 'tariq.m@example.pk',
        service_id: 4,
        doctor_id: 2,
        appointment_date: fmtDate(0),
        appointment_time: '05:00 PM',
        visit_type: 'Implant Assessment',
        notes: 'Upper molar CBCT review',
        status: 'Completed',
        created_at: new Date().toISOString()
      }
    ],
    contacts: [],
    newsletter_subscribers: []
  };
}

let state = null;

function loadStore() {
  if (state) return state;
  try {
    if (fs.existsSync(storePath)) {
      const parsed = JSON.parse(fs.readFileSync(storePath, 'utf8'));
      if (parsed && Array.isArray(parsed.services)) {
        state = parsed;
        return state;
      }
    }
  } catch {
    // Fall back to clean seed if file is missing or unreadable
  }
  state = createSeedData();
  saveStore();
  return state;
}

function saveStore() {
  try {
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(storePath, JSON.stringify(state, null, 2), 'utf8');
  } catch {
    // Keep in-memory state working even in restricted filesystems
  }
}

export function initDatabase() {
  loadStore();
}

export function getServices() {
  return [...loadStore().services].sort((a, b) => a.sort_order - b.sort_order);
}

export function getServiceBySlug(slug) {
  return loadStore().services.find((s) => s.slug === slug) || null;
}

export function getDoctors() {
  return [...loadStore().doctors].sort((a, b) => a.sort_order - b.sort_order);
}

export function getDoctorBySlug(slug) {
  return loadStore().doctors.find((d) => d.slug === slug) || null;
}

export function getArticles() {
  return [...loadStore().articles].sort((a, b) => a.id - b.id);
}

export function getArticleBySlug(slug) {
  return loadStore().articles.find((a) => a.slug === slug) || null;
}

export function getTestimonials() {
  return [...loadStore().testimonials].sort((a, b) => b.is_featured - a.is_featured || a.id - b.id);
}

export function getFaqs() {
  return [...loadStore().faqs].sort((a, b) => a.sort_order - b.sort_order);
}

export function getBookedSlots(date, doctorId = null) {
  const { appointments } = loadStore();
  return appointments
    .filter((a) => {
      if (a.appointment_date !== date || a.status === 'Cancelled') return false;
      if (doctorId) return Number(a.doctor_id) === Number(doctorId);
      return true;
    })
    .map((a) => a.appointment_time);
}

function enrichAppointment(appt) {
  if (!appt) return null;
  const store = loadStore();
  const srv = store.services.find((s) => s.id === appt.service_id);
  const doc = store.doctors.find((d) => d.id === appt.doctor_id);
  return {
    ...appt,
    service_title: srv ? srv.title : null,
    service_price: srv ? srv.price_label : null,
    doctor_name: doc ? doc.name : null,
    doctor_role: doc ? doc.role : null
  };
}

export function createAppointment(payload) {
  const store = loadStore();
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
  } = payload;

  if (doctor_id) {
    const conflict = store.appointments.find(
      (a) =>
        a.appointment_date === appointment_date &&
        a.appointment_time === appointment_time &&
        Number(a.doctor_id) === Number(doctor_id) &&
        a.status !== 'Cancelled'
    );
    if (conflict) {
      const err = new Error('Selected doctor is already booked for that date and time slot. Please choose another time.');
      err.status = 409;
      throw err;
    }
  }

  const maxId = store.appointments.reduce((m, a) => Math.max(m, a.id), 0);
  const nextId = maxId + 1;
  const booking_code = `SC-${1041 + nextId}`;

  const record = {
    id: nextId,
    booking_code,
    patient_name: patient_name.trim(),
    patient_phone: patient_phone.trim(),
    patient_email: (patient_email || '').trim(),
    service_id: service_id ? Number(service_id) : null,
    doctor_id: doctor_id ? Number(doctor_id) : null,
    appointment_date,
    appointment_time,
    visit_type: visit_type || 'In-Clinic Consultation',
    notes: (notes || '').trim(),
    status: 'Confirmed',
    created_at: new Date().toISOString()
  };

  store.appointments.push(record);
  saveStore();
  return enrichAppointment(record);
}

export function getAppointmentById(id) {
  const found = loadStore().appointments.find((a) => a.id === Number(id));
  return enrichAppointment(found);
}

export function lookupAppointment(bookingCode, phone) {
  const cleanCode = String(bookingCode || '').trim().toUpperCase();
  const cleanPhone = String(phone || '').replace(/[\s-]/g, '');
  const matches = loadStore().appointments.filter((a) => a.booking_code.toUpperCase() === cleanCode);
  const match = matches.find((r) => r.patient_phone.replace(/[\s-]/g, '').endsWith(cleanPhone.slice(-7)));
  return enrichAppointment(match);
}

export function listAppointments(statusFilter = '') {
  let rows = loadStore().appointments;
  if (statusFilter && statusFilter !== 'All') {
    rows = rows.filter((a) => a.status === statusFilter);
  }
  return [...rows]
    .sort((a, b) => a.appointment_date.localeCompare(b.appointment_date) || b.id - a.id)
    .map(enrichAppointment);
}

export function updateAppointmentStatus(id, status) {
  const allowed = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
  if (!allowed.includes(status)) {
    const err = new Error('Invalid status value.');
    err.status = 400;
    throw err;
  }
  const store = loadStore();
  const target = store.appointments.find((a) => a.id === Number(id));
  if (!target) return null;
  target.status = status;
  saveStore();
  return enrichAppointment(target);
}

export function createContact({ name, phone, email, subject, message }) {
  const store = loadStore();
  const nextId = store.contacts.reduce((m, c) => Math.max(m, c.id), 0) + 1;
  const record = {
    id: nextId,
    name: name.trim(),
    phone: phone.trim(),
    email: (email || '').trim(),
    subject: subject.trim(),
    message: message.trim(),
    status: 'Unread',
    created_at: new Date().toISOString()
  };
  store.contacts.push(record);
  saveStore();
  return record;
}

export function listContacts() {
  return [...loadStore().contacts].sort((a, b) => b.id - a.id);
}

export function markContactRead(id) {
  const store = loadStore();
  const target = store.contacts.find((c) => c.id === Number(id));
  if (!target) return null;
  target.status = 'Reviewed';
  saveStore();
  return target;
}

export function subscribeNewsletter(email) {
  const store = loadStore();
  const normalized = email.trim().toLowerCase();
  const existing = store.newsletter_subscribers.find((n) => n.email === normalized);
  if (existing) {
    return { alreadySubscribed: true, subscriber: existing };
  }
  const nextId = store.newsletter_subscribers.reduce((m, n) => Math.max(m, n.id), 0) + 1;
  const record = {
    id: nextId,
    email: normalized,
    created_at: new Date().toISOString()
  };
  store.newsletter_subscribers.push(record);
  saveStore();
  return { alreadySubscribed: false, subscriber: record };
}

export function getDashboardStats() {
  const store = loadStore();
  return {
    totalAppointments: store.appointments.length,
    confirmedCount: store.appointments.filter((a) => a.status === 'Confirmed').length,
    pendingCount: store.appointments.filter((a) => a.status === 'Pending').length,
    unreadContacts: store.contacts.filter((c) => c.status === 'Unread').length,
    subscriberCount: store.newsletter_subscribers.length
  };
}

export default {
  initDatabase
};
