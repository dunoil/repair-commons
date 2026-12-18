/**
 * Repair Commons main page: triage, parts preview, and booking forms.
 * index.html loads this module. App.page is the running page. The
 * assistant actions and the confirmation dialog use it too, so they share
 * the page state, the bookings in localStorage, and the same rules.
 */
import { APPLIANCES, PARTS, PAGE_FACTS, diagnose, searchParts, quoteRepair, bookingSummary, createBooking, lookUpBooking, loadBookings, saveBookings, validateBooking, todayISO, TIME_SLOTS } from "./repair-data.js";

export class RepairPage {
  constructor(doc) {
    this.doc = doc;
    this.draft = null;
    this.latestBooking = null;
    this.bookings = loadBookings();
  }

  start() {
    this.renderAppliances();
    this.renderParts();
    this.wireDiagnosis();
    this.wireBooking();
    this.wireLookup();
  }

  renderAppliances() {
    const list = this.doc.querySelector("#appliance-list");
    if (!list) return;
    for (const app of APPLIANCES) {
      const card = this.doc.createElement("article");
      card.className = "card";
      const h = this.doc.createElement("h3");
      h.textContent = app.name;
      const p = this.doc.createElement("p");
      p.textContent = app.blurb;
      const ul = this.doc.createElement("ul");
      for (const s of app.symptoms) {
        const li = this.doc.createElement("li");
        li.textContent = s.symptom;
        ul.append(li);
      }
      card.append(h, p, ul);
      list.append(card);
    }
    const select = this.doc.querySelector("#diag-appliance");
    const bookSelect = this.doc.querySelector("#book-appliance");
    for (const sel of [select, bookSelect]) {
      if (!sel) continue;
      for (const app of APPLIANCES) {
        const opt = this.doc.createElement("option");
        opt.value = app.id;
        opt.textContent = app.name;
        sel.append(opt);
      }
    }
  }

  renderParts() {
    const body = this.doc.querySelector("#parts-body");
    if (!body) return;
    for (const part of PARTS) {
      const app = APPLIANCES.find((a) => a.id === part.applianceId);
      const row = this.doc.createElement("tr");
      for (const text of [part.name, app ? app.name : part.applianceId, "$" + part.priceUsd, part.stock > 0 ? String(part.stock) : "0, out of stock", part.note]) {
        const cell = this.doc.createElement("td");
        cell.textContent = text;
        row.append(cell);
      }
      body.append(row);
    }
  }

  wireDiagnosis() {
    const form = this.doc.querySelector("#diagnosis-form");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const result = this.diagnose({
        applianceId: form.elements["diag-appliance"].value,
        symptom: form.elements["diag-symptom"].value,
      });
      this.showResult("#diagnosis-result", result);
    });
  }

  wireBooking() {
    const form = this.doc.querySelector("#booking-form");
    if (!form) return;
    form.elements["book-date"].min = todayISO();
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const args = this.bookingArgs(form);
      const result = this.placeBooking(args);
      const box = this.doc.querySelector("#booking-confirmation");
      if (result.ok) {
        this.latestBooking = result.booking;
        box.hidden = false;
        box.textContent = "Demo booking confirmed: " + result.booking.code + " for a " + result.booking.appliance + " on " + result.booking.date + " at " + result.booking.timeSlot + ". Estimated total $" + result.booking.totalLowUsd + " to $" + result.booking.totalHighUsd + ". No payment taken.";
      } else {
        box.hidden = false;
        box.textContent = "Could not book: " + result.reason;
      }
    });
  }

  wireLookup() {
    const form = this.doc.querySelector("#lookup-form");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const result = this.lookUpBooking(form.elements["lookup-code"].value, form.elements["lookup-name"].value);
      const box = this.doc.querySelector("#lookup-result");
      box.hidden = false;
      box.textContent = result.ok
        ? "Booking " + result.booking.code + ": " + result.booking.appliance + ", " + result.booking.fault + ", " + result.booking.date + " at " + result.booking.timeSlot + ", status " + result.booking.status + "."
        : "Could not find it: " + result.reason;
    });
  }

  bookingArgs(form) {
    return {
      applianceId: form.elements["book-appliance"].value,
      fault: form.elements["book-fault"].value,
      date: form.elements["book-date"].value,
      timeSlot: form.elements["book-time"].value,
      name: form.elements["book-name"].value,
    };
  }

  showResult(selector, result) {
    const box = this.doc.querySelector(selector);
    if (!box) return;
    box.hidden = false;
    if (!result.ok) { box.textContent = result.reason; return; }
    let text = result.appliance + ": " + result.symptom + "\nLikely fault: " + result.likelyFault;
    if (result.part) text += "\nLikely part: " + result.part.name + ", $" + result.part.priceUsd + ", " + result.part.note;
    text += "\nSafe checks: " + result.safeChecks.join(" ");
    text += "\nSafety: " + result.danger;
    if (result.costLow) text += "\nEstimated repair cost: $" + result.costLow + " to $" + result.costHigh + ".";
    box.textContent = text;
  }

  readState() {
    return {
      today: todayISO(),
      site: PAGE_FACTS.site,
      demoNote: PAGE_FACTS.demoNote,
      safetyNote: PAGE_FACTS.safetyNote,
      appliances: APPLIANCES.map((a) => ({ id: a.id, name: a.name, symptoms: a.symptoms.map((s) => s.symptom) })),
      parts: PARTS.map((p) => ({ id: p.id, name: p.name, applianceId: p.applianceId, priceUsd: p.priceUsd, stock: p.stock, note: p.note })),
      timeSlots: TIME_SLOTS,
      draft: this.draft,
      latestBooking: this.latestBooking,
      bookingsCount: this.bookings.length,
      pageFacts: {
        contact: PAGE_FACTS.contact,
        partsPage: PAGE_FACTS.partsUrl,
        bookingPage: PAGE_FACTS.bookingUrl,
        noPayment: "No payment is taken on this site.",
      },
    };
  }

  diagnose(args) {
    const app = APPLIANCES.find((a) => a.id === args.applianceId);
    if (!app) return { ok: false, reason: "Choose an appliance from the list." };
    if (!args.symptom || String(args.symptom).trim().length < 3) return { ok: false, reason: "Describe the symptom in a few words." };
    return diagnose(app.id, args.symptom);
  }

  searchParts(args) {
    return { ok: true, parts: searchParts(args.query || "") };
  }

  quoteRepair(args) {
    return quoteRepair(args.applianceId, args.partId || null);
  }

  fillBookingForm(args) {
    const check = validateBooking({ ...args, name: args.name || "Visitor" });
    if (!check.ok && check.field !== "name") return check;
    const summary = bookingSummary({ ...args, name: args.name || "Visitor" });
    if (!summary.ok) return summary;
    this.draft = summary;
    const form = this.doc.querySelector("#booking-form");
    if (form) {
      form.elements["book-appliance"].value = args.applianceId;
      form.elements["book-fault"].value = args.fault || "";
      form.elements["book-date"].value = args.date || "";
      form.elements["book-time"].value = args.timeSlot || "";
      if (args.name) form.elements["book-name"].value = args.name;
    }
    return { ok: true, draft: summary, note: "The booking form now shows this repair. It is not booked yet." };
  }

  checkBooking(args) {
    const summary = bookingSummary(args);
    if (!summary.ok) return summary;
    return {
      ok: true,
      appliance: summary.appliance, fault: summary.fault, date: summary.date,
      timeSlot: summary.timeSlot, name: summary.name,
      serviceFeeUsd: summary.serviceFeeUsd,
      totalLowUsd: summary.totalLowUsd, totalHighUsd: summary.totalHighUsd,
    };
  }

  placeBooking(args) {
    const result = createBooking(args, this.bookings);
    if (!result.ok) return result;
    this.bookings = result.bookings;
    saveBookings(this.bookings);
    this.latestBooking = result.booking;
    return { ok: true, booking: result.booking };
  }

  lookUpBooking(code, name) {
    return lookUpBooking(this.bookings, code, name);
  }
}

export class App {
  static page = null;
  static start(doc) {
    const page = new RepairPage(doc);
    page.start();
    return page;
  }
}

if (typeof document !== "undefined") {
  App.page = App.start(document);
}
