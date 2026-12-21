// Saphaya Sri Lanka — Client Admin Content Management Studio

import { SaphayaStore } from './store.js';
import { icon, escapeHtml, formatUSD, renderEmblem } from './icons.js';
import { showToast } from './booking.js';

let activeTab = 'overview';

export function renderAdminView(root) {
  if (!SaphayaStore.isAdminAuthed()) {
    root.innerHTML = `
      <div class="admin-shell container">
        <div class="admin-login-card">
          <div style="display:flex;justify-content:center;">${renderEmblem('dark', 46)}</div>
          <div>
            <span class="eyebrow eyebrow--plain">Saphaya Studio</span>
            <h1 style="font-size:2.1rem;margin-top:0.35rem;">Admin Panel</h1>
            <p style="font-size:0.9rem;color:var(--ink-muted);margin-top:0.45rem;">
              Manage bookings, custom quote inquiries, tour packages, airport rates, gallery items, reviews, and site settings.
            </p>
          </div>
          <form id="adminLoginForm" style="display:flex;flex-direction:column;gap:0.9rem;text-align:left;">
            <div class="field">
              <label for="adminPass">Studio Passcode</label>
              <input id="adminPass" type="password" placeholder="Enter passcode" required />
            </div>
            <button type="submit" class="btn btn--primary btn--block">${icon('lock', 15)} Unlock Studio</button>
          </form>
          <p style="font-size:0.76rem;color:var(--ink-muted);">
            Demo handover passcode: <strong>saphaya2026</strong> (changeable in Settings)
          </p>
        </div>
      </div>
    `;
    document.getElementById('adminLoginForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const val = document.getElementById('adminPass').value;
      if (SaphayaStore.loginAdmin(val)) {
        showToast('Welcome to Saphaya Admin Studio');
        renderAdminView(root);
      } else {
        showToast('Incorrect passcode. Please try again.');
      }
    });
    return;
  }

  const data = SaphayaStore.get();
  const totalRevenue = data.bookings.reduce((sum, b) => sum + (b.status !== 'cancelled' ? Number(b.totalUsd || 0) : 0), 0);
  const newQuotes = data.quotes.filter((q) => q.status === 'new').length;
  const tabs = [
    { id: 'overview', label: 'Bookings & Overview' },
    { id: 'quotes', label: `Quotes (${data.quotes.length})` },
    { id: 'tours', label: `Tours (${data.tours.length})` },
    { id: 'transfers', label: `Transfers (${data.transfers.length})` },
    { id: 'gallery', label: `Gallery (${data.gallery.length})` },
    { id: 'reviews', label: `Reviews (${data.reviews.length})` },
    { id: 'settings', label: 'Settings & Backup' }
  ];

  let panelHtml = '';

  if (activeTab === 'overview') {
    panelHtml = `
      <div class="kpi-grid">
        <div class="kpi-card">
          <div class="kpi-card__label">Total Bookings</div>
          <div class="kpi-card__value">${data.bookings.length}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-card__label">Booked Value</div>
          <div class="kpi-card__value">${formatUSD(totalRevenue)}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-card__label">New Quote Inquiries</div>
          <div class="kpi-card__value">${newQuotes}</div>
        </div>
        <div class="kpi-card">
          <div class="kpi-card__label">Published Reviews</div>
          <div class="kpi-card__value">${data.reviews.filter((r) => r.status === 'published').length}</div>
        </div>
      </div>

      <div class="admin-panel-card">
        <h3>Bookings Ledger</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Guest</th>
                <th>Service</th>
                <th>Date</th>
                <th>Total / Paid</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${
                data.bookings.length
                  ? data.bookings
                      .map(
                        (b) => `
                  <tr>
                    <td><strong>${escapeHtml(b.id)}</strong></td>
                    <td>${escapeHtml(b.customerName)}<br><small style="color:var(--ink-muted);">${escapeHtml(b.email)} · ${escapeHtml(b.phone || '')}</small></td>
                    <td>${escapeHtml(b.itemTitle)}<br><small style="color:var(--ink-muted);">${escapeHtml(b.vehicle || '')} · ${b.guests} guest(s)</small></td>
                    <td>${escapeHtml(b.date)}</td>
                    <td><strong>${formatUSD(b.totalUsd)}</strong><br><small style="color:var(--ink-muted);">${escapeHtml(b.paymentMethod)}</small></td>
                    <td>
                      <select data-booking-status="${escapeHtml(b.id)}" style="padding:0.35rem 0.5rem;border:1px solid var(--border-strong);background:#fff;">
                        <option value="pending" ${b.status === 'pending' ? 'selected' : ''}>Pending</option>
                        <option value="confirmed" ${b.status === 'confirmed' ? 'selected' : ''}>Confirmed</option>
                        <option value="cancelled" ${b.status === 'cancelled' ? 'selected' : ''}>Cancelled</option>
                      </select>
                    </td>
                    <td>
                      <button type="button" class="btn btn--danger btn--sm" data-del-booking="${escapeHtml(b.id)}" aria-label="Delete booking">${icon('trash', 14)}</button>
                    </td>
                  </tr>
                `
                      )
                      .join('')
                  : `<tr><td colspan="7" style="text-align:center;color:var(--ink-muted);padding:2rem;">No bookings yet.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (activeTab === 'quotes') {
    panelHtml = `
      <div class="admin-panel-card">
        <h3>Custom Quote Inquiries</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Ref</th>
                <th>Traveler</th>
                <th>Trip</th>
                <th>Message</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${
                data.quotes.length
                  ? data.quotes
                      .map(
                        (q) => `
                  <tr>
                    <td><strong>${escapeHtml(q.id)}</strong></td>
                    <td>${escapeHtml(q.customerName)}<br><small style="color:var(--ink-muted);">${escapeHtml(q.email)}<br>${escapeHtml(q.whatsapp || '')}</small></td>
                    <td>${q.days} days · ${q.guests} guest(s)<br><small style="color:var(--ink-muted);">From ${escapeHtml(q.arrivalDate || 'TBD')}</small></td>
                    <td style="max-width:280px;">${escapeHtml(q.message || '—')}</td>
                    <td>
                      <select data-quote-status="${escapeHtml(q.id)}" style="padding:0.35rem 0.5rem;border:1px solid var(--border-strong);background:#fff;">
                        <option value="new" ${q.status === 'new' ? 'selected' : ''}>New</option>
                        <option value="quoted" ${q.status === 'quoted' ? 'selected' : ''}>Quoted</option>
                        <option value="resolved" ${q.status === 'resolved' ? 'selected' : ''}>Resolved</option>
                      </select>
                    </td>
                    <td><button type="button" class="btn btn--danger btn--sm" data-del-quote="${escapeHtml(q.id)}" aria-label="Delete quote inquiry">${icon('trash', 14)}</button></td>
                  </tr>
                `
                      )
                      .join('')
                  : `<tr><td colspan="6" style="text-align:center;color:var(--ink-muted);padding:2rem;">No inquiries yet.</td></tr>`
              }
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (activeTab === 'tours') {
    panelHtml = `
      <div class="admin-panel-card">
        <h3>Add / Edit Tour Package</h3>
        <form id="adminTourForm" class="form-grid">
          <input type="hidden" id="atId" />
          <div class="field">
            <label for="atTitle">Package Title *</label>
            <input id="atTitle" required placeholder="e.g., 8-Day Cultural & East Coast Tour" />
          </div>
          <div class="field">
            <label for="atCategory">Category *</label>
            <select id="atCategory">
              <option>Cultural & Heritage</option>
              <option>Wildlife & Safari</option>
              <option>Grand Round Tours</option>
              <option>Beach & Coastal</option>
            </select>
          </div>
          <div class="field">
            <label for="atDays">Days</label>
            <input id="atDays" type="number" min="2" max="30" value="7" required />
          </div>
          <div class="field">
            <label for="atPrice">Price per Person (USD)</label>
            <input id="atPrice" type="number" min="50" value="520" required />
          </div>
          <div class="field">
            <label for="atBadge">Badge Label</label>
            <input id="atBadge" placeholder="New Release" />
          </div>
          <div class="field">
            <label for="atImage">Image Path or URL</label>
            <input id="atImage" value="images/destinations/sigiriya-panorama.jpg" required />
          </div>
          <div class="field field--full">
            <label for="atRoute">Route Summary</label>
            <input id="atRoute" placeholder="Sigiriya · Kandy · Ella · Mirissa" required />
          </div>
          <div class="field field--full">
            <label for="atSummary">Short Editorial Summary</label>
            <textarea id="atSummary" required placeholder="Describe the rhythm and highlights of this itinerary..."></textarea>
          </div>
          <div class="field field--full" style="display:flex;flex-direction:row;gap:0.75rem;">
            <button type="submit" class="btn btn--primary">${icon('plus', 15)} Save Package</button>
            <button type="button" class="btn btn--outline" id="atReset">Clear Form</button>
          </div>
        </form>
      </div>

      <div class="admin-panel-card">
        <h3>Existing Tour Packages</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Duration</th>
                <th>Category</th>
                <th>Price / Guest</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              ${data.tours
                .map(
                  (t) => `
                <tr>
                  <td><strong>${escapeHtml(t.title)}</strong><br><small style="color:var(--ink-muted);">${escapeHtml(t.routeSummary)}</small></td>
                  <td>${escapeHtml(t.duration)}</td>
                  <td>${escapeHtml(t.category)}</td>
                  <td class="price-cell">${formatUSD(t.pricePerPerson)}</td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="btn btn--outline btn--sm" data-edit-tour="${escapeHtml(t.id)}">${icon('edit', 14)} Edit</button>
                    <button type="button" class="btn btn--danger btn--sm" data-del-tour="${escapeHtml(t.id)}" aria-label="Delete tour package">${icon('trash', 14)}</button>
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (activeTab === 'transfers') {
    panelHtml = `
      <div class="admin-panel-card">
        <h3>Add / Update Airport Transfer Route</h3>
        <form id="adminTransferForm" class="form-grid">
          <div class="field">
            <label for="atrDest">Destination *</label>
            <input id="atrDest" required placeholder="e.g., Kataragama" />
          </div>
          <div class="field">
            <label for="atrRegion">Region *</label>
            <select id="atrRegion">
              <option>West Coast</option>
              <option>Cultural Triangle</option>
              <option>Hill Country</option>
              <option>South Coast</option>
              <option>East Coast</option>
            </select>
          </div>
          <div class="field">
            <label for="atrTime">Drive Time</label>
            <input id="atrTime" required placeholder="2 hrs 15 min" />
          </div>
          <div class="field">
            <label for="atrPrice">Sedan Price (USD)</label>
            <input id="atrPrice" type="number" min="10" required value="55" />
          </div>
          <div class="field field--full">
            <button type="submit" class="btn btn--primary">${icon('plus', 15)} Save Transfer Route</button>
          </div>
        </form>
      </div>
      <div class="admin-panel-card">
        <h3>Published Airport Transfer Rates (${data.transfers.length})</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Destination</th><th>Region</th><th>Drive Time</th><th>Sedan USD</th><th>Actions</th></tr>
            </thead>
            <tbody>
              ${data.transfers
                .map(
                  (tr) => `
                <tr>
                  <td><strong>${escapeHtml(tr.destination)}</strong></td>
                  <td>${escapeHtml(tr.region)}</td>
                  <td>${escapeHtml(tr.driveTime)}</td>
                  <td class="price-cell">${formatUSD(tr.sedanPrice)}</td>
                  <td><button type="button" class="btn btn--danger btn--sm" data-del-transfer="${escapeHtml(tr.id)}" aria-label="Delete transfer route">${icon('trash', 14)}</button></td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (activeTab === 'gallery') {
    panelHtml = `
      <div class="admin-panel-card">
        <h3>Add Photo or Video Showcase</h3>
        <form id="adminGalleryForm" class="form-grid">
          <div class="field">
            <label for="agType">Type</label>
            <select id="agType">
              <option value="photo">Photo</option>
              <option value="video">Video Reel</option>
            </select>
          </div>
          <div class="field">
            <label for="agCat">Category</label>
            <select id="agCat">
              <option>Heritage</option>
              <option>Highlands</option>
              <option>Wildlife</option>
              <option>Coast</option>
              <option>Culture</option>
              <option>Videos</option>
            </select>
          </div>
          <div class="field">
            <label for="agTitle">Title *</label>
            <input id="agTitle" required placeholder="Sunset at Galle Ramparts" />
          </div>
          <div class="field">
            <label for="agLoc">Location</label>
            <input id="agLoc" placeholder="Galle, Southern Coast" />
          </div>
          <div class="field field--full">
            <label for="agImg">Image / Thumbnail Path or URL *</label>
            <input id="agImg" required value="images/destinations/galle.jpg" />
          </div>
          <div class="field field--full">
            <label for="agVideoUrl">YouTube Embed URL (Optional — for Video Reels)</label>
            <input id="agVideoUrl" placeholder="https://www.youtube.com/embed/..." />
          </div>
          <div class="field field--full">
            <button type="submit" class="btn btn--primary">${icon('plus', 15)} Add to Gallery</button>
          </div>
        </form>
      </div>
      <div class="admin-panel-card">
        <h3>Gallery Items</h3>
        <div class="gallery-grid">
          ${data.gallery
            .map(
              (g) => `
            <div style="border:1px solid var(--border-hairline);background:#fff;overflow:hidden;">
              <img src="${escapeHtml(g.image)}" alt="${escapeHtml(g.title)}" style="width:100%;aspect-ratio:16/10;object-fit:cover;" />
              <div style="padding:0.85rem;display:flex;align-items:center;justify-content:space-between;gap:0.5rem;">
                <div>
                  <strong style="font-size:0.86rem;color:var(--sapphire-900);display:block;">${escapeHtml(g.title)}</strong>
                  <small style="color:var(--ink-muted);">${escapeHtml(g.category)} · ${escapeHtml(g.type)}</small>
                </div>
                <button type="button" class="btn btn--danger btn--sm" data-del-gallery="${escapeHtml(g.id)}" aria-label="Delete gallery item">${icon('trash', 14)}</button>
              </div>
            </div>
          `
            )
            .join('')}
        </div>
      </div>
    `;
  } else if (activeTab === 'reviews') {
    panelHtml = `
      <div class="admin-panel-card">
        <h3>Moderate Traveler Reviews</h3>
        <div class="table-wrap">
          <table class="data-table">
            <thead>
              <tr><th>Traveler</th><th>Tour</th><th>Rating</th><th>Comment</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              ${data.reviews
                .map(
                  (r) => `
                <tr>
                  <td><strong>${escapeHtml(r.name)}</strong><br><small style="color:var(--ink-muted);">${escapeHtml(r.country)}</small></td>
                  <td>${escapeHtml(r.tourTitle || '')}</td>
                  <td><strong>${r.rating} / 5</strong></td>
                  <td style="max-width:300px;">${escapeHtml(r.comment)}</td>
                  <td><span class="badge badge--${r.status}">${escapeHtml(r.status)}</span></td>
                  <td style="white-space:nowrap;">
                    <button type="button" class="btn btn--outline btn--sm" data-toggle-review="${escapeHtml(r.id)}" data-next-status="${r.status === 'published' ? 'hidden' : 'published'}">${r.status === 'published' ? 'Hide' : 'Publish'}</button>
                    <button type="button" class="btn btn--danger btn--sm" data-del-review="${escapeHtml(r.id)}" aria-label="Delete review">${icon('trash', 14)}</button>
                  </td>
                </tr>
              `
                )
                .join('')}
            </tbody>
          </table>
        </div>
      </div>
    `;
  } else if (activeTab === 'settings') {
    const s = data.settings;
    panelHtml = `
      <div class="admin-panel-card">
        <h3>Brand & Contact Settings</h3>
        <form id="adminSettingsForm" class="form-grid">
          <div class="field"><label for="stBrand">Brand Name</label><input id="stBrand" value="${escapeHtml(s.brandName)}" /></div>
          <div class="field"><label for="stSub">Subtitle</label><input id="stSub" value="${escapeHtml(s.subtitle)}" /></div>
          <div class="field"><label for="stOwner">Owner / Lead Host</label><input id="stOwner" value="${escapeHtml(s.ownerName)}" /></div>
          <div class="field"><label for="stEmail">Contact Email</label><input id="stEmail" type="email" value="${escapeHtml(s.email)}" /></div>
          <div class="field"><label for="stPhone">Phone Display</label><input id="stPhone" value="${escapeHtml(s.phoneDisplay)}" /></div>
          <div class="field"><label for="stWa">WhatsApp Digits (94...)</label><input id="stWa" value="${escapeHtml(s.whatsappNumber)}" /></div>
          <div class="field"><label for="stDeposit">Deposit % (Online Booking)</label><input id="stDeposit" type="number" min="5" max="100" value="${s.depositPercent}" /></div>
          <div class="field"><label for="stLoc">Location</label><input id="stLoc" value="${escapeHtml(s.location)}" /></div>
          <div class="field field--full"><label for="stHero">Hero Headline</label><input id="stHero" value="${escapeHtml(s.heroHeadline)}" /></div>
          <div class="field field--full"><label for="stHeroSub">Hero Subheadline</label><textarea id="stHeroSub">${escapeHtml(s.heroSubheadline)}</textarea></div>
          <div class="field field--full"><label for="stNewPass">Change Admin Passcode (leave blank to keep current)</label><input id="stNewPass" type="password" placeholder="New passcode" /></div>
          <div class="field field--full">
            <button type="submit" class="btn btn--primary">Save Site Settings</button>
          </div>
        </form>
      </div>

      <div class="admin-panel-card">
        <h3>Backup, Export & Reset</h3>
        <div style="display:flex;flex-wrap:wrap;gap:0.75rem;align-items:center;">
          <button type="button" class="btn btn--outline" id="btnExportJson">${icon('download', 15)} Export JSON Backup</button>
          <label class="btn btn--outline" style="cursor:pointer;">
            ${icon('upload', 15)} Import JSON Backup
            <input type="file" id="inputImportJson" accept="application/json" style="display:none;" />
          </label>
          <button type="button" class="btn btn--danger" id="btnResetDefaults">${icon('refresh', 15)} Reset to Factory Defaults</button>
        </div>
        <p style="font-size:0.82rem;color:var(--ink-muted);margin-top:0.85rem;">
          All edits persist instantly inside this browser’s local storage. Export a JSON snapshot anytime to back up or migrate content to a production database.
        </p>
      </div>
    `;
  }

  root.innerHTML = `
    <div class="admin-shell container">
      <div class="admin-header">
        <div>
          <span class="eyebrow eyebrow--plain">Saphaya Studio CMS</span>
          <h1 style="font-size:2.4rem;">Website Management</h1>
        </div>
        <div style="display:flex;gap:0.65rem;">
          <a href="#home" class="btn btn--outline btn--sm">${icon('eye', 14)} View Live Site</a>
          <button type="button" class="btn btn--danger btn--sm" id="btnAdminLogout">${icon('logout', 14)} Log Out</button>
        </div>
      </div>

      <div class="admin-tabs">
        ${tabs
          .map(
            (t) =>
              `<button type="button" class="filter-tab ${activeTab === t.id ? 'is-active' : ''}" data-admin-tab="${t.id}">${t.label}</button>`
          )
          .join('')}
      </div>

      ${panelHtml}
    </div>
  `;

  // Wire tab switcher & logout
  root.querySelectorAll('[data-admin-tab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTab = btn.dataset.adminTab;
      renderAdminView(root);
    });
  });

  document.getElementById('btnAdminLogout').addEventListener('click', () => {
    SaphayaStore.logoutAdmin();
    showToast('Signed out of Admin Studio');
    renderAdminView(root);
  });

  // Bookings actions
  root.querySelectorAll('[data-booking-status]').forEach((sel) => {
    sel.addEventListener('change', () => {
      SaphayaStore.updateBookingStatus(sel.dataset.bookingStatus, sel.value);
      showToast('Booking status updated');
    });
  });
  root.querySelectorAll('[data-del-booking]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SaphayaStore.deleteBooking(btn.dataset.delBooking);
      showToast('Booking deleted');
      renderAdminView(root);
    });
  });

  // Quotes actions
  root.querySelectorAll('[data-quote-status]').forEach((sel) => {
    sel.addEventListener('change', () => {
      SaphayaStore.updateQuoteStatus(sel.dataset.quoteStatus, sel.value);
      showToast('Inquiry status updated');
    });
  });
  root.querySelectorAll('[data-del-quote]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SaphayaStore.deleteQuote(btn.dataset.delQuote);
      showToast('Inquiry removed');
      renderAdminView(root);
    });
  });

  // Tours CRUD
  const tourForm = document.getElementById('adminTourForm');
  if (tourForm) {
    tourForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const existingId = document.getElementById('atId').value.trim();
      const title = document.getElementById('atTitle').value.trim();
      const daysCount = Number(document.getElementById('atDays').value || 7);
      const id =
        existingId ||
        title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') ||
        'tour-' + Date.now();
      const existing = SaphayaStore.getTourBySlug(existingId);

      SaphayaStore.upsertTour({
        id,
        slug: existing ? existing.slug : id,
        title,
        category: document.getElementById('atCategory').value,
        daysCount,
        nightsCount: Math.max(1, daysCount - 1),
        duration: `${daysCount} Days / ${Math.max(1, daysCount - 1)} Nights`,
        pricePerPerson: Number(document.getElementById('atPrice').value || 480),
        minGuests: existing ? existing.minGuests : 2,
        badge: document.getElementById('atBadge').value.trim() || 'Curated',
        rating: existing ? existing.rating : 5.0,
        image: document.getElementById('atImage').value.trim(),
        routeSummary: document.getElementById('atRoute').value.trim(),
        summary: document.getElementById('atSummary').value.trim(),
        highlights: existing ? existing.highlights : ['Private chauffeur-guide throughout', 'Flexible photo stops & curated stays'],
        inclusions: existing ? existing.inclusions : ['Private AC vehicle', 'English-speaking guide', 'Fuel & tolls', 'BIA Airport transfers'],
        exclusions: existing ? existing.exclusions : ['Hotel accommodation (optional upgrade)', 'Park entry tickets & meals'],
        days: existing ? existing.days : [{ day: 1, title: 'Welcome to Sri Lanka', route: 'BIA Airport → First Stop', summary: 'Warm greeting and private transfer to your destination.', overnight: 'Sri Lanka' }]
      });
      showToast(existingId ? 'Tour package updated' : 'New tour package added');
      renderAdminView(root);
    });
    document.getElementById('atReset').addEventListener('click', () => {
      tourForm.reset();
      document.getElementById('atId').value = '';
    });
  }

  root.querySelectorAll('[data-edit-tour]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const t = SaphayaStore.getTourBySlug(btn.dataset.editTour);
      if (!t) return;
      document.getElementById('atId').value = t.id;
      document.getElementById('atTitle').value = t.title;
      document.getElementById('atCategory').value = t.category;
      document.getElementById('atDays').value = t.daysCount;
      document.getElementById('atPrice').value = t.pricePerPerson;
      document.getElementById('atBadge').value = t.badge || '';
      document.getElementById('atImage').value = t.image;
      document.getElementById('atRoute').value = t.routeSummary;
      document.getElementById('atSummary').value = t.summary;
      tourForm.scrollIntoView({ behavior: 'smooth', block: 'center' });
    });
  });

  root.querySelectorAll('[data-del-tour]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SaphayaStore.deleteTour(btn.dataset.delTour);
      showToast('Tour removed');
      renderAdminView(root);
    });
  });

  // Transfers CRUD
  const trForm = document.getElementById('adminTransferForm');
  if (trForm) {
    trForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const dest = document.getElementById('atrDest').value.trim();
      const id = dest.toLowerCase().replace(/[^a-z0-9]+/g, '-');
      SaphayaStore.upsertTransfer({
        id,
        destination: dest,
        region: document.getElementById('atrRegion').value,
        driveTime: document.getElementById('atrTime').value.trim(),
        distanceKm: 120,
        sedanPrice: Number(document.getElementById('atrPrice').value || 50)
      });
      showToast(`Saved transfer route: ${dest}`);
      renderAdminView(root);
    });
  }
  root.querySelectorAll('[data-del-transfer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SaphayaStore.deleteTransfer(btn.dataset.delTransfer);
      showToast('Transfer route deleted');
      renderAdminView(root);
    });
  });

  // Gallery CRUD
  const gForm = document.getElementById('adminGalleryForm');
  if (gForm) {
    gForm.addEventListener('submit', (e) => {
      e.preventDefault();
      SaphayaStore.addGalleryItem({
        type: document.getElementById('agType').value,
        category: document.getElementById('agCat').value,
        title: document.getElementById('agTitle').value.trim(),
        location: document.getElementById('agLoc').value.trim(),
        image: document.getElementById('agImg').value.trim(),
        videoUrl: document.getElementById('agVideoUrl').value.trim(),
        duration: '02:00'
      });
      showToast('Gallery item added');
      renderAdminView(root);
    });
  }
  root.querySelectorAll('[data-del-gallery]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SaphayaStore.deleteGalleryItem(btn.dataset.delGallery);
      showToast('Gallery item removed');
      renderAdminView(root);
    });
  });

  // Reviews CRUD
  root.querySelectorAll('[data-toggle-review]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SaphayaStore.updateReviewStatus(btn.dataset.toggleReview, btn.dataset.nextStatus);
      showToast('Review visibility updated');
      renderAdminView(root);
    });
  });
  root.querySelectorAll('[data-del-review]').forEach((btn) => {
    btn.addEventListener('click', () => {
      SaphayaStore.deleteReview(btn.dataset.delReview);
      showToast('Review deleted');
      renderAdminView(root);
    });
  });

  // Settings & Backup
  const stForm = document.getElementById('adminSettingsForm');
  if (stForm) {
    stForm.addEventListener('submit', (e) => {
      e.preventDefault();
      SaphayaStore.updateSettings({
        brandName: document.getElementById('stBrand').value.trim() || 'SAPHAYA',
        subtitle: document.getElementById('stSub').value.trim() || 'SRI LANKA',
        ownerName: document.getElementById('stOwner').value.trim(),
        email: document.getElementById('stEmail').value.trim(),
        phoneDisplay: document.getElementById('stPhone').value.trim(),
        whatsappNumber: document.getElementById('stWa').value.trim().replace(/\D/g, ''),
        depositPercent: Number(document.getElementById('stDeposit').value || 20),
        location: document.getElementById('stLoc').value.trim(),
        heroHeadline: document.getElementById('stHero').value.trim(),
        heroSubheadline: document.getElementById('stHeroSub').value.trim()
      });
      const newPass = document.getElementById('stNewPass').value.trim();
      if (newPass.length >= 4) {
        SaphayaStore.setAdminPass(newPass);
        document.getElementById('stNewPass').value = '';
      }
      showToast('Site settings saved live!');
    });
  }

  const exportBtn = document.getElementById('btnExportJson');
  if (exportBtn) {
    exportBtn.addEventListener('click', () => {
      const blob = new Blob([SaphayaStore.exportJson()], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `saphaya-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      showToast('Backup downloaded');
    });
  }

  const importInput = document.getElementById('inputImportJson');
  if (importInput) {
    importInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          SaphayaStore.importJson(String(reader.result));
          showToast('Backup imported successfully!');
          renderAdminView(root);
        } catch {
          showToast('Invalid JSON backup file');
        }
      };
      reader.readAsText(file);
    });
  }

  const resetBtn = document.getElementById('btnResetDefaults');
  if (resetBtn) {
    resetBtn.addEventListener('click', () => {
      if (confirm('Reset all tours, reviews, gallery, bookings, and settings to factory defaults?')) {
        SaphayaStore.resetAll();
        showToast('Site reset to factory defaults');
        renderAdminView(root);
      }
    });
  }
}
