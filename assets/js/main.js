/* ==========================================================================
   Beijoca — Azimut 60 pés — Aluguel direto com o proprietário
   ========================================================================== */

document.addEventListener('DOMContentLoaded', () => {
  gsap.registerPlugin(ScrollTrigger);

  /* ----------------------------------------------------------------
     LOADER
     ---------------------------------------------------------------- */
  const loader = document.getElementById('loader');
  const loaderProgress = document.querySelector('.loader__progress');
  const heroImage = document.querySelector('.hero__image');

  let loaded = false;

  let fakeProgress = 0;
  const fakeInterval = setInterval(() => {
    if (fakeProgress < 90) {
      fakeProgress += Math.random() * 15;
      loaderProgress.style.width = Math.min(fakeProgress, 90) + '%';
    }
  }, 200);

  function hideLoader() {
    if (loaded) return;
    loaded = true;
    clearInterval(fakeInterval);
    loaderProgress.style.width = '100%';

    setTimeout(() => {
      loader.classList.add('is-hidden');
      initRevealAnimations();
      initNavScroll();
      initHeroParallax();
      initRouteMap();
      initRouteStops();
    }, 500);
  }

  if (heroImage.complete) {
    hideLoader();
  } else {
    heroImage.addEventListener('load', hideLoader);
  }
  setTimeout(hideLoader, 3000);

  /* ----------------------------------------------------------------
     HERO — Parallax
     ---------------------------------------------------------------- */
  function initHeroParallax() {
    gsap.to('.hero__image', {
      yPercent: 20,
      ease: 'none',
      scrollTrigger: {
        trigger: '.hero',
        start: 'top top',
        end: 'bottom top',
        scrub: true,
      }
    });
  }

  /* ----------------------------------------------------------------
     REVEAL ON SCROLL
     ---------------------------------------------------------------- */
  function initRevealAnimations() {
    const reveals = document.querySelectorAll('.reveal');

    reveals.forEach((el) => {
      const delay = el.classList.contains('reveal--delay') ? 0.2 : 0;

      gsap.to(el, {
        opacity: 1,
        y: 0,
        duration: 0.9,
        delay: delay,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: el,
          start: 'top 85%',
          toggleActions: 'play none none none',
        }
      });
    });

    const specCards = document.querySelectorAll('.spec-card');
    if (specCards.length) {
      gsap.to(specCards, {
        opacity: 1,
        y: 0,
        duration: 0.7,
        stagger: 0.1,
        ease: 'power2.out',
        scrollTrigger: {
          trigger: '.specs-grid',
          start: 'top 80%',
        }
      });
    }
  }

  /* ----------------------------------------------------------------
     NAV — Glass effect
     ---------------------------------------------------------------- */
  function initNavScroll() {
    const nav = document.querySelector('.nav');

    ScrollTrigger.create({
      start: 'top -80',
      end: 99999,
      onUpdate: (self) => {
        if (self.direction === 1 && window.scrollY > 80) {
          nav.classList.add('is-scrolled');
        } else if (window.scrollY <= 80) {
          nav.classList.remove('is-scrolled');
        }
      }
    });
  }

  /* ----------------------------------------------------------------
     MAPA INTERATIVO — Roteiro real
     ---------------------------------------------------------------- */
  const ROUTE_POINTS = [
    {
      name: 'Marina Sunshine',
      desc: 'Ponto de embarque — Av. Luiz Alberto Zanoni, 75, Guarujá',
      lat: -24.004667,
      lng: -46.292709,
      type: 'start'
    },
    {
      name: 'Praia do Góes',
      desc: 'A mais animada — clima badalado e agitado',
      lat: -23.998668,
      lng: -46.315549,
      type: 'stop'
    },
    {
      name: 'Praia do Sangava',
      desc: 'A mais tranquila — ideal para comer e relaxar',
      lat: -24.001578,
      lng: -46.320237,
      type: 'stop'
    }
  ];

  let map = null;
  let markers = [];

  function initRouteMap() {
    const mapEl = document.getElementById('route-map');
    if (!mapEl || typeof L === 'undefined') return;

    map = L.map('route-map', {
      scrollWheelZoom: false,
      zoomControl: true,
    }).setView([-24.001, -46.309], 14);

    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OSM</a> &copy; <a href="https://carto.com/">CARTO</a>',
      maxZoom: 19,
    }).addTo(map);

    function createIcon(label, isStart) {
      return L.divIcon({
        className: 'custom-marker',
        html: '<div style="' +
          'width:' + (isStart ? '40px' : '36px') + ';height:' + (isStart ? '40px' : '36px') + ';border-radius:50%;' +
          'background:' + (isStart ? '#c8a96e' : '#0a0a0a') + ';' +
          'border:2px solid ' + (isStart ? '#fff' : '#c8a96e') + ';' +
          'display:flex;align-items:center;justify-content:center;' +
          'font-family:Cormorant Garamond,serif;font-size:' + (isStart ? '13px' : '14px') + ';color:#fff;' +
          'box-shadow:0 4px 20px rgba(0,0,0,0.4);' +
          '">' + label + '</div>',
        iconSize: isStart ? [40, 40] : [36, 36],
        iconAnchor: isStart ? [20, 20] : [18, 18],
        popupAnchor: [0, -22],
      });
    }

    ROUTE_POINTS.forEach((point, i) => {
      const isStart = point.type === 'start';
      const label = isStart ? '&#9875;' : String(i);
      const icon = createIcon(label, isStart);

      const marker = L.marker([point.lat, point.lng], { icon })
        .addTo(map)
        .bindPopup(
          '<div class="map-popup">' +
            '<strong>' + point.name + '</strong>' +
            '<span>' + point.desc + '</span>' +
          '</div>'
        );

      markers.push(marker);
    });

    // Draw route: Marina → Góes → Sangava
    const routeCoords = ROUTE_POINTS.map(p => [p.lat, p.lng]);
    L.polyline(routeCoords, {
      color: '#c8a96e',
      weight: 2.5,
      opacity: 0.7,
      dashArray: '8, 8',
      smoothFactor: 1.5,
    }).addTo(map);

    // Return line: Sangava → Marina
    L.polyline([routeCoords[2], routeCoords[0]], {
      color: 'rgba(200,169,110,0.35)',
      weight: 2,
      dashArray: '4, 8',
      smoothFactor: 1.5,
    }).addTo(map);

    const bounds = L.latLngBounds(routeCoords);
    map.fitBounds(bounds, { padding: [50, 50] });
  }

  /* ----------------------------------------------------------------
     ROUTE STOPS — Interatividade
     ---------------------------------------------------------------- */
  function initRouteStops() {
    const stops = document.querySelectorAll('.route-stop');
    if (!stops.length || !map) return;

    stops.forEach((stop) => {
      stop.addEventListener('click', () => {
        const idx = parseInt(stop.dataset.stop, 10);
        if (isNaN(idx) || !ROUTE_POINTS[idx]) return;

        stops.forEach(s => s.classList.remove('is-active'));
        stop.classList.add('is-active');

        const point = ROUTE_POINTS[idx];
        map.flyTo([point.lat, point.lng], 15, { duration: 0.8 });
        if (markers[idx]) {
          markers[idx].openPopup();
        }
      });
    });
  }

  /* ================================================================
     BOOKING MODAL
     ================================================================ */

  const EMBARQUE_OPTIONS = [
    { id: 'santos', name: 'Ponte Edgar Perdigão', desc: 'Ponta da Praia — Santos' },
    { id: 'guaruja', name: 'Marina Sunshine', desc: 'Guarujá' },
  ];

  const TIME_SLOTS = [
    { id: 'manha', name: '10h às 17h', duration: '7 horas de passeio' },
    { id: 'tarde', name: '11h às 18h', duration: '7 horas de passeio' },
  ];

  function generateAvailableDates() {
    const dates = new Set();
    const today = new Date();
    for (let i = 1; i <= 60; i++) {
      const d = new Date(today);
      d.setDate(today.getDate() + i);
      const day = d.getDay();
      if (day === 0 || day === 6 || Math.random() < 0.7) {
        dates.add(d.toISOString().split('T')[0]);
      }
    }
    return dates;
  }

  const availableDates = generateAvailableDates();

  const dateFmt = new Intl.DateTimeFormat('pt-BR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  const MONTH_NAMES = ['Janeiro','Fevereiro','Março','Abril','Maio','Junho','Julho','Agosto','Setembro','Outubro','Novembro','Dezembro'];

  // State
  const bookingState = { step: 1, date: null, adults: 2, children: 0, embarque: null, slot: null };

  // DOM
  const bookingEl    = document.getElementById('booking');
  const backdrop     = bookingEl.querySelector('.booking__backdrop');
  const dialog       = bookingEl.querySelector('.booking__dialog');
  const progressBar  = document.getElementById('booking-progress');
  const btnBack      = document.getElementById('booking-back');
  const btnNext      = document.getElementById('booking-next');
  const btnClose     = document.getElementById('booking-close');
  const btnAgendar   = document.getElementById('btn-agendar');
  const calGrid      = document.getElementById('cal-grid');
  const calMonth     = document.getElementById('cal-month');
  const calPrev      = document.getElementById('cal-prev');
  const calNext      = document.getElementById('cal-next');
  const embarqueEl   = document.getElementById('booking-embarque');
  const slotsEl      = document.getElementById('booking-slots');
  const summaryEl    = document.getElementById('booking-summary');
  const paxAdultsEl  = document.getElementById('pax-adults');
  const paxChildEl   = document.getElementById('pax-children');

  let calViewDate = new Date();
  calViewDate.setDate(1);
  calViewDate.setMonth(calViewDate.getMonth() + 1);

  // Open / Close
  function openBooking() {
    bookingState.step = 1;
    bookingState.date = null;
    bookingState.adults = 2;
    bookingState.children = 0;
    bookingState.embarque = null;
    bookingState.slot = null;
    paxAdultsEl.textContent = '2';
    paxChildEl.textContent = '0';

    bookingEl.classList.add('is-open');
    document.body.style.overflow = 'hidden';
    updateStep();
    renderCalendar();

    gsap.to(backdrop, { opacity: 1, duration: 0.35, ease: 'power2.out' });
    gsap.to(dialog, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' });
  }

  function closeBooking() {
    gsap.to(dialog, { opacity: 0, y: 40, duration: 0.3, ease: 'power2.in' });
    gsap.to(backdrop, {
      opacity: 0, duration: 0.3,
      onComplete() {
        bookingEl.classList.remove('is-open');
        document.body.style.overflow = '';
      }
    });
  }

  btnAgendar.addEventListener('click', openBooking);
  btnClose.addEventListener('click', closeBooking);
  backdrop.addEventListener('click', closeBooking);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && bookingEl.classList.contains('is-open')) closeBooking();
  });

  // Step navigation
  function updateStep() {
    const panels = bookingEl.querySelectorAll('.booking__panel');
    panels.forEach(p => {
      p.classList.toggle('is-active', parseInt(p.dataset.panel) === bookingState.step);
    });

    progressBar.style.width = (bookingState.step * 25) + '%';
    btnBack.classList.toggle('is-hidden', bookingState.step === 1);

    if (bookingState.step === 4) {
      renderSummary();
      btnNext.textContent = 'Confirmar via WhatsApp';
      btnNext.classList.add('booking__btn--whatsapp');
      btnNext.disabled = false;
    } else {
      btnNext.textContent = 'Próximo';
      btnNext.classList.remove('booking__btn--whatsapp');
      validateStep();
    }

    if (bookingState.step === 2) updatePaxButtons();
    if (bookingState.step === 3) {
      renderEmbarque();
      renderSlots();
    }
  }

  function validateStep() {
    let valid = false;
    if (bookingState.step === 1) valid = bookingState.date !== null;
    if (bookingState.step === 2) valid = bookingState.adults >= 1;
    if (bookingState.step === 3) valid = bookingState.embarque !== null && bookingState.slot !== null;
    btnNext.disabled = !valid;
  }

  btnNext.addEventListener('click', () => {
    if (bookingState.step === 4) {
      sendWhatsApp();
      return;
    }
    if (bookingState.step < 4) {
      bookingState.step++;
      updateStep();
    }
  });

  btnBack.addEventListener('click', () => {
    if (bookingState.step > 1) {
      bookingState.step--;
      updateStep();
    }
  });

  // Calendar
  function renderCalendar() {
    const year = calViewDate.getFullYear();
    const month = calViewDate.getMonth();
    calMonth.textContent = MONTH_NAMES[month] + ' ' + year;

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const nowMonth = new Date();
    nowMonth.setDate(1);
    nowMonth.setHours(0, 0, 0, 0);
    calPrev.disabled = (year < nowMonth.getFullYear() || (year === nowMonth.getFullYear() && month <= nowMonth.getMonth()));

    const maxMonth = new Date();
    maxMonth.setMonth(maxMonth.getMonth() + 3);
    calNext.disabled = (year > maxMonth.getFullYear() || (year === maxMonth.getFullYear() && month >= maxMonth.getMonth()));

    const firstDay = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();

    calGrid.innerHTML = '';

    for (let i = 0; i < firstDay; i++) {
      const empty = document.createElement('span');
      empty.className = 'booking__cal-day booking__cal-day--empty';
      calGrid.appendChild(empty);
    }

    for (let d = 1; d <= daysInMonth; d++) {
      const btn = document.createElement('button');
      btn.className = 'booking__cal-day';
      btn.textContent = d;

      const dateObj = new Date(year, month, d);
      const iso = dateObj.toISOString().split('T')[0];

      if (dateObj <= today || !availableDates.has(iso)) {
        btn.disabled = true;
      }

      if (dateObj.toDateString() === today.toDateString()) {
        btn.classList.add('is-today');
      }

      if (bookingState.date === iso) {
        btn.classList.add('is-selected');
      }

      btn.addEventListener('click', () => {
        bookingState.date = iso;
        bookingState.slot = null;
        renderCalendar();
        validateStep();
      });

      calGrid.appendChild(btn);
    }
  }

  calPrev.addEventListener('click', () => {
    calViewDate.setMonth(calViewDate.getMonth() - 1);
    renderCalendar();
  });

  calNext.addEventListener('click', () => {
    calViewDate.setMonth(calViewDate.getMonth() + 1);
    renderCalendar();
  });

  // Passengers
  document.querySelectorAll('.booking__pax-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const pax = btn.dataset.pax;
      const action = btn.dataset.action;
      const total = bookingState.adults + bookingState.children;

      if (pax === 'adults') {
        if (action === 'inc' && total < 16) bookingState.adults++;
        if (action === 'dec' && bookingState.adults > 1) bookingState.adults--;
        paxAdultsEl.textContent = bookingState.adults;
      } else {
        if (action === 'inc' && total < 16) bookingState.children++;
        if (action === 'dec' && bookingState.children > 0) bookingState.children--;
        paxChildEl.textContent = bookingState.children;
      }

      updatePaxButtons();
      validateStep();
    });
  });

  function updatePaxButtons() {
    const total = bookingState.adults + bookingState.children;
    const btns = bookingEl.querySelectorAll('.booking__pax-btn');
    btns.forEach(btn => {
      const pax = btn.dataset.pax;
      const action = btn.dataset.action;
      if (action === 'inc') {
        btn.disabled = total >= 16;
      } else {
        btn.disabled = pax === 'adults' ? bookingState.adults <= 1 : bookingState.children <= 0;
      }
    });
  }

  // Embarque
  function renderEmbarque() {
    embarqueEl.innerHTML = '';
    EMBARQUE_OPTIONS.forEach(opt => {
      const card = document.createElement('div');
      card.className = 'booking__slot' + (bookingState.embarque === opt.id ? ' is-selected' : '');
      card.innerHTML =
        '<div class="booking__slot-name">' + opt.name + '</div>' +
        '<div class="booking__slot-duration">' + opt.desc + '</div>';

      card.addEventListener('click', () => {
        bookingState.embarque = opt.id;
        renderEmbarque();
        validateStep();
      });

      embarqueEl.appendChild(card);
    });
  }

  // Time Slots
  function renderSlots() {
    slotsEl.innerHTML = '';
    TIME_SLOTS.forEach(slot => {
      const card = document.createElement('div');
      card.className = 'booking__slot' + (bookingState.slot === slot.id ? ' is-selected' : '');
      card.innerHTML =
        '<div class="booking__slot-name">' + slot.name + '</div>' +
        '<div class="booking__slot-duration">' + slot.duration + '</div>';

      card.addEventListener('click', () => {
        bookingState.slot = slot.id;
        renderSlots();
        validateStep();
      });

      slotsEl.appendChild(card);
    });
  }

  // Summary
  function renderSummary() {
    const dateObj = new Date(bookingState.date + 'T12:00:00');
    const embarque = EMBARQUE_OPTIONS.find(e => e.id === bookingState.embarque);
    const slot = TIME_SLOTS.find(s => s.id === bookingState.slot);

    const paxText = bookingState.adults + ' adulto' + (bookingState.adults > 1 ? 's' : '') +
      (bookingState.children > 0 ? ' + ' + bookingState.children + ' criança' + (bookingState.children > 1 ? 's' : '') : '');

    summaryEl.innerHTML =
      '<div class="booking__summary-row">' +
        '<span class="booking__summary-label">Data</span>' +
        '<span class="booking__summary-value">' + dateFmt.format(dateObj) + '</span>' +
      '</div>' +
      '<div class="booking__summary-row">' +
        '<span class="booking__summary-label">Passageiros</span>' +
        '<span class="booking__summary-value">' + paxText + '</span>' +
      '</div>' +
      '<div class="booking__summary-row">' +
        '<span class="booking__summary-label">Embarque</span>' +
        '<span class="booking__summary-value">' + embarque.name + '</span>' +
      '</div>' +
      '<div class="booking__summary-row">' +
        '<span class="booking__summary-label">Horário</span>' +
        '<span class="booking__summary-value">' + slot.name + '</span>' +
      '</div>';
  }

  // WhatsApp
  function sendWhatsApp() {
    const dateObj = new Date(bookingState.date + 'T12:00:00');
    const embarque = EMBARQUE_OPTIONS.find(e => e.id === bookingState.embarque);
    const slot = TIME_SLOTS.find(s => s.id === bookingState.slot);

    const paxText = bookingState.adults + ' adulto' + (bookingState.adults > 1 ? 's' : '') +
      (bookingState.children > 0 ? ', ' + bookingState.children + ' criança' + (bookingState.children > 1 ? 's' : '') : '');

    const msg = 'Olá! Gostaria de reservar um passeio na Beijoca (Azimut 60 pés).\n\n' +
      'Data: ' + dateFmt.format(dateObj) + '\n' +
      'Passageiros: ' + paxText + '\n' +
      'Embarque: ' + embarque.name + ' (' + embarque.desc + ')\n' +
      'Horário: ' + slot.name + '\n\n' +
      'Aguardo confirmação!';

    const phone = '5513999999999';
    window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(msg), '_blank');
  }

  /* ----------------------------------------------------------------
     LIGHTBOX — abrir foto em tela cheia
     ---------------------------------------------------------------- */
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxClose = document.getElementById('lightbox-close');

  if (lightbox) {
    document.querySelectorAll('.galeria__item[data-lightbox]').forEach(item => {
      item.addEventListener('click', () => {
        const src = item.dataset.lightbox;
        lightboxImg.src = src;
        lightbox.classList.add('is-open');
        document.body.style.overflow = 'hidden';
      });
    });

    function closeLightbox() {
      lightbox.classList.remove('is-open');
      document.body.style.overflow = '';
    }

    lightboxClose.addEventListener('click', (e) => {
      e.stopPropagation();
      closeLightbox();
    });

    lightbox.addEventListener('click', closeLightbox);

    lightboxImg.addEventListener('click', (e) => {
      e.stopPropagation();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && lightbox.classList.contains('is-open')) closeLightbox();
    });
  }
});
