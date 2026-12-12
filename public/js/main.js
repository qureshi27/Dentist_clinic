// Conditional Popover API polyfill (only when missing)
if (!Object.hasOwn(HTMLElement.prototype, 'popover')) {
  import('https://unpkg.com/@oddbird/popover-polyfill@latest/dist/popover.min.js').catch(() => {});
}

// Exclusive <details name> fallback if browser lacks it
if (!Object.hasOwn(HTMLDetailsElement.prototype, 'name')) {
  document.addEventListener(
    'toggle',
    (event) => {
      const details = event.target;
      if (!(details instanceof HTMLDetailsElement) || !details.open || !details.hasAttribute('name')) return;
      const name = CSS.escape(details.getAttribute('name'));
      for (const other of document.querySelectorAll(`details[name="${name}"]`)) {
        if (other !== details) other.open = false;
      }
    },
    { capture: true }
  );
}

// Responsive Navbar measurement (no hard-coded breakpoint)
(() => {
  const header = document.querySelector('.site-header');
  const inner = header?.querySelector('.header-inner');
  const menu = header?.querySelector('#site-menu');
  if (!header || !inner || !menu) return;

  let prevWidth = 0;

  const updateNavLayout = () => {
    const currentlyWide = header.classList.contains('is-wide');
    const currentWidth = header.getBoundingClientRect().width;
    if (!currentlyWide && currentWidth <= prevWidth && prevWidth !== 0) {
      prevWidth = currentWidth;
      return;
    }
    prevWidth = currentWidth;

    const wasPopoverOpen = !currentlyWide && menu.matches(':popover-open');
    header.classList.add('is-measuring');
    header.classList.add('is-wide');
    menu.removeAttribute('popover');

    const fits = inner.scrollWidth <= inner.clientWidth + 1;
    if (fits) {
      header.classList.add('is-wide');
      menu.removeAttribute('popover');
    } else {
      header.classList.remove('is-wide');
      menu.setAttribute('popover', 'auto');
      if (wasPopoverOpen) {
        try {
          menu.showPopover();
        } catch {}
      }
    }

    requestAnimationFrame(() => header.classList.remove('is-measuring'));
  };

  const ro = new ResizeObserver(updateNavLayout);
  ro.observe(header);
  ro.observe(menu);
  updateNavLayout();
})();

// Native <dialog> Modal Booking Triggers + Safari closedby="any" Fallback
(() => {
  const modal = document.getElementById('booking-modal');
  if (!modal) return;

  if (!('closedBy' in HTMLDialogElement.prototype)) {
    const isOutside = (e, dialog) => {
      const r = dialog.getBoundingClientRect();
      return e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom;
    };
    let pressedOutside = false;
    modal.addEventListener('pointerdown', (e) => {
      pressedOutside = isOutside(e, modal);
    });
    modal.addEventListener('pointerup', (e) => {
      if (pressedOutside && isOutside(e, modal)) modal.close();
    });
  }

  document.addEventListener('click', (e) => {
    const trigger = e.target.closest('[data-open-booking]');
    if (!trigger) return;
    e.preventDefault();

    const serviceId = trigger.getAttribute('data-service-id') || '';
    const doctorId = trigger.getAttribute('data-doctor-id') || '';
    const serviceSelect = modal.querySelector('[name="service_id"]');
    const doctorSelect = modal.querySelector('[name="doctor_id"]');

    if (serviceSelect && serviceId) serviceSelect.value = serviceId;
    if (doctorSelect && doctorId) doctorSelect.value = doctorId;

    modal.showModal();
    refreshFormSlots(modal.querySelector('form'));
  });

  modal.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => modal.close());
  });
})();

// Accessible Validation & Polite Announcer (Modern Web Guidance)
(() => {
  const linkError = (el, shown) => {
    const errorId = el.dataset.error;
    if (!errorId) return;
    const ids = (el.getAttribute('aria-describedby') || '')
      .split(/\s+/)
      .filter((id) => id && id !== errorId);
    if (shown) ids.push(errorId);
    if (ids.length) el.setAttribute('aria-describedby', ids.join(' '));
    else el.removeAttribute('aria-describedby');
  };

  const announcer = document.createElement('div');
  announcer.setAttribute('aria-live', 'polite');
  announcer.classList.add('visually-hidden');
  document.body.append(announcer);
  let announceTimer;
  let announcedField;

  const spokenText = (node) => {
    const copy = node.cloneNode(true);
    copy.querySelectorAll('[aria-hidden="true"]').forEach((n) => n.remove());
    return copy.textContent.replace(/\s+/g, ' ').trim();
  };

  const announceError = (el) => {
    const error = document.getElementById(el.dataset.error);
    if (!error) return;
    const label = el.labels?.[0] ? `${spokenText(el.labels[0])}: ` : '';
    clearTimeout(announceTimer);
    announcer.textContent = '';
    announcedField = el;
    announceTimer = setTimeout(() => {
      announcer.textContent = label + spokenText(error);
    }, 450);
  };

  const flagged = new WeakSet();
  const announced = new WeakSet();
  const supportsUserInvalid = CSS.supports('selector(:user-invalid)');

  const syncAria = (el, announce = false) => {
    if (!el.matches?.('input, select, textarea')) return;
    const invalid = supportsUserInvalid
      ? el.matches(':user-invalid')
      : el.classList.contains('user-invalid-fallback');

    if (invalid) {
      if (announce && !announced.has(el)) {
        announceError(el);
        announced.add(el);
      }
      el.setAttribute('aria-invalid', 'true');
      linkError(el, true);
      flagged.add(el);
    } else if (flagged.has(el) || el.getAttribute('aria-invalid') !== 'true') {
      el.setAttribute('aria-invalid', 'false');
      linkError(el, false);
      flagged.delete(el);
      announced.delete(el);
      if (announcedField === el) {
        clearTimeout(announceTimer);
        announcer.textContent = '';
      }
    }
  };

  document.querySelectorAll('input, select, textarea').forEach((el) => {
    if (!el.hasAttribute('aria-invalid')) el.setAttribute('aria-invalid', 'false');
  });

  if (!supportsUserInvalid) {
    const dirty = new WeakMap();
    const mark = (el, type) => {
      if (!el.checkValidity) return;
      if (type === 'invalid') {
        dirty.set(el, { touched: true, blurred: true });
      } else {
        const s = dirty.get(el) || { touched: false, blurred: false };
        if (type === 'blur') s.blurred = true;
        else s.touched = true;
        dirty.set(el, s);
      }
      const state = dirty.get(el);
      if (state && (state.blurred || type === 'invalid')) {
        el.classList.toggle('user-invalid-fallback', !el.validity.valid);
        el.classList.toggle('user-valid-fallback', el.validity.valid);
      }
    };
    document.addEventListener('blur', (e) => mark(e.target, 'blur'), true);
    document.addEventListener('input', (e) => mark(e.target, 'input'));
    document.addEventListener('invalid', (e) => mark(e.target, 'invalid'), true);
  }

  document.addEventListener('blur', (e) => syncAria(e.target, true), true);
  document.addEventListener('input', (e) => {
    if (e.target.hasAttribute('aria-invalid')) syncAria(e.target);
  });
  document.addEventListener('change', (e) => syncAria(e.target, true), true);
  document.addEventListener(
    'invalid',
    (e) => {
      announced.add(e.target);
      syncAria(e.target);
    },
    true
  );
  document.addEventListener(
    'reset',
    (e) => {
      setTimeout(() => [...e.target.elements].forEach((el) => syncAria(el)));
    },
    true
  );
})();

// Dynamic Slot Availability Loader
async function refreshFormSlots(form) {
  if (!form) return;
  const dateInput = form.querySelector('[name="appointment_date"]');
  const doctorSelect = form.querySelector('[name="doctor_id"]');
  const slotInputs = form.querySelectorAll('input[name="appointment_time"]');
  if (!dateInput || !slotInputs.length || !dateInput.value) return;

  try {
    const params = new URLSearchParams({ date: dateInput.value });
    if (doctorSelect?.value) params.set('doctorId', doctorSelect.value);
    const res = await fetch(`/api/slots?${params.toString()}`);
    if (!res.ok) return;
    const data = await res.json();
    const availability = new Map(data.slots.map((s) => [s.time, s.available]));

    let firstAvailable = null;
    let checkedStillValid = false;

    slotInputs.forEach((radio) => {
      const avail = availability.get(radio.value) !== false;
      radio.disabled = !avail;
      if (!avail && radio.checked) {
        radio.checked = false;
      }
      if (avail && radio.checked) checkedStillValid = true;
      if (avail && !firstAvailable) firstAvailable = radio;
    });

    if (!checkedStillValid && firstAvailable) {
      firstAvailable.checked = true;
    }
  } catch {
    // Graceful network fallback
  }
}

// AJAX Form Handling (Appointments, Contact, Newsletter, Lookup)
(() => {
  document.querySelectorAll('.js-booking-form').forEach((form) => {
    const dateInput = form.querySelector('[name="appointment_date"]');
    const doctorSelect = form.querySelector('[name="doctor_id"]');
    if (dateInput) dateInput.addEventListener('change', () => refreshFormSlots(form));
    if (doctorSelect) doctorSelect.addEventListener('change', () => refreshFormSlots(form));
    refreshFormSlots(form);

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!form.reportValidity()) {
        const firstInvalid = form.querySelector(':invalid');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const statusBox = form.querySelector('.js-form-status');
      const submitBtn = form.querySelector('button[type="submit"]');
      const originalText = submitBtn.textContent;
      submitBtn.disabled = true;
      submitBtn.textContent = 'Confirming Visit...';

      const payload = Object.fromEntries(new FormData(form).entries());

      try {
        const res = await fetch('/api/appointments', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || 'Could not confirm appointment.');
        }

        const appt = data.appointment;
        statusBox.className = 'form-status is-visible form-status--success js-form-status';
        statusBox.innerHTML = `
          <strong>Appointment Confirmed — Code ${appt.booking_code}</strong><br>
          <span>${appt.patient_name} · ${appt.appointment_date} at ${appt.appointment_time}</span><br>
          <small>${appt.service_title || 'Dental Consultation'} ${appt.doctor_name ? 'with ' + appt.doctor_name : ''}. Present code <strong>${appt.booking_code}</strong> at our Chaklala Scheme III reception.</small>
        `;
        form.reset();
        if (dateInput && !dateInput.value) dateInput.value = dateInput.min || '';
        refreshFormSlots(form);
      } catch (err) {
        statusBox.className = 'form-status is-visible form-status--error js-form-status';
        statusBox.textContent = err.message;
      } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
      }
    });
  });

  // Contact Inquiry Form
  const contactForm = document.getElementById('contact-form');
  if (contactForm) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!contactForm.reportValidity()) return;
      const statusBox = contactForm.querySelector('.js-form-status');
      const btn = contactForm.querySelector('button[type="submit"]');
      btn.disabled = true;
      const payload = Object.fromEntries(new FormData(contactForm).entries());
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Unable to send message.');
        statusBox.className = 'form-status is-visible form-status--success js-form-status';
        statusBox.textContent = data.message;
        contactForm.reset();
      } catch (err) {
        statusBox.className = 'form-status is-visible form-status--error js-form-status';
        statusBox.textContent = err.message;
      } finally {
        btn.disabled = false;
      }
    });
  }

  // Footer Newsletter Forms
  document.querySelectorAll('.js-newsletter-form').forEach((form) => {
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const statusBox = form.parentElement.querySelector('.js-newsletter-status');
      const email = form.querySelector('input[name="email"]').value;
      try {
        const res = await fetch('/api/newsletter', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ email })
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Could not subscribe.');
        statusBox.className = 'form-status is-visible form-status--success js-newsletter-status';
        statusBox.textContent = data.message;
        form.reset();
      } catch (err) {
        statusBox.className = 'form-status is-visible form-status--error js-newsletter-status';
        statusBox.textContent = err.message;
      }
    });
  });

  // Appointment Lookup Form
  const lookupForm = document.getElementById('lookup-form');
  if (lookupForm) {
    lookupForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const resultBox = document.getElementById('lookup-result');
      const params = new URLSearchParams(new FormData(lookupForm));
      try {
        const res = await fetch(`/api/appointments/lookup?${params.toString()}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || 'Booking not found.');
        const a = data.appointment;
        resultBox.className = 'form-status is-visible form-status--success';
        resultBox.innerHTML = `
          <strong>Booking ${a.booking_code} · Status: ${a.status}</strong><br>
          Patient: ${a.patient_name} (${a.patient_phone})<br>
          Date & Time: ${a.appointment_date} at ${a.appointment_time}<br>
          Treatment: ${a.service_title || 'General Checkup'} ${a.doctor_name ? '· ' + a.doctor_name : ''}
        `;
      } catch (err) {
        resultBox.className = 'form-status is-visible form-status--error';
        resultBox.textContent = err.message;
      }
    });
  }

  // Services Page Category Filter
  const filterBtns = document.querySelectorAll('[data-filter-category]');
  const filterCards = document.querySelectorAll('[data-service-category]');
  if (filterBtns.length && filterCards.length) {
    filterBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const cat = btn.getAttribute('data-filter-category');
        filterBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
        filterCards.forEach((card) => {
          const match = cat === 'All' || card.getAttribute('data-service-category') === cat;
          card.hidden = !match;
        });
      });
    });
  }
})();
