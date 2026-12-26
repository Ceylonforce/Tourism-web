// Saphaya Sri Lanka — Reactive localStorage CMS Store

import { DEFAULT_DATA, SCHEMA_VERSION } from './data.js';

const STORAGE_KEY = 'saphaya_cms_v1';
const ADMIN_PASS_KEY = 'saphaya_admin_pass';
const ADMIN_SESSION_KEY = 'saphaya_admin_authed';
const DEFAULT_ADMIN_PASS = 'saphaya2026';

function clone(obj) {
  return JSON.parse(JSON.stringify(obj));
}

class SaphayaStoreClass {
  constructor() {
    this.listeners = new Set();
    this.state = this._load();
  }

  _load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && parsed.version === SCHEMA_VERSION) {
          return this._mergeDefaults(parsed);
        }
      }
    } catch (err) {
      console.warn('SaphayaStore: fallback to defaults', err);
    }
    const fresh = clone(DEFAULT_DATA);
    this._save(fresh);
    return fresh;
  }

  _mergeDefaults(parsed) {
    const base = clone(DEFAULT_DATA);
    return {
      ...base,
      ...parsed,
      settings: { ...base.settings, ...(parsed.settings || {}) },
      heroSlides: Array.isArray(parsed.heroSlides) && parsed.heroSlides.length >= 5 && parsed.heroSlides[0]?.description
        ? parsed.heroSlides.map((slide) => {
          if (!['sigiriya', 'mirissa', 'ella', 'yala', 'kandy'].includes(slide.id)) return slide;
          const defaultSlide = base.heroSlides.find((d) => d.id === slide.id);
          return {
            ...slide,
            image: defaultSlide.image,
            mobileImage: defaultSlide.mobileImage,
            mobileCutout: defaultSlide.mobileCutout,
            mobilePosition: defaultSlide.mobilePosition,
            mobileTitleY: defaultSlide.mobileTitleY,
            mobileTitleSize: defaultSlide.mobileTitleSize
          };
        })
        : base.heroSlides,
      tours: Array.isArray(parsed.tours) ? parsed.tours : base.tours,
      transfers: Array.isArray(parsed.transfers) ? parsed.transfers : base.transfers,
      gallery: Array.isArray(parsed.gallery) ? parsed.gallery : base.gallery,
      reviews: Array.isArray(parsed.reviews) ? parsed.reviews : base.reviews,
      bookings: Array.isArray(parsed.bookings) ? parsed.bookings : base.bookings,
      quotes: Array.isArray(parsed.quotes) ? parsed.quotes : base.quotes
    };
  }

  _save(data = this.state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    } catch (err) {
      console.error('SaphayaStore: failed to persist state', err);
    }
  }

  _emit() {
    this._save();
    for (const fn of this.listeners) {
      try { fn(this.state); } catch (e) { console.error(e); }
    }
  }

  subscribe(fn) {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  }

  get() {
    return this.state;
  }

  getSettings() {
    return this.state.settings;
  }

  updateSettings(patch) {
    this.state.settings = { ...this.state.settings, ...patch };
    this._emit();
  }

  // --- Tours ---
  getTours() {
    return this.state.tours;
  }

  getTourBySlug(slug) {
    return this.state.tours.find((t) => t.slug === slug || t.id === slug) || null;
  }

  upsertTour(tour) {
    const idx = this.state.tours.findIndex((t) => t.id === tour.id);
    if (idx >= 0) {
      this.state.tours[idx] = { ...this.state.tours[idx], ...tour };
    } else {
      this.state.tours.unshift(tour);
    }
    this._emit();
  }

  deleteTour(id) {
    this.state.tours = this.state.tours.filter((t) => t.id !== id);
    this._emit();
  }

  // --- Transfers ---
  getTransfers() {
    return this.state.transfers;
  }

  upsertTransfer(transfer) {
    const idx = this.state.transfers.findIndex((t) => t.id === transfer.id);
    if (idx >= 0) {
      this.state.transfers[idx] = { ...this.state.transfers[idx], ...transfer };
    } else {
      this.state.transfers.push(transfer);
    }
    this._emit();
  }

  deleteTransfer(id) {
    this.state.transfers = this.state.transfers.filter((t) => t.id !== id);
    this._emit();
  }

  // --- Gallery ---
  getGallery() {
    return this.state.gallery;
  }

  addGalleryItem(item) {
    this.state.gallery.unshift({ id: 'g-' + Date.now(), ...item });
    this._emit();
  }

  deleteGalleryItem(id) {
    this.state.gallery = this.state.gallery.filter((g) => g.id !== id);
    this._emit();
  }

  // --- Reviews ---
  getReviews(publishedOnly = false) {
    return publishedOnly
      ? this.state.reviews.filter((r) => r.status === 'published')
      : this.state.reviews;
  }

  addReview(review) {
    const entry = {
      id: 'rev-' + Date.now(),
      date: new Date().toISOString().slice(0, 10),
      status: 'published',
      ...review
    };
    this.state.reviews.unshift(entry);
    this._emit();
    return entry;
  }

  updateReviewStatus(id, status) {
    const r = this.state.reviews.find((item) => item.id === id);
    if (r) {
      r.status = status;
      this._emit();
    }
  }

  deleteReview(id) {
    this.state.reviews = this.state.reviews.filter((r) => r.id !== id);
    this._emit();
  }

  // --- Bookings ---
  getBookings() {
    return this.state.bookings;
  }

  addBooking(booking) {
    const rand = Math.floor(1000 + Math.random() * 8999);
    const ref = `SPH-${new Date().getFullYear()}-${rand}`;
    const entry = {
      id: ref,
      status: booking.paymentMethod === 'Pay on Arrival' ? 'pending' : 'confirmed',
      createdAt: new Date().toISOString(),
      ...booking
    };
    this.state.bookings.unshift(entry);
    this._emit();
    return entry;
  }

  updateBookingStatus(id, status) {
    const b = this.state.bookings.find((item) => item.id === id);
    if (b) {
      b.status = status;
      this._emit();
    }
  }

  deleteBooking(id) {
    this.state.bookings = this.state.bookings.filter((b) => b.id !== id);
    this._emit();
  }

  // --- Quotes ---
  getQuotes() {
    return this.state.quotes;
  }

  addQuote(quote) {
    const rand = Math.floor(200 + Math.random() * 799);
    const entry = {
      id: `QT-${new Date().getFullYear()}-${rand}`,
      status: 'new',
      createdAt: new Date().toISOString(),
      ...quote
    };
    this.state.quotes.unshift(entry);
    this._emit();
    return entry;
  }

  updateQuoteStatus(id, status) {
    const q = this.state.quotes.find((item) => item.id === id);
    if (q) {
      q.status = status;
      this._emit();
    }
  }

  deleteQuote(id) {
    this.state.quotes = this.state.quotes.filter((q) => q.id !== id);
    this._emit();
  }

  // --- Backup / Restore ---
  exportJson() {
    return JSON.stringify(this.state, null, 2);
  }

  importJson(jsonText) {
    const parsed = JSON.parse(jsonText);
    this.state = this._mergeDefaults({ ...parsed, version: SCHEMA_VERSION });
    this._emit();
  }

  resetAll() {
    this.state = clone(DEFAULT_DATA);
    this._emit();
  }

  // --- Admin Auth (client-side studio gate) ---
  getAdminPass() {
    return localStorage.getItem(ADMIN_PASS_KEY) || DEFAULT_ADMIN_PASS;
  }

  setAdminPass(newPass) {
    localStorage.setItem(ADMIN_PASS_KEY, String(newPass).trim());
  }

  isAdminAuthed() {
    return sessionStorage.getItem(ADMIN_SESSION_KEY) === 'true';
  }

  loginAdmin(passcode) {
    if (String(passcode || '').trim() === this.getAdminPass()) {
      sessionStorage.setItem(ADMIN_SESSION_KEY, 'true');
      return true;
    }
    return false;
  }

  logoutAdmin() {
    sessionStorage.removeItem(ADMIN_SESSION_KEY);
  }
}

export const SaphayaStore = new SaphayaStoreClass();
