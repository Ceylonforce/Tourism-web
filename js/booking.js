// Saphaya Sri Lanka — Direct Online Booking & Payment + Custom Quote Modals

import { SaphayaStore } from './store.js';
import { icon, escapeHtml, formatUSD, buildWhatsAppUrl } from './icons.js';

let modalRoot = null;
let toastRoot = null;

function ensureRoots() {
  if (!modalRoot) {
    modalRoot = document.getElementById('modalRoot');
  }
  if (!toastRoot) {
    toastRoot = document.getElementById('toastRoot');
  }
}

export function showToast(message) {
  ensureRoots();
  if (!toastRoot) return;
  const el = document.createElement('div');
  el.className = 'toast';
  el.textContent = message;
  toastRoot.appendChild(el);
  setTimeout(() => {
    el.remove();
  }, 3400);
}

export function closeModal() {
  ensureRoots();
  if (!modalRoot) return;
  modalRoot.innerHTML = '';
  modalRoot.classList.add('is-hidden');
  document.body.style.overflow = '';
  const audio = document.getElementById('lightboxAmbientAudio');
  if (audio) {
    audio.pause();
    audio.currentTime = 0;
  }
}

function mountModal(html, { dark = false, narrow = false } = {}) {
  ensureRoots();
  if (!modalRoot) return;
  modalRoot.innerHTML = `
    <div class="modal-dialog ${dark ? 'modal-dialog--dark' : ''} ${narrow ? 'modal-dialog--narrow' : ''}" role="dialog" aria-modal="true">
      ${html}
    </div>
  `;
  modalRoot.classList.remove('is-hidden');
  document.body.style.overflow = 'hidden';

  modalRoot.onclick = (e) => {
    if (e.target === modalRoot) closeModal();
  };
  modalRoot.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', closeModal);
  });
}

function getDefaultDate(daysAhead = 14) {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return d.toISOString().slice(0, 10);
}

function computeBookingPricing(draft) {
  const data = SaphayaStore.get();
  const settings = data.settings;
  const depositPct = Number(settings.depositPercent || 20);

  if (draft.type === 'transfer') {
    const transfer = data.transfers.find((t) => t.id === draft.itemId) || data.transfers[0];
    const vehicle = data.fleet.find((f) => f.id === draft.vehicleId) || data.fleet[0];
    const total = Math.round(transfer.sedanPrice * vehicle.rateMultiplier);
    const dueNow = draft.paymentSchedule === 'full' ? total : Math.max(10, Math.round((total * depositPct) / 100));
    return {
      itemTitle: `Airport Transfer: BIA → ${transfer.destination}`,
      vehicleName: vehicle.name,
      baseLine: `Fixed ${transfer.destination} transfer (${vehicle.name})`,
      baseTotal: total,
      hotelLine: null,
      hotelTotal: 0,
      total,
      depositPct,
      dueNow
    };
  }

  const tour = data.tours.find((t) => t.id === draft.itemId || t.slug === draft.itemId) || data.tours[0];
  const guests = Math.max(1, Number(draft.guests || 2));
  const tier = data.hotelTiers.find((h) => h.id === draft.hotelTierId) || data.hotelTiers[0];
  const baseTotal = tour.pricePerPerson * guests;
  const hotelTotal = tier.perNightPerPerson * tour.nightsCount * guests;
  const total = baseTotal + hotelTotal;
  const dueNow = draft.paymentSchedule === 'full' ? total : Math.round((total * depositPct) / 100);
  const autoVehicle =
    guests <= 3 ? 'Executive Sedan' : guests <= 8 ? 'Toyota KDH High-Roof Van' : 'Luxury Mini-Coach';

  return {
    itemTitle: tour.title,
    vehicleName: autoVehicle,
    baseLine: `${formatUSD(tour.pricePerPerson)} × ${guests} guest${guests > 1 ? 's' : ''} (private transport & guide)`,
    baseTotal,
    hotelLine: hotelTotal > 0 ? `${tier.label} (${tour.nightsCount}n × ${guests})` : null,
    hotelTotal,
    total,
    depositPct,
    dueNow
  };
}

export function openBookingModal(prefill = {}) {
  const data = SaphayaStore.get();
  const draft = {
    step: 1,
    type: prefill.type === 'transfer' ? 'transfer' : 'tour',
    itemId:
      prefill.itemId ||
      (prefill.type === 'transfer' ? data.transfers[6]?.id || data.transfers[0].id : data.tours[1]?.id || data.tours[0].id),
    date: prefill.date || getDefaultDate(14),
    guests: Number(prefill.guests || 2),
    hotelTierId: prefill.hotelTierId || 'transport-only',
    vehicleId: prefill.vehicleId || 'sedan',
    paymentSchedule: 'deposit',
    paymentMethod: 'Card (Test Sandbox)',
    customerName: '',
    email: '',
    country: '',
    phone: '',
    flightNumber: '',
    specialRequests: '',
    confirmedRecord: null
  };

  function render() {
    const pricing = computeBookingPricing(draft);
    const settings = SaphayaStore.getSettings();

    const stepLabels = ['Trip Setup', 'Traveler Info', 'Payment', 'Confirmed'];
    const stepperHtml = `
      <div class="stepper no-print">
        ${stepLabels
          .map((label, i) => {
            const idx = i + 1;
            const cls = draft.step === idx ? 'is-active' : draft.step > idx ? 'is-done' : '';
            return `<div class="step-pill ${cls}"><span class="step-pill__num">${draft.step > idx ? icon('check', 12) : idx}</span><span>${label}</span></div>`;
          })
          .join('')}
      </div>
    `;

    const summarySidebar = `
      <aside class="booking-sidebar__total">
        <div class="eyebrow eyebrow--plain" style="margin-bottom:0.35rem;">Booking Summary</div>
        <div style="font-family:var(--font-display);font-size:1.35rem;color:var(--sapphire-900);line-height:1.2;margin-bottom:0.5rem;">
          ${escapeHtml(pricing.itemTitle)}
        </div>
        <div class="summary-line"><span>Date</span><strong>${escapeHtml(draft.date)}</strong></div>
        <div class="summary-line"><span>Guests</span><strong>${draft.guests}</strong></div>
        <div class="summary-line"><span>Vehicle</span><strong>${escapeHtml(pricing.vehicleName)}</strong></div>
        <div style="height:1px;background:var(--border-hairline);margin:0.4rem 0;"></div>
        <div class="summary-line"><span>${escapeHtml(pricing.baseLine)}</span><span>${formatUSD(pricing.baseTotal)}</span></div>
        ${
          pricing.hotelLine
            ? `<div class="summary-line"><span>${escapeHtml(pricing.hotelLine)}</span><span>${formatUSD(pricing.hotelTotal)}</span></div>`
            : ''
        }
        <div class="summary-line summary-line--strong">
          <span>Estimated Total</span>
          <span>${formatUSD(pricing.total)}</span>
        </div>
        <div class="summary-line" style="color:var(--brass-600);font-weight:700;">
          <span>${draft.paymentSchedule === 'full' ? 'Due Now (100%)' : `Due Now (${pricing.depositPct}% Deposit)`}</span>
          <span>${formatUSD(pricing.dueNow)}</span>
        </div>
        <p style="font-size:0.74rem;color:var(--ink-muted);margin-top:0.35rem;">
          Free date reschedule up to 7 days prior. Balance payable directly in Sri Lanka upon arrival.
        </p>
      </aside>
    `;

    let bodyHtml = '';

    if (draft.step === 1) {
      bodyHtml = `
        <div class="booking-split">
          <div style="display:flex;flex-direction:column;gap:1rem;">
            <div class="filter-tabs">
              <button type="button" class="filter-tab ${draft.type === 'tour' ? 'is-active' : ''}" data-bk-type="tour">Multi-Day Tour</button>
              <button type="button" class="filter-tab ${draft.type === 'transfer' ? 'is-active' : ''}" data-bk-type="transfer">Airport Transfer</button>
            </div>

            <div class="field">
              <label for="bkItem">${draft.type === 'tour' ? 'Select Tour Package' : 'Destination from Colombo Airport (CMB)'}</label>
              <select id="bkItem">
                ${
                  draft.type === 'tour'
                    ? data.tours
                        .map(
                          (t) =>
                            `<option value="${escapeHtml(t.id)}" ${t.id === draft.itemId ? 'selected' : ''}>${escapeHtml(t.title)} — ${formatUSD(t.pricePerPerson)}/person</option>`
                        )
                        .join('')
                    : data.transfers
                        .map(
                          (tr) =>
                            `<option value="${escapeHtml(tr.id)}" ${tr.id === draft.itemId ? 'selected' : ''}>${escapeHtml(tr.destination)} (${escapeHtml(tr.region)}) — from ${formatUSD(tr.sedanPrice)}</option>`
                        )
                        .join('')
                }
              </select>
            </div>

            <div class="form-grid">
              <div class="field">
                <label for="bkDate">${draft.type === 'tour' ? 'Preferred Start Date' : 'Arrival Date'}</label>
                <input id="bkDate" type="date" value="${escapeHtml(draft.date)}" min="${new Date().toISOString().slice(0, 10)}" />
              </div>
              <div class="field">
                <label for="bkGuests">Travelers</label>
                <input id="bkGuests" type="number" min="1" max="18" value="${draft.guests}" />
              </div>
            </div>

            ${
              draft.type === 'tour'
                ? `
                  <div class="field">
                    <label for="bkHotel">Accommodation Option</label>
                    <select id="bkHotel">
                      ${data.hotelTiers
                        .map(
                          (h) =>
                            `<option value="${escapeHtml(h.id)}" ${h.id === draft.hotelTierId ? 'selected' : ''}>${escapeHtml(h.label)}${h.perNightPerPerson > 0 ? ` (+${formatUSD(h.perNightPerPerson)}/night/person)` : ''}</option>`
                        )
                        .join('')}
                    </select>
                  </div>
                `
                : `
                  <div class="field">
                    <label for="bkVehicle">Vehicle Class</label>
                    <select id="bkVehicle">
                      ${data.fleet
                        .map(
                          (v) =>
                            `<option value="${escapeHtml(v.id)}" ${v.id === draft.vehicleId ? 'selected' : ''}>${escapeHtml(v.name)} (${escapeHtml(v.passengers)})</option>`
                        )
                        .join('')}
                    </select>
                  </div>
                `
            }

            <div class="field">
              <label for="bkSchedule">Payment Schedule</label>
              <select id="bkSchedule">
                <option value="deposit" ${draft.paymentSchedule === 'deposit' ? 'selected' : ''}>Reserve with ${pricing.depositPct}% Deposit (${formatUSD(Math.round((pricing.total * pricing.depositPct) / 100))})</option>
                <option value="full" ${draft.paymentSchedule === 'full' ? 'selected' : ''}>Pay Full Amount Now (${formatUSD(pricing.total)})</option>
              </select>
            </div>

            <div style="display:flex;justify-content:flex-end;margin-top:0.5rem;">
              <button type="button" class="btn btn--primary" id="bkNext1">Continue to Details ${icon('arrow-right', 15)}</button>
            </div>
          </div>
          ${summarySidebar}
        </div>
      `;
    } else if (draft.step === 2) {
      bodyHtml = `
        <form id="bkDetailsForm" class="booking-split">
          <div style="display:flex;flex-direction:column;gap:1rem;">
            <div class="form-grid">
              <div class="field">
                <label for="bkName">Full Name *</label>
                <input id="bkName" type="text" required value="${escapeHtml(draft.customerName)}" placeholder="e.g., Clara Jensen" />
              </div>
              <div class="field">
                <label for="bkEmail">Email Address *</label>
                <input id="bkEmail" type="email" required value="${escapeHtml(draft.email)}" placeholder="clara@example.com" />
              </div>
              <div class="field">
                <label for="bkPhone">WhatsApp / Phone *</label>
                <input id="bkPhone" type="tel" required value="${escapeHtml(draft.phone)}" placeholder="+44 7700 900000" />
              </div>
              <div class="field">
                <label for="bkCountry">Country of Residence *</label>
                <input id="bkCountry" type="text" required value="${escapeHtml(draft.country)}" placeholder="United Kingdom" />
              </div>
              <div class="field field--full">
                <label for="bkFlight">Flight Number (Optional — for Airport Welcome)</label>
                <input id="bkFlight" type="text" value="${escapeHtml(draft.flightNumber)}" placeholder="e.g., UL504 arriving 08:25" />
              </div>
              <div class="field field--full">
                <label for="bkNotes">Special Requests or Notes (Optional)</label>
                <textarea id="bkNotes" placeholder="Dietary needs, child seat, preferred pace, hotel areas...">${escapeHtml(draft.specialRequests)}</textarea>
              </div>
            </div>
            <div style="display:flex;justify-content:space-between;gap:0.75rem;margin-top:0.5rem;">
              <button type="button" class="btn btn--outline" id="bkBack2">${icon('arrow-left', 15)} Back</button>
              <button type="submit" class="btn btn--primary">Continue to Payment ${icon('arrow-right', 15)}</button>
            </div>
          </div>
          ${summarySidebar}
        </form>
      `;
    } else if (draft.step === 3) {
      const methods = [
        { id: 'Card (Test Sandbox)', label: 'Card / PayHere', iconName: 'credit-card' },
        { id: 'Bank Wire Transfer', label: 'Bank Transfer', iconName: 'building' },
        { id: 'Pay on Arrival', label: 'Pay on Arrival', iconName: 'shield' }
      ];
      bodyHtml = `
        <form id="bkPayForm" class="booking-split">
          <div>
            <div class="sandbox-notice">
              <strong>Demo / Sandbox Checkout:</strong> Online card payments are configured in safe test mode — no real charge is processed. Live <strong>PayHere / Stripe</strong> merchant keys can be attached before launch.
            </div>
            <div class="payment-tabs">
              ${methods
                .map(
                  (m) => `
                  <button type="button" class="payment-tab ${draft.paymentMethod === m.id ? 'is-active' : ''}" data-pay-method="${escapeHtml(m.id)}">
                    ${icon(m.iconName, 20)}
                    <span>${m.label}</span>
                  </button>
                `
                )
                .join('')}
            </div>

            ${
              draft.paymentMethod === 'Card (Test Sandbox)'
                ? `
                  <div class="form-grid" style="margin-bottom:1.25rem;">
                    <div class="field field--full">
                      <label for="cardNum">Card Number (Test Only)</label>
                      <input id="cardNum" type="text" placeholder="4242 •••• •••• 4242" maxlength="19" required />
                    </div>
                    <div class="field">
                      <label for="cardExp">Expiry (MM/YY)</label>
                      <input id="cardExp" type="text" placeholder="08 / 29" maxlength="7" required />
                    </div>
                    <div class="field">
                      <label for="cardCvc">Security Code</label>
                      <input id="cardCvc" type="text" placeholder="123" maxlength="4" required />
                    </div>
                  </div>
                `
                : draft.paymentMethod === 'Bank Wire Transfer'
                ? `
                  <div style="background:#fff;border:1px solid var(--border-hairline);padding:1.15rem;margin-bottom:1.25rem;font-size:0.88rem;line-height:1.65;">
                    <p><strong>Bank Transfer Instructions:</strong></p>
                    <p>Upon confirming, Saphaya will send an official USD/EUR invoice and Sri Lankan bank details directly to <strong>${escapeHtml(draft.email)}</strong> and your WhatsApp. Dates are held provisionally for 48 hours.</p>
                  </div>
                `
                : `
                  <div style="background:#fff;border:1px solid var(--border-hairline);padding:1.15rem;margin-bottom:1.25rem;font-size:0.88rem;line-height:1.65;">
                    <p><strong>Reserve Now, Pay Upon Arrival:</strong></p>
                    <p>No online charge today. Pay <strong>${formatUSD(pricing.total)}</strong> directly to your chauffeur-guide in USD, EUR, or LKR on Day 1 in Sri Lanka.</p>
                  </div>
                `
            }

            <div style="display:flex;justify-content:space-between;gap:0.75rem;margin-top:0.75rem;">
              <button type="button" class="btn btn--outline" id="bkBack3">${icon('arrow-left', 15)} Back</button>
              <button type="submit" class="btn btn--brass">
                ${draft.paymentMethod === 'Pay on Arrival' ? 'Confirm Reservation' : `Confirm & Pay ${formatUSD(pricing.dueNow)}`}
              </button>
            </div>
          </div>
          ${summarySidebar}
        </form>
      `;
    } else if (draft.step === 4 && draft.confirmedRecord) {
      const rec = draft.confirmedRecord;
      const waText = `Hello Saphaya Sri Lanka! I just placed booking ${rec.id} for ${rec.itemTitle} on ${rec.date} (${rec.guests} guest(s)). Total: ${formatUSD(rec.totalUsd)} (${rec.paymentMethod}). Name: ${rec.customerName}.`;
      bodyHtml = `
        <div class="receipt-box">
          <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:1rem;padding-bottom:1.25rem;border-bottom:1px solid var(--border-hairline);">
            <div>
              <span class="eyebrow eyebrow--plain">Reservation Confirmed</span>
              <div class="receipt-ref">${escapeHtml(rec.id)}</div>
            </div>
            <span class="badge badge--${rec.status}">${escapeHtml(rec.status)}</span>
          </div>

          <div class="form-grid" style="margin:1.35rem 0;font-size:0.9rem;">
            <div><span style="color:var(--ink-muted);display:block;font-size:0.72rem;text-transform:uppercase;letter-spacing:0.1em;">Service</span><strong>${escapeHtml(rec.itemTitle)}</strong></div>
            <div><span style="color:var(--ink-muted);display:block;font-size:0.72rem;text-transform:uppercase;letter-spacing:0.1em;">Guest</span><strong>${escapeHtml(rec.customerName)} (${rec.guests})</strong></div>
            <div><span style="color:var(--ink-muted);display:block;font-size:0.72rem;text-transform:uppercase;letter-spacing:0.1em;">Date</span><strong>${escapeHtml(rec.date)}</strong></div>
            <div><span style="color:var(--ink-muted);display:block;font-size:0.72rem;text-transform:uppercase;letter-spacing:0.1em;">Vehicle</span><strong>${escapeHtml(rec.vehicle)}</strong></div>
            <div><span style="color:var(--ink-muted);display:block;font-size:0.72rem;text-transform:uppercase;letter-spacing:0.1em;">Payment Method</span><strong>${escapeHtml(rec.paymentMethod)}</strong></div>
            <div><span style="color:var(--ink-muted);display:block;font-size:0.72rem;text-transform:uppercase;letter-spacing:0.1em;">Total / Due Now</span><strong>${formatUSD(rec.totalUsd)} / ${formatUSD(rec.amountDueNowUsd)}</strong></div>
          </div>

          <p style="font-size:0.86rem;color:var(--ink-muted);margin-bottom:1.35rem;">
            A copy of this reservation has been logged inside the Saphaya Admin Studio. Our host <strong>${escapeHtml(settings.ownerName)}</strong> will reach out shortly via WhatsApp or email (${escapeHtml(settings.email)}) to finalize pickup timing.
          </p>

          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;" class="no-print">
            <button type="button" class="btn btn--outline" id="bkPrint">${icon('print', 15)} Print Receipt</button>
            <a href="${buildWhatsAppUrl(settings.whatsappNumber, waText)}" target="_blank" rel="noopener" class="btn btn--primary">
              ${icon('whatsapp', 15)} Send via WhatsApp
            </a>
            <button type="button" class="btn btn--ghost" data-close-modal>Close</button>
          </div>
        </div>
      `;
    }

    mountModal(`
      <div class="modal-header">
        <div>
          <span class="eyebrow eyebrow--plain">Saphaya Direct Booking</span>
          <h2 class="modal-title">${draft.step === 4 ? 'Thank You for Booking' : 'Reserve Your Sri Lanka Journey'}</h2>
        </div>
        <button type="button" class="modal-close" data-close-modal aria-label="Close booking dialog">${icon('x', 18)}</button>
      </div>
      <div class="modal-body">
        ${stepperHtml}
        ${bodyHtml}
      </div>
    `);

    // Wire events per step
    modalRoot.querySelectorAll('[data-bk-type]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.type = btn.dataset.bkType;
        draft.itemId =
          draft.type === 'transfer' ? data.transfers[6]?.id || data.transfers[0].id : data.tours[1]?.id || data.tours[0].id;
        render();
      });
    });

    const itemSel = document.getElementById('bkItem');
    if (itemSel) itemSel.addEventListener('change', (e) => { draft.itemId = e.target.value; render(); });
    const dateEl = document.getElementById('bkDate');
    if (dateEl) dateEl.addEventListener('change', (e) => { draft.date = e.target.value; render(); });
    const guestsEl = document.getElementById('bkGuests');
    if (guestsEl) guestsEl.addEventListener('change', (e) => { draft.guests = Math.max(1, Math.min(18, Number(e.target.value || 1))); render(); });
    const hotelEl = document.getElementById('bkHotel');
    if (hotelEl) hotelEl.addEventListener('change', (e) => { draft.hotelTierId = e.target.value; render(); });
    const vehicleEl = document.getElementById('bkVehicle');
    if (vehicleEl) vehicleEl.addEventListener('change', (e) => { draft.vehicleId = e.target.value; render(); });
    const schedEl = document.getElementById('bkSchedule');
    if (schedEl) schedEl.addEventListener('change', (e) => { draft.paymentSchedule = e.target.value; render(); });

    const next1 = document.getElementById('bkNext1');
    if (next1) next1.addEventListener('click', () => { draft.step = 2; render(); });

    const back2 = document.getElementById('bkBack2');
    if (back2) back2.addEventListener('click', () => { draft.step = 1; render(); });

    const detailsForm = document.getElementById('bkDetailsForm');
    if (detailsForm) {
      detailsForm.addEventListener('submit', (e) => {
        e.preventDefault();
        draft.customerName = document.getElementById('bkName').value.trim();
        draft.email = document.getElementById('bkEmail').value.trim();
        draft.phone = document.getElementById('bkPhone').value.trim();
        draft.country = document.getElementById('bkCountry').value.trim();
        draft.flightNumber = document.getElementById('bkFlight').value.trim();
        draft.specialRequests = document.getElementById('bkNotes').value.trim();
        draft.step = 3;
        render();
      });
    }

    modalRoot.querySelectorAll('[data-pay-method]').forEach((btn) => {
      btn.addEventListener('click', () => {
        draft.paymentMethod = btn.dataset.payMethod;
        render();
      });
    });

    const back3 = document.getElementById('bkBack3');
    if (back3) back3.addEventListener('click', () => { draft.step = 2; render(); });

    const payForm = document.getElementById('bkPayForm');
    if (payForm) {
      payForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const p = computeBookingPricing(draft);
        const rec = SaphayaStore.addBooking({
          type: draft.type,
          itemId: draft.itemId,
          itemTitle: p.itemTitle,
          customerName: draft.customerName,
          email: draft.email,
          phone: draft.phone,
          country: draft.country,
          date: draft.date,
          guests: draft.guests,
          hotelTier: draft.type === 'tour' ? (data.hotelTiers.find((h) => h.id === draft.hotelTierId)?.label || '') : '',
          vehicle: p.vehicleName,
          flightNumber: draft.flightNumber,
          specialRequests: draft.specialRequests,
          totalUsd: p.total,
          amountDueNowUsd: draft.paymentMethod === 'Pay on Arrival' ? 0 : p.dueNow,
          paymentSchedule: draft.paymentSchedule === 'full' ? 'Full Payment' : `${p.depositPct}% Deposit`,
          paymentMethod: draft.paymentMethod
        });
        draft.confirmedRecord = rec;
        draft.step = 4;
        showToast(`Booking ${rec.id} confirmed!`);
        render();
      });
    }

    const printBtn = document.getElementById('bkPrint');
    if (printBtn) printBtn.addEventListener('click', () => window.print());
  }

  render();
}

export function openQuoteModal(prefill = {}) {
  const settings = SaphayaStore.getSettings();
  mountModal(
    `
      <div class="modal-header">
        <div>
          <span class="eyebrow eyebrow--plain">Tailor-Made Sri Lanka</span>
          <h2 class="modal-title">Request a Custom Quote</h2>
        </div>
        <button type="button" class="modal-close" data-close-modal aria-label="Close quote modal">${icon('x', 18)}</button>
      </div>
      <div class="modal-body">
        <form id="qmForm" style="display:flex;flex-direction:column;gap:1rem;">
          <div class="form-grid">
            <div class="field">
              <label for="qmName">Full Name *</label>
              <input id="qmName" type="text" required placeholder="Your name" />
            </div>
            <div class="field">
              <label for="qmEmail">Email *</label>
              <input id="qmEmail" type="email" required placeholder="you@example.com" />
            </div>
            <div class="field">
              <label for="qmPhone">WhatsApp / Phone *</label>
              <input id="qmPhone" type="tel" required placeholder="+44 / +49 / +94..." />
            </div>
            <div class="field">
              <label for="qmDate">Preferred Arrival</label>
              <input id="qmDate" type="date" value="${escapeHtml(prefill.date || getDefaultDate(30))}" />
            </div>
            <div class="field">
              <label for="qmDays">Duration (Days)</label>
              <input id="qmDays" type="number" min="2" max="30" value="${escapeHtml(prefill.days || 10)}" />
            </div>
            <div class="field">
              <label for="qmGuests">Travelers</label>
              <input id="qmGuests" type="number" min="1" max="20" value="${escapeHtml(prefill.guests || 2)}" />
            </div>
            <div class="field field--full">
              <label for="qmNotes">What would you love to experience?</label>
              <textarea id="qmNotes" placeholder="Tell us about your pace, hotel style, or must-see stops...">${escapeHtml(prefill.notes || '')}</textarea>
            </div>
          </div>
          <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:0.75rem;margin-top:0.5rem;">
            <span style="font-size:0.78rem;color:var(--ink-muted);align-self:center;">Replies typically within 2 hours (${escapeHtml(settings.hours)})</span>
            <button type="submit" class="btn btn--primary">Submit Quote Request ${icon('arrow-right', 15)}</button>
          </div>
        </form>
      </div>
    `,
    { narrow: true }
  );

  document.getElementById('qmForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const rec = SaphayaStore.addQuote({
      customerName: document.getElementById('qmName').value.trim(),
      email: document.getElementById('qmEmail').value.trim(),
      whatsapp: document.getElementById('qmPhone').value.trim(),
      arrivalDate: document.getElementById('qmDate').value,
      days: Number(document.getElementById('qmDays').value || 10),
      guests: Number(document.getElementById('qmGuests').value || 2),
      budgetTier: prefill.style || 'Custom',
      interests: prefill.style ? [prefill.style] : [],
      message: document.getElementById('qmNotes').value.trim()
    });
    const waText = `Hello Saphaya Sri Lanka! Quote request ${rec.id}: ${rec.days} days for ${rec.guests} guests starting ${rec.arrivalDate}. ${rec.message}`;
    mountModal(
      `
        <div class="modal-header">
          <h2 class="modal-title">Quote Request Received</h2>
          <button type="button" class="modal-close" data-close-modal aria-label="Close">${icon('x', 18)}</button>
        </div>
        <div class="modal-body" style="display:flex;flex-direction:column;gap:1.1rem;">
          <div class="receipt-ref">${escapeHtml(rec.id)}</div>
          <p>Thank you, <strong>${escapeHtml(rec.customerName)}</strong>. Our team has saved your inquiry and will reply to <strong>${escapeHtml(rec.email)}</strong> with a personalized route and transparent USD estimate.</p>
          <div style="display:flex;flex-wrap:wrap;gap:0.75rem;">
            <a href="${buildWhatsAppUrl(settings.whatsappNumber, waText)}" target="_blank" rel="noopener" class="btn btn--primary">${icon('whatsapp', 15)} Continue on WhatsApp</a>
            <button type="button" class="btn btn--outline" data-close-modal>Done</button>
          </div>
        </div>
      `,
      { narrow: true }
    );
    showToast(`Quote ${rec.id} sent!`);
  });
}

export function openGalleryLightbox(items, startIndex = 0) {
  let idx = startIndex;

  function renderSlide() {
    const item = items[idx];
    if (!item) return;
    const isVideo = item.type === 'video';
    const mediaHtml = isVideo
      ? item.videoUrl
        ? `<iframe src="${escapeHtml(item.videoUrl)}" title="${escapeHtml(item.title)}" frameborder="0" allowfullscreen></iframe>`
        : `
          <div style="position:relative;width:100%;max-height:60vh;overflow:hidden;">
            <img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" style="width:100%;max-height:60vh;object-fit:cover;opacity:0.78;" />
            <div style="position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:0.85rem;padding:1.5rem;text-align:center;background:rgba(7,24,41,0.38);">
              <button type="button" class="btn btn--brass" id="lbPlayAmbient">${icon('volume', 16)} Play Ceylon Soundscape</button>
              <p style="max-width:44ch;font-size:0.88rem;color:#fdfbf7;">${escapeHtml(item.description || '')}</p>
              <span style="font-size:0.72rem;letter-spacing:0.14em;text-transform:uppercase;color:var(--brass-500);">Featured Reel Preview · ${escapeHtml(item.duration || '02:00')} (Add YouTube/MP4 URL in Admin)</span>
            </div>
            <audio id="lightboxAmbientAudio" src="${escapeHtml(item.audio || 'sounds/sri-lanka-sound.mp3')}" loop></audio>
          </div>
        `
      : `<img src="${escapeHtml(item.image)}" alt="${escapeHtml(item.title)}" />`;

    mountModal(
      `
        <div class="modal-header">
          <div>
            <span class="eyebrow eyebrow--light eyebrow--plain">${escapeHtml(item.category)} · ${escapeHtml(item.location || 'Sri Lanka')}</span>
            <h2 class="modal-title">${escapeHtml(item.title)}</h2>
          </div>
          <button type="button" class="modal-close" data-close-modal aria-label="Close lightbox">${icon('x', 18)}</button>
        </div>
        <div class="modal-body" style="padding:0 1.75rem 1.5rem;">
          <div class="lightbox-media">${mediaHtml}</div>
          <div class="lightbox-nav">
            <button type="button" class="btn btn--outline-light btn--sm" id="lbPrev">${icon('chevron-left', 15)} Previous</button>
            <span style="font-size:0.8rem;color:rgba(247,243,236,0.7);">${idx + 1} / ${items.length}</span>
            <button type="button" class="btn btn--outline-light btn--sm" id="lbNext">Next ${icon('chevron-right', 15)}</button>
          </div>
        </div>
      `,
      { dark: true }
    );

    const prev = document.getElementById('lbPrev');
    const next = document.getElementById('lbNext');
    if (prev) prev.addEventListener('click', () => { idx = (idx - 1 + items.length) % items.length; renderSlide(); });
    if (next) next.addEventListener('click', () => { idx = (idx + 1) % items.length; renderSlide(); });

    const playBtn = document.getElementById('lbPlayAmbient');
    const audio = document.getElementById('lightboxAmbientAudio');
    if (playBtn && audio) {
      playBtn.addEventListener('click', () => {
        if (audio.paused) {
          audio.play().catch(() => {});
          playBtn.innerHTML = `${icon('volume-x', 16)} Pause Soundscape`;
        } else {
          audio.pause();
          playBtn.innerHTML = `${icon('volume', 16)} Play Ceylon Soundscape`;
        }
      });
    }
  }

  renderSlide();
}

export function openWriteReviewModal(onAdded) {
  const tours = SaphayaStore.getTours();
  let selectedRating = 5;

  mountModal(
    `
      <div class="modal-header">
        <div>
          <span class="eyebrow eyebrow--plain">Share Your Experience</span>
          <h2 class="modal-title">Write a Traveler Review</h2>
        </div>
        <button type="button" class="modal-close" data-close-modal aria-label="Close review modal">${icon('x', 18)}</button>
      </div>
      <div class="modal-body">
        <form id="rvForm" style="display:flex;flex-direction:column;gap:1rem;">
          <div class="field">
            <label>Your Rating</label>
            <div class="star-picker" id="rvStars">
              ${[1, 2, 3, 4, 5].map((n) => `<button type="button" data-rate="${n}" class="is-lit" aria-label="${n} star">${icon('star', 24)}</button>`).join('')}
            </div>
          </div>
          <div class="form-grid">
            <div class="field">
              <label for="rvName">Your Name *</label>
              <input id="rvName" type="text" required placeholder="e.g., Oliver Grant" />
            </div>
            <div class="field">
              <label for="rvCountry">City / Country *</label>
              <input id="rvCountry" type="text" required placeholder="e.g., Amsterdam, Netherlands" />
            </div>
            <div class="field field--full">
              <label for="rvTour">Journey Taken</label>
              <select id="rvTour">
                ${tours.map((t) => `<option value="${escapeHtml(t.id)}">${escapeHtml(t.title)}</option>`).join('')}
                <option value="airport-transfer">Private Airport Transfer</option>
                <option value="custom-tour">Custom Tailor-Made Tour</option>
              </select>
            </div>
            <div class="field field--full">
              <label for="rvComment">Your Review *</label>
              <textarea id="rvComment" required placeholder="Share what stood out about your journey with Saphaya..."></textarea>
            </div>
          </div>
          <div style="display:flex;justify-content:flex-end;gap:0.75rem;">
            <button type="button" class="btn btn--outline" data-close-modal>Cancel</button>
            <button type="submit" class="btn btn--primary">Publish Review</button>
          </div>
        </form>
      </div>
    `,
    { narrow: true }
  );

  const starBtns = modalRoot.querySelectorAll('#rvStars button');
  starBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedRating = Number(btn.dataset.rate);
      starBtns.forEach((b) => b.classList.toggle('is-lit', Number(b.dataset.rate) <= selectedRating));
    });
  });

  document.getElementById('rvForm').addEventListener('submit', (e) => {
    e.preventDefault();
    const sel = document.getElementById('rvTour');
    SaphayaStore.addReview({
      name: document.getElementById('rvName').value.trim(),
      country: document.getElementById('rvCountry').value.trim(),
      tourId: sel.value,
      tourTitle: sel.options[sel.selectedIndex].textContent,
      rating: selectedRating,
      comment: document.getElementById('rvComment').value.trim()
    });
    closeModal();
    showToast('Thank you! Your review is now live.');
    if (typeof onAdded === 'function') onAdded();
  });
}
