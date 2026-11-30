/* Plasma Studio — homepage interactions */
(function () {
  'use strict';

  var mobileMQ = window.matchMedia('(max-width: 767px)');
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- Desktop "Services" dropdown ---------- */
  var dd = document.querySelector('.nav-dropdown');
  if (dd) {
    var ddBtn = dd.querySelector('.nav-dropdown-toggle');
    var ddMenu = dd.querySelector('.nav-dropdown-menu');
    var hoverCapable = window.matchMedia('(hover: hover)').matches;
    var closeTimer;

    var setDD = function (open) {
      ddBtn.setAttribute('aria-expanded', String(open));
      ddMenu.classList.toggle('is-open', open);
    };

    ddBtn.addEventListener('click', function () {
      setDD(ddBtn.getAttribute('aria-expanded') !== 'true');
    });
    if (hoverCapable) {
      dd.addEventListener('mouseenter', function () { clearTimeout(closeTimer); setDD(true); });
      dd.addEventListener('mouseleave', function () { closeTimer = setTimeout(function () { setDD(false); }, 120); });
    }
    document.addEventListener('click', function (e) { if (!dd.contains(e.target)) setDD(false); });
    dd.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { setDD(false); ddBtn.focus(); }
    });
  }

  /* ---------- Mobile menu ---------- */
  var menu = document.getElementById('mobile-menu');
  var openBtn = document.querySelector('.menu-toggle');
  var closeBtn = document.querySelector('.menu-close');

  function setMenu(open) {
    if (!menu) return;
    menu.hidden = !open;
    document.body.classList.toggle('menu-open', open);
    openBtn.setAttribute('aria-expanded', String(open));
    if (open) closeBtn.focus(); else openBtn.focus({ preventScroll: true });
  }
  if (menu && openBtn && closeBtn) {
    openBtn.addEventListener('click', function () { setMenu(true); });
    closeBtn.addEventListener('click', function () { setMenu(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && !menu.hidden) setMenu(false);
    });
    menu.addEventListener('click', function (e) {
      if (e.target.closest('a')) setMenu(false);
    });
    mobileMQ.addEventListener('change', function (e) { if (!e.matches && !menu.hidden) setMenu(false); });

    var svcToggle = menu.querySelector('.mobile-services-toggle');
    var svcList = document.getElementById('mobile-services');
    svcToggle.addEventListener('click', function () {
      var open = svcToggle.getAttribute('aria-expanded') !== 'true';
      svcToggle.setAttribute('aria-expanded', String(open));
      svcList.classList.toggle('is-open', open);
    });
  }

  /* ---------- Hero photo ring: infinite clockwise rotation ----------
     A full ring of wedge-shaped windows travels around a centre that sits below the
     hero, so only the top arc is visible. Each photo is fixed inside its wedge, so the
     whole ring turns as one piece (the spin itself is a CSS animation: .arc-spin).
     All numbers are in the 1440px design's units (the SVG viewBox scales them). */
  var arc = document.querySelector('.hero-arc');
  if (arc) {
    var NS = 'http://www.w3.org/2000/svg';
    var CX = 720.5, CY = 628.5;      // ring centre (centre of the white circle)
    var R_OUT = 628, R_IN = 330;     // inner edge sits under the white circle
    var R_IMG = 512;                 // distance from centre to the middle of each photo
    var IMG_W = 320, IMG_H = 264;    // photo crop box, just big enough to fill a wedge
    var GAP = 9;                     // white gap between wedges
    var COUNT = 13;                  // ~27.7° per wedge, close to the design
    var STEP = 360 / COUNT;

    // 10 photos, people and products alternating.
    // fx/fy = focal point (0–1) kept in view when the photo is cropped into its wedge.
    var PHOTOS = [
      { src: 'assets/images/hero-4.jpg',   w: 1054, h: 840,  fx: 0.60, fy: 0.30 }, // 0 couple
      { src: 'assets/images/hero-6.webp',  w: 1200, h: 1800, fx: 0.50, fy: 0.33 }, // 1 clothes rack
      { src: 'assets/images/hero-1.png',   w: 1920, h: 1280, fx: 0.40, fy: 0.28 }, // 2 man in vest
      { src: 'assets/images/hero-7.jpg',   w: 1200, h: 1200, fx: 0.50, fy: 0.55 }, // 3 iced drinks
      { src: 'assets/images/hero-5.jpg',   w: 2000, h: 1335, fx: 0.50, fy: 0.45 }, // 4 family
      { src: 'assets/images/hero-8.webp',  w: 1200, h: 1847, fx: 0.50, fy: 0.60 }, // 5 beer bottle
      { src: 'assets/images/hero-2.jpg',   w: 800,  h: 1200, fx: 0.45, fy: 0.30 }, // 6 fashion
      { src: 'assets/images/hero-9.webp',  w: 904,  h: 1200, fx: 0.48, fy: 0.52 }, // 7 headphones
      { src: 'assets/images/hero-3.jpg',   w: 1054, h: 840,  fx: 0.50, fy: 0.25 }, // 8 man in suit
      { src: 'assets/images/hero-10.jpg',  w: 640,  h: 1120, fx: 0.50, fy: 0.27 }  // 9 ice cream
    ];
    // Which photo goes in each of the 13 wedges. 13 wedges > 10 photos, so three repeat;
    // each repeat sits 6+ wedges from its twin, so the two are never on screen together.
    var SEQUENCE = [0, 1, 2, 3, 4, 5, 0, 6, 1, 7, 2, 8, 9];
    var START_INDEX = 4; // family photo starts at the top, as in the design

    // Wedge outline pointing straight up, with straight edges offset by GAP/2.
    var half = (STEP / 2) * Math.PI / 180;
    var edgePoint = function (r, side) { // side: -1 left, +1 right
      var g = GAP / 2, t = Math.sqrt(r * r - g * g);
      var dx = side * Math.sin(half), dy = -Math.cos(half);
      var nx = -side * Math.cos(half), ny = -Math.sin(half);
      return (t * dx + g * nx).toFixed(2) + ' ' + (t * dy + g * ny).toFixed(2);
    };
    var wedgePath = 'M' + edgePoint(R_IN, -1) + ' L' + edgePoint(R_OUT, -1) +
      ' A' + R_OUT + ' ' + R_OUT + ' 0 0 1 ' + edgePoint(R_OUT, 1) +
      ' L' + edgePoint(R_IN, 1) +
      ' A' + R_IN + ' ' + R_IN + ' 0 0 0 ' + edgePoint(R_IN, -1) + ' Z';

    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('class', 'arc-ring');
    svg.setAttribute('viewBox', '0 0 1440 333');
    svg.setAttribute('preserveAspectRatio', 'xMidYMin meet');
    var defs = document.createElementNS(NS, 'defs');
    var spin = document.createElementNS(NS, 'g');   // rotated by CSS
    spin.setAttribute('class', 'arc-spin');
    var root = document.createElementNS(NS, 'g');
    // Start with the family photo (index 2) at the top, as in the design.
    root.setAttribute('transform', 'translate(' + CX + ' ' + CY + ') rotate(' + (-START_INDEX * STEP) + ')');
    svg.appendChild(defs);
    spin.appendChild(root);
    svg.appendChild(spin);

    var clipShape = document.createElementNS(NS, 'clipPath');
    clipShape.id = 'arc-wedge';
    var shape = document.createElementNS(NS, 'path');
    shape.setAttribute('d', wedgePath);
    clipShape.appendChild(shape);
    defs.appendChild(clipShape);

    for (var i = 0; i < COUNT; i++) {
      var p = PHOTOS[SEQUENCE[i % SEQUENCE.length]];
      // Each wedge is drawn pointing up, then turned into its slot on the ring.
      var wedge = document.createElementNS(NS, 'g');
      wedge.setAttribute('transform', 'rotate(' + (i * STEP).toFixed(3) + ')');

      // Cover-crop the photo into the IMG_W×IMG_H box around its focal point.
      var s = Math.max(IMG_W / p.w, IMG_H / p.h), iw = p.w * s, ih = p.h * s;
      var ox = Math.min(0, Math.max(IMG_W - iw, IMG_W / 2 - p.fx * iw));
      var oy = Math.min(0, Math.max(IMG_H - ih, IMG_H / 2 - p.fy * ih));

      var img = document.createElementNS(NS, 'image');
      img.setAttribute('href', p.src);
      img.setAttribute('x', (-IMG_W / 2 + ox).toFixed(2));
      img.setAttribute('y', (-R_IMG - IMG_H / 2 + oy).toFixed(2));
      img.setAttribute('width', iw.toFixed(1));
      img.setAttribute('height', ih.toFixed(1));
      img.setAttribute('preserveAspectRatio', 'none');
      img.setAttribute('clip-path', 'url(#arc-wedge)');
      wedge.appendChild(img);
      root.appendChild(wedge);
    }
    arc.insertBefore(svg, arc.firstChild);
    arc.classList.add('is-live');
  }

  /* ---------- About photo flip card: tap to flip on touch screens ---------- */
  if (!window.matchMedia('(hover: hover)').matches) {
    document.querySelectorAll('.flip-card').forEach(function (card) {
      card.addEventListener('click', function () { card.classList.toggle('is-flipped'); });
    });
  }

  /* ---------- Booking form (book.html) ----------
     Starts empty. Choices update the summary card live. The calendar greys out past
     days and Sundays; one slot per day is shown as already booked. book.html?plan=basic
     or ?service=modeling preselects. Submitting validates, then shows a thank-you
     (nothing is actually sent). */
  var bkForm = document.getElementById('booking-form');
  if (bkForm) {
    var SLOTS = [{ h: 9, label: '9:00 AM' }, { h: 11, label: '11:00 AM' }, { h: 13, label: '1:00 PM' }, { h: 15, label: '3:00 PM' }, { h: 17, label: '5:00 PM' }];
    var MONTHS_AHEAD = 6;
    var DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    var MONTH_NAMES = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    var MONTH_SHORT = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

    var today = new Date(); today.setHours(0, 0, 0, 0);
    var viewYear = today.getFullYear(), viewMonth = today.getMonth();
    var pickedDate = null, pickedTime = null;

    var calGrid = bkForm.querySelector('.bk-cal-grid');
    var calMonth = bkForm.querySelector('.bk-cal-month');
    var calPrev = bkForm.querySelector('.bk-cal-prev');
    var calNext = bkForm.querySelector('.bk-cal-next');
    var slotsEl = bkForm.querySelector('.bk-slots');
    var timesLabel = bkForm.querySelector('.bk-times-label');
    var sum = function (k) { return document.querySelector('[data-sum="' + k + '"]'); };
    var checked = function (name) { return bkForm.querySelector('input[name="' + name + '"]:checked'); };
    var sameDay = function (a, b) { return a && b && a.getTime() === b.getTime(); };
    var fmtLong = function (d) { return DAY_NAMES[d.getDay()] + ', ' + d.getDate() + ' ' + MONTH_SHORT[d.getMonth()] + ' ' + d.getFullYear(); };
    var fmtShort = function (d) { return DAY_NAMES[d.getDay()] + ', ' + d.getDate() + ' ' + MONTH_SHORT[d.getMonth()]; };

    var setSum = function (k, value) {
      var el = sum(k);
      if (!el || el.textContent === value) return;
      el.textContent = value;
      el.classList.remove('is-updated'); void el.offsetWidth; el.classList.add('is-updated');
    };
    var updateSummary = function () {
      var s = checked('service'), p = checked('package'), l = checked('location');
      setSum('service', s ? s.getAttribute('data-label') : 'Choose a session');
      setSum('package', p ? p.getAttribute('data-label') : '—');
      setSum('duration', p ? p.getAttribute('data-duration') : '—');
      setSum('total', p ? p.getAttribute('data-price') : '—');
      setSum('includes', p ? p.getAttribute('data-includes') : "Pick a package to see what's included.");
      setSum('date', pickedDate ? fmtLong(pickedDate) : '—');
      setSum('time', pickedTime || '—');
      setSum('location', l ? l.getAttribute('data-label') : '—');
    };

    // One "already booked" slot per day (deterministic), plus past times today.
    var slotTaken = function (d, slot, i) {
      if (i === (d.getDate() + 3) % SLOTS.length) return true;
      if (sameDay(d, today)) return slot.h <= new Date().getHours() + 1;
      return false;
    };
    var renderSlots = function () {
      slotsEl.innerHTML = '';
      timesLabel.textContent = pickedDate ? 'Available times · ' + fmtShort(pickedDate) : 'Available times · pick a date first';
      SLOTS.forEach(function (slot, i) {
        var b = document.createElement('button');
        b.type = 'button';
        b.className = 'bk-slot';
        b.textContent = slot.label;
        b.setAttribute('role', 'radio');
        var off = !pickedDate || slotTaken(pickedDate, slot, i);
        b.disabled = off;
        if (pickedDate && off) b.setAttribute('aria-label', slot.label + ' (booked)');
        var on = !off && pickedTime === slot.label;
        b.classList.toggle('is-selected', on);
        b.setAttribute('aria-checked', String(on));
        b.addEventListener('click', function () {
          pickedTime = slot.label;
          renderSlots(); updateSummary(); clearError('when');
        });
        slotsEl.appendChild(b);
      });
    };

    var renderCalendar = function () {
      calMonth.textContent = MONTH_NAMES[viewMonth] + ' ' + viewYear;
      var monthsFromNow = (viewYear - today.getFullYear()) * 12 + (viewMonth - today.getMonth());
      calPrev.disabled = monthsFromNow <= 0;
      calNext.disabled = monthsFromNow >= MONTHS_AHEAD;
      calGrid.innerHTML = '';
      ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'].forEach(function (w) {
        var el = document.createElement('span'); el.className = 'bk-cal-wd'; el.textContent = w; calGrid.appendChild(el);
      });
      var first = new Date(viewYear, viewMonth, 1);
      var lead = (first.getDay() + 6) % 7; // Monday-first
      for (var i = 0; i < lead; i++) calGrid.appendChild(document.createElement('span'));
      var days = new Date(viewYear, viewMonth + 1, 0).getDate();
      for (var d = 1; d <= days; d++) {
        (function (date) {
          var b = document.createElement('button');
          b.type = 'button';
          b.className = 'bk-day';
          b.textContent = date.getDate();
          var closed = date < today || date.getDay() === 0;
          b.disabled = closed;
          b.setAttribute('aria-label', fmtLong(date) + (date.getDay() === 0 ? ' (closed)' : ''));
          if (sameDay(date, today)) { b.classList.add('is-today'); b.setAttribute('aria-current', 'date'); }
          if (sameDay(date, pickedDate)) { b.classList.add('is-selected'); b.setAttribute('aria-pressed', 'true'); }
          b.addEventListener('click', function () {
            pickedDate = date;
            // keep the chosen time only if it's still free on the new day
            var idx = SLOTS.map(function (s) { return s.label; }).indexOf(pickedTime);
            if (idx > -1 && slotTaken(date, SLOTS[idx], idx)) pickedTime = null;
            renderCalendar(); renderSlots(); updateSummary();
          });
          calGrid.appendChild(b);
        })(new Date(viewYear, viewMonth, d));
      }
    };
    calPrev.addEventListener('click', function () { viewMonth--; if (viewMonth < 0) { viewMonth = 11; viewYear--; } renderCalendar(); });
    calNext.addEventListener('click', function () { viewMonth++; if (viewMonth > 11) { viewMonth = 0; viewYear++; } renderCalendar(); });

    // Validation helpers
    var stepEl = function (key) { return bkForm.querySelector('.bk-step[data-step="' + key + '"]'); };
    var setError = function (key, msg) { var s = stepEl(key); s.classList.add('has-error'); s.querySelector('.bk-error').textContent = msg; };
    var clearError = function (key) { var s = stepEl(key); if (s) s.classList.remove('has-error'); };
    var fieldError = function (input, msg) {
      var f = input.closest('.bk-field');
      f.classList.toggle('has-error', !!msg);
      f.querySelector('.bk-field-error').textContent = msg || '';
      input.setAttribute('aria-invalid', msg ? 'true' : 'false');
    };
    var checkField = function (input) {
      var v = input.value.trim(), msg = '';
      if (!v) msg = 'Please enter your ' + (input.name === 'name' ? 'full name' : input.name) + '.';
      else if (input.type === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v)) msg = 'Please enter a valid email address.';
      else if (input.type === 'tel' && v.replace(/\D/g, '').length < 7) msg = 'Please enter a valid phone number.';
      fieldError(input, msg);
      return !msg;
    };

    bkForm.addEventListener('change', function (e) {
      var t = e.target;
      if (t.type === 'radio') {
        updateSummary();
        clearError(t.name === 'location' ? 'when' : t.name);
      }
    });
    Array.prototype.slice.call(bkForm.querySelectorAll('input[required]')).forEach(function (input) {
      input.addEventListener('blur', function () { if (input.value.trim()) checkField(input); });
      input.addEventListener('input', function () { if (input.closest('.bk-field').classList.contains('has-error')) checkField(input); });
    });

    bkForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var firstBad = null;
      var mark = function (el) { if (!firstBad) firstBad = el; };
      if (!checked('service')) { setError('service', 'Please choose a session type.'); mark(stepEl('service')); }
      if (!checked('package')) { setError('package', 'Please pick a package.'); mark(stepEl('package')); }
      var missing = [];
      if (!pickedDate) missing.push('a date'); else if (!pickedTime) missing.push('a time');
      if (!checked('location')) missing.push('a location');
      if (missing.length) { setError('when', 'Please choose ' + missing.join(' and ') + '.'); mark(stepEl('when')); }
      Array.prototype.slice.call(bkForm.querySelectorAll('input[required]')).forEach(function (input) {
        if (!checkField(input)) mark(input);
      });
      if (firstBad) {
        firstBad.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'center' });
        var focusable = firstBad.matches('input') ? firstBad : firstBad.querySelector('input, button:not(:disabled)');
        if (focusable) focusable.focus({ preventScroll: true });
        return;
      }
      // Success: show the thank-you panel (nothing is sent anywhere in the prototype)
      var name = bkForm.querySelector('#bk-name').value.trim().split(/\s+/)[0];
      var done = bkForm.querySelector('.bk-done');
      done.querySelector('[data-done="name"]').textContent = name ? ', ' + name : '';
      done.querySelector('[data-done="text"]').textContent =
        'We’ve received your request for ' + checked('service').getAttribute('data-label') + ' (' +
        checked('package').getAttribute('data-label') + ') on ' + fmtLong(pickedDate) + ' at ' + pickedTime + ', ' +
        checked('location').getAttribute('data-label').toLowerCase() + '. We’ll confirm availability at ' +
        bkForm.querySelector('#bk-email').value.trim() + ' within 24 hours. No payment is needed yet.';
      bkForm.classList.add('is-done');
      done.hidden = false;
      done.focus({ preventScroll: true });
      bkForm.scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth', block: 'start' });
    });

    // Preselect from links like book.html?plan=exclusive or ?service=modeling
    var params = new URLSearchParams(location.search);
    ['service', 'package'].forEach(function (name) {
      var v = params.get(name === 'package' ? 'plan' : name) || (name === 'package' ? params.get('package') : null);
      var input = v && bkForm.querySelector('input[name="' + name + '"][value="' + v + '"]');
      if (input) input.checked = true;
    });

    renderCalendar();
    renderSlots();
    updateSummary();
  }

  /* ---------- Portfolio: masonry columns + animated category filter ----------
     Cards are dealt left-to-right into 3 columns (2 on phones), matching the Figma
     layouts. Filtering fades out non-matching cards, re-deals the rest, and glides the
     cards that stay into their new spots (FLIP). portfolio.html#couples etc. preselects. */
  var pfGrid = document.querySelector('.pf-grid');
  if (pfGrid) {
    var pfCards = Array.prototype.slice.call(pfGrid.querySelectorAll('.pf-card'));
    // remember reading order so the lightbox steps left-to-right, not column by column
    pfCards.forEach(function (card, i) { card.querySelector('.gallery-item').setAttribute('data-order', i); });
    var pfChips = Array.prototype.slice.call(document.querySelectorAll('.pf-chip'));
    var pfEmpty = document.querySelector('.pf-empty');
    var pfValid = pfChips.map(function (c) { return c.getAttribute('data-filter'); });
    var pfFilter = 'all';
    // Filter tabs. Set to false to make the tabs highlight-only (every tab shows all photos).
    var PF_FILTERING = true;
    var pfMoreShown = false; // data-more cards stay hidden under "All" until "Load more work"
    var pfMatches = function (card) {
      var cat = PF_FILTERING ? pfFilter : 'all';
      // A category tab shows every photo in that category, "Load more" ones included
      if (cat !== 'all') return card.getAttribute('data-cat') === cat;
      return !card.hasAttribute('data-more') || pfMoreShown;
    };

    var pfLayout = function () {
      var n = mobileMQ.matches ? 2 : 3;
      var cols = [], colH = [];
      for (var i = 0; i < n; i++) { var col = document.createElement('div'); col.className = 'pf-col'; cols.push(col); colH.push(0); }
      // "All" keeps the designed left-to-right order; a category tab fills the shortest
      // column each time so its (smaller) set of photos stays as even as possible.
      var balanced = PF_FILTERING && pfFilter !== 'all';
      var shown = 0;
      pfCards.forEach(function (card) {
        if (pfMatches(card)) {
          card.hidden = false;
          var h = +(mobileMQ.matches ? card.getAttribute('data-hm') : card.getAttribute('data-h'));
          card.querySelector('.gallery-item').style.height = h + 'px';
          var target = shown % n;
          if (balanced) target = colH.indexOf(Math.min.apply(null, colH));
          cols[target].appendChild(card);
          colH[target] += h + 60; // photo + caption and gap
          shown++;
        } else {
          card.hidden = true;
          pfGrid.appendChild(card);
        }
      });
      // swap in the new columns (hidden cards stay parked after them)
      Array.prototype.slice.call(pfGrid.querySelectorAll('.pf-col')).forEach(function (c) { c.remove(); });
      cols.slice().reverse().forEach(function (c) { pfGrid.insertBefore(c, pfGrid.firstChild); });
      if (pfEmpty) pfEmpty.hidden = shown > 0;
      // "Load more work" / "Show less" only applies to the "All" view
      var more = document.querySelector('.pf-more');
      if (more && pfGrid.querySelector('[data-more]')) more.hidden = PF_FILTERING && pfFilter !== 'all';
    };

    var pfSetChips = function () {
      pfChips.forEach(function (chip) {
        var on = chip.getAttribute('data-filter') === pfFilter;
        chip.classList.toggle('is-active', on);
        chip.setAttribute('aria-pressed', String(on));
      });
    };

    var pfApply = function (f, animate) {
      if (f === pfFilter) return;
      var before = new Map();
      pfCards.forEach(function (c) { if (!c.hidden) before.set(c, c.getBoundingClientRect()); });
      pfFilter = f;
      pfSetChips();
      if (!PF_FILTERING) return; // grid stays as-is
      if (!animate || reduceMotion || !pfGrid.animate) { pfLayout(); return; }

      var leaving = pfCards.filter(function (c) { return !c.hidden && !pfMatches(c); });
      leaving.forEach(function (c) { c.classList.add('is-leaving'); });
      setTimeout(function () {
        leaving.forEach(function (c) { c.classList.remove('is-leaving'); });
        pfLayout();
        var k = 0;
        pfCards.forEach(function (c) {
          if (c.hidden) return;
          var now = c.getBoundingClientRect(), was = before.get(c);
          if (was) {
            c.animate(
              [{ transform: 'translate(' + (was.left - now.left) + 'px,' + (was.top - now.top) + 'px)' }, { transform: 'none' }],
              { duration: 550, easing: 'cubic-bezier(.22, 1, .36, 1)' });
          } else {
            c.animate(
              [{ opacity: 0, transform: 'translateY(16px) scale(.98)' }, { opacity: 1, transform: 'none' }],
              { duration: 450, delay: 60 * k++, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' });
          }
        });
      }, leaving.length ? 250 : 0);
    };

    pfChips.forEach(function (chip) {
      chip.addEventListener('click', function () {
        var f = chip.getAttribute('data-filter');
        pfApply(f, true);
        history.replaceState(null, '', f === 'all' ? location.pathname : '#' + f);
      });
    });

    // "Load more work" / "Show less": one button that toggles the extra (data-more) cards.
    // Showing: they rise in one after another. Hiding: they fade out, the grid closes up and
    // the page scrolls back so the button stays in view.
    var pfMore = document.querySelector('.pf-more');
    if (pfMore && pfGrid.querySelector('[data-more]')) {
      var pfBusy = false;
      pfMore.setAttribute('aria-expanded', 'false');
      var setMoreLabel = function () {
        pfMore.textContent = pfMoreShown ? 'Show less' : 'Load more work';
        pfMore.setAttribute('aria-expanded', String(pfMoreShown));
      };
      pfMore.addEventListener('click', function () {
        if (pfBusy) return;
        var animate = !reduceMotion && !!pfGrid.animate;
        if (!pfMoreShown) {
          pfMoreShown = true;
          pfLayout();
          setMoreLabel();
          if (animate) {
            pfCards.filter(function (c) { return c.hasAttribute('data-more') && !c.hidden; }).forEach(function (c, k) {
              c.animate(
                [{ opacity: 0, transform: 'translateY(24px)' }, { opacity: 1, transform: 'none' }],
                { duration: 600, delay: 70 * k, easing: 'cubic-bezier(.22, 1, .36, 1)', fill: 'backwards' });
            });
          }
          return;
        }
        // Show less
        var extras = pfCards.filter(function (c) { return c.hasAttribute('data-more') && !c.hidden; });
        var collapse = function () {
          pfMoreShown = false;
          pfLayout();
          setMoreLabel();
          pfBusy = false;
          pfMore.scrollIntoView({ behavior: animate ? 'smooth' : 'auto', block: 'center' });
        };
        if (!animate) { collapse(); return; }
        pfBusy = true;
        Promise.all(extras.map(function (c) {
          return c.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 250, easing: 'ease', fill: 'forwards' }).finished;
        })).then(function () {
          collapse();
          extras.forEach(function (c) { c.getAnimations().forEach(function (a) { a.cancel(); }); });
        }, collapse);
      });
    } else if (pfMore) {
      pfMore.hidden = true;
    }

    var hashFilter = location.hash.replace('#', '');
    if (pfValid.indexOf(hashFilter) > -1) { pfFilter = hashFilter; pfSetChips(); }
    pfLayout();
    mobileMQ.addEventListener('change', pfLayout);
    // Links like portfolio.html#couples clicked while already on this page
    window.addEventListener('hashchange', function () {
      var f = location.hash.replace('#', '') || 'all';
      if (pfValid.indexOf(f) > -1) pfApply(f, true);
    });
  }

  /* ---------- Gallery lightbox: any [data-lightbox] container of .gallery-item buttons ---------- */
  // Steps only through photos that are currently visible (e.g. under a portfolio filter),
  // and shows an optional data-caption next to the counter.
  document.querySelectorAll('[data-lightbox]').forEach(function (gallery) {
    var allItems = Array.prototype.slice.call(gallery.querySelectorAll('.gallery-item'));
    if (!allItems.length) return;
    var visibleItems = function () {
      return allItems
        .filter(function (el) { return !el.closest('[hidden]'); })
        .sort(function (a, b) { return (+a.getAttribute('data-order') || 0) - (+b.getAttribute('data-order') || 0); });
    };
    var items = allItems;

    var box = document.createElement('div');
    box.className = 'lightbox';
    box.hidden = true;
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', 'Photo viewer');
    box.innerHTML =
      '<img class="lightbox-img" alt="">' +
      '<button class="lightbox-close" type="button" aria-label="Close"></button>' +
      '<button class="lightbox-prev" type="button" aria-label="Previous photo"><span class="arrow-circle" aria-hidden="true"></span></button>' +
      '<button class="lightbox-next" type="button" aria-label="Next photo"><span class="arrow-circle" aria-hidden="true"></span></button>' +
      '<p class="lightbox-count" aria-live="polite"></p>';
    document.body.appendChild(box);

    var img = box.querySelector('.lightbox-img');
    var count = box.querySelector('.lightbox-count');
    var current = 0, lastFocus = null;

    var show = function (i, animate) {
      current = (i + items.length) % items.length;
      var src = items[current].querySelector('img');
      var apply = function () {
        img.src = src.getAttribute('src');
        img.alt = src.getAttribute('alt');
        var cap = items[current].getAttribute('data-caption');
        count.innerHTML = '';
        if (cap) {
          var c = document.createElement('span');
          c.className = 'lightbox-caption';
          c.textContent = cap + '   ';
          count.appendChild(c);
        }
        count.appendChild(document.createTextNode((current + 1) + ' / ' + items.length));
        img.classList.remove('is-changing');
      };
      if (animate && !reduceMotion) { img.classList.add('is-changing'); setTimeout(apply, 200); } else { apply(); }
    };
    var open = function (trigger) {
      items = visibleItems();
      lastFocus = trigger; // return focus to the photo that was opened
      show(items.indexOf(trigger), false);
      box.hidden = false;
      document.body.classList.add('menu-open'); // locks page scroll
      requestAnimationFrame(function () { box.classList.add('is-open'); });
      box.querySelector('.lightbox-close').focus();
    };
    var close = function () {
      box.classList.remove('is-open');
      document.body.classList.remove('menu-open');
      setTimeout(function () { box.hidden = true; }, reduceMotion ? 0 : 300);
      if (lastFocus) lastFocus.focus({ preventScroll: true });
    };

    allItems.forEach(function (item) {
      var a = item.querySelector('img');
      item.setAttribute('aria-label', 'Open photo: ' + (item.getAttribute('data-caption') || (a && a.alt) || 'photo'));
      item.addEventListener('click', function () { open(item); });
    });
    box.querySelector('.lightbox-close').addEventListener('click', close);
    box.querySelector('.lightbox-prev').addEventListener('click', function () { show(current - 1, true); });
    box.querySelector('.lightbox-next').addEventListener('click', function () { show(current + 1, true); });
    box.addEventListener('click', function (e) { if (e.target === box) close(); });
    document.addEventListener('keydown', function (e) {
      if (box.hidden) return;
      if (e.key === 'Escape') close();
      else if (e.key === 'ArrowLeft') show(current - 1, true);
      else if (e.key === 'ArrowRight') show(current + 1, true);
      else if (e.key === 'Tab') { // keep focus inside the viewer
        var f = box.querySelectorAll('button'), first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    // Swipe left/right on touch screens
    var startX = null;
    box.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; }, { passive: true });
    box.addEventListener('touchend', function (e) {
      if (startX === null) return;
      var dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(current + (dx < 0 ? 1 : -1), true);
      startX = null;
    });
  });

  /* ---------- Helper: index of the slide nearest the scroll position ---------- */
  function nearestIndex(track, items) {
    var max = track.scrollWidth - track.clientWidth;
    if (track.scrollLeft >= max - 2) return items.length - 1;
    var base = items[0].offsetLeft;
    var best = 0, bestDist = Infinity;
    items.forEach(function (el, i) {
      var d = Math.abs(el.offsetLeft - base - track.scrollLeft);
      if (d < bestDist) { bestDist = d; best = i; }
    });
    return best;
  }
  function scrollToItem(track, items, i) {
    track.scrollTo({ left: items[i].offsetLeft - items[0].offsetLeft, behavior: reduceMotion ? 'auto' : 'smooth' });
  }

  /* ---------- Hero photo carousel (mobile) ---------- */
  var heroTrack = document.querySelector('.hero-track');
  var dotsWrap = document.querySelector('.hero-carousel .dots');
  if (heroTrack && dotsWrap) {
    var heroSlides = Array.prototype.slice.call(heroTrack.children);
    var dots = heroSlides.map(function (slide, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.setAttribute('role', 'tab');
      b.setAttribute('aria-label', 'Photo ' + (i + 1));
      b.addEventListener('click', function () { scrollToItem(heroTrack, heroSlides, i); });
      dotsWrap.appendChild(b);
      return b;
    });
    var updateDots = function () {
      var idx = nearestIndex(heroTrack, heroSlides);
      dots.forEach(function (d, i) { d.setAttribute('aria-selected', String(i === idx)); });
    };
    var raf;
    heroTrack.addEventListener('scroll', function () {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(updateDots);
    }, { passive: true });
    updateDots();
  }

  /* ---------- "See our works" carousel ----------
     Mobile: arrows scroll the swipeable track (all cards, extras included).
     Desktop/tablet: arrows rotate every work through the three framed slots;
     .work-extra cards are hidden there and only supply content. */
  var worksTrack = document.querySelector('.works-track');
  if (worksTrack) {
    var allCards = Array.prototype.slice.call(worksTrack.querySelectorAll('.work-card'));
    var cards = allCards.filter(function (c) { return !c.classList.contains('work-extra'); });
    var works = allCards.map(function (c) {
      var img = c.querySelector('img');
      return {
        href: c.getAttribute('href'),
        src: img.getAttribute('src'),
        alt: img.getAttribute('alt'),
        pos: img.style.objectPosition || '',
        title: c.querySelector('.work-title').textContent
      };
    });
    var offset = 0;

    var render = function () {
      cards.forEach(function (card, slot) {
        var w = works[(slot + offset) % works.length];
        var img = card.querySelector('img');
        card.setAttribute('href', w.href);
        img.src = w.src;
        img.alt = w.alt;
        img.style.objectPosition = w.pos;
        card.querySelector('.work-title').textContent = w.title;
      });
    };

    // Directional slide (same feel as the testimonial slider): inside each frame the
    // current photo + title slide out away from the arrow clicked and the next ones
    // slide in from the arrow's side. Frames go one after another in the direction of travel.
    var worksBusy = false;
    var rotate = function (dir) {
      if (worksBusy) return;
      // Page through the works a full set of frames (3) at a time
      offset = (offset + dir * cards.length + works.length * cards.length) % works.length;
      if (reduceMotion || !cards[0].animate) { render(); return; }
      worksBusy = true;

      var items = [];
      cards.forEach(function (card, i) {
        var order = dir > 0 ? i : cards.length - 1 - i;
        var w = card.offsetWidth;
        items.push({ el: card.querySelector('img'), w: w, order: order, lag: 0 });
        items.push({ el: card.querySelector('.work-title'), w: w, order: order, lag: 50 });
      });
      var outs = items.map(function (it) {
        return it.el.animate(
          [{ translate: '0 0' }, { translate: (-dir * it.w) + 'px 0' }],
          { duration: 380, delay: it.order * 70 + it.lag, easing: 'cubic-bezier(.55, 0, .75, .2)', fill: 'forwards' });
      });
      Promise.all(outs.map(function (a) { return a.finished; })).then(function () {
        render();
        var imgs = cards.map(function (c) { var im = c.querySelector('img'); return im.decode ? im.decode().catch(function () {}) : null; });
        return Promise.race([Promise.all(imgs), new Promise(function (r) { setTimeout(r, 300); })]);
      }).then(function () {
        var ins = items.map(function (it, k) {
          outs[k].cancel();
          return it.el.animate(
            [{ translate: (dir * it.w) + 'px 0' }, { translate: '0 0' }],
            { duration: 620, delay: it.order * 90 + it.lag, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' });
        });
        return Promise.all(ins.map(function (a) { return a.finished; }));
      }).then(function () { worksBusy = false; }, function () { worksBusy = false; });
    };

    var step = function (dir) {
      if (mobileMQ.matches) {
        var i = nearestIndex(worksTrack, allCards);
        scrollToItem(worksTrack, allCards, Math.max(0, Math.min(allCards.length - 1, i + dir)));
      } else {
        rotate(dir);
      }
    };
    // Switching to the phone layout shows every card, so put the frames back in order.
    mobileMQ.addEventListener('change', function (e) { if (e.matches && offset) { offset = 0; render(); } });

    document.querySelector('.works-prev').addEventListener('click', function () { step(-1); });
    document.querySelector('.works-next').addEventListener('click', function () { step(1); });
  }

  /* ---------- Testimonial slider ----------
     Add more entries to TESTIMONIALS (the first one mirrors the markup). */
  var TESTIMONIALS = [
    {
      text: "We hired Plasma Studio for our startup's launch portraits, and they made a camera-shy engineering team look like people you'd actually want to work with. They scouted a laneway near our office the day before, kept the shoot moving in under an hour, and had the full retouched set back within a week. Those photos are now on our website, our pitch deck and two magazine features.",
      name: 'Arjun Mehta',
      role: 'Co-founder, Northline Labs',
      photo: 'assets/images/testimonial-client-2.webp',
      alt: 'Portrait of Arjun Mehta'
    }
  ];
  var tBody = document.querySelector('.testimonial-body');
  if (tBody) {
    var tPhoto = document.querySelector('.testimonial-photo');
    var tText = tBody.querySelector('.testimonial-text');
    var tName = tBody.querySelector('.author-name');
    var tRole = tBody.querySelector('.author-role');
    TESTIMONIALS.unshift({
      text: tText.textContent, name: tName.textContent, role: tRole.textContent,
      photo: tPhoto.getAttribute('src'), alt: tPhoto.getAttribute('alt')
    });
    // Preload the other photos so swapping doesn't flash an empty frame.
    TESTIMONIALS.slice(1).forEach(function (t) { new Image().src = t.photo; });
    var tIndex = 0, tBusy = false;
    var tSection = document.querySelector('.testimonial');
    var showT = function (dir) {
      if (TESTIMONIALS.length < 2) {
        // Single testimonial: give a small nudge so the control still feels responsive.
        if (!reduceMotion) tBody.animate(
          [{ transform: 'translateX(0)' }, { transform: 'translateX(' + (dir * 6) + 'px)' }, { transform: 'translateX(0)' }],
          { duration: 260, easing: 'ease-out' });
        return;
      }
      if (tBusy) return;
      tIndex = (tIndex + dir + TESTIMONIALS.length) % TESTIMONIALS.length;
      var t = TESTIMONIALS[tIndex];
      var swap = function () {
        tText.textContent = t.text; tName.textContent = t.name; tRole.textContent = t.role;
        tPhoto.src = t.photo; tPhoto.alt = t.alt;
      };
      if (reduceMotion || !tPhoto.animate) { swap(); return; }

      // Directional slide: current content leaves towards the opposite side of the
      // arrow clicked, the next one enters from the arrow's side. Text trails the photo.
      tBusy = true;
      var dist = tSection.offsetWidth;
      var parts = [tPhoto, tBody];
      var outs = parts.map(function (el, i) {
        return el.animate(
          [{ transform: 'translateX(0)' }, { transform: 'translateX(' + (-dir * dist) + 'px)' }],
          { duration: 380, delay: i * 70, easing: 'cubic-bezier(.55, 0, .75, .2)', fill: 'forwards' });
      });
      Promise.all(outs.map(function (a) { return a.finished; })).then(function () {
        swap();
        // Wait for the new photo to be ready, but never longer than 300ms.
        var ready = tPhoto.decode ? tPhoto.decode().catch(function () {}) : Promise.resolve();
        return Promise.race([ready, new Promise(function (r) { setTimeout(r, 300); })]);
      }).then(function () {
        var ins = parts.map(function (el, i) {
          outs[i].cancel();
          return el.animate(
            [{ transform: 'translateX(' + (dir * dist) + 'px)' }, { transform: 'translateX(0)' }],
            { duration: 620, delay: i * 90, easing: 'cubic-bezier(.16, 1, .3, 1)', fill: 'backwards' });
        });
        return Promise.all(ins.map(function (a) { return a.finished; }));
      }).then(function () { tBusy = false; }, function () { tBusy = false; });
    };
    document.querySelector('.testi-prev').addEventListener('click', function () { showT(-1); });
    document.querySelector('.testi-next').addEventListener('click', function () { showT(1); });
  }
})();
