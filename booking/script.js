/**
 * Repair Booking page: fill and confirm a demo repair booking, and look
 * one up by code and name.
 * index.html loads this module. App.page is the running page. The assistant
 * actions and the confirmation dialog use it too, so they share the page
 * state, the bookings in localStorage, and the same rules.
 */
import { APPLIANCES, PAGE_FACTS, bookingSummary, createBooking, lookUpBooking, loadBookings, saveBookings, validateBooking, todayISO, TIME_SLOTS } from "./repair-data.js";

export class BookingPage {
  constructor(doc) {
    this.doc = doc;
    this.draft = null;
    this.latestBooking = null;
    this.bookings = loadBookings();
  }

  start() {
    this.renderAppliances();
    this.wireBooking();
    this.wireLookup();
  }

  renderAppliances() {
    const select = this.doc.querySelector("#book-appliance");
    if (!select) return;
    for (const app of APPLIANCES) {
      const opt = this.doc.createElement("option");
      opt.value = app.id;
      opt.textContent = app.name;
      select.append(opt);
    }
  }

  wireBooking() {
    const form = this.doc.querySelector("#booking-form");
    if (!form) return;
    form.elements["book-date"].min = todayISO();
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const result = this.placeBooking(this.bookingArgs(form));
      const box = this.doc.querySelector("#booking-confirmation");
      box.hidden = false;
      box.textContent = result.ok
        ? "Demo booking confirmed: " + result.booking.code + " for a " + result.booking.appliance + " on " + result.booking.date + " at " + result.booking.timeSlot + ". Estimated total $" + result.booking.totalLowUsd + " to $" + result.booking.totalHighUsd + ". No payment taken."
        : "Could not book: " + result.reason;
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

  readState() {
    return {
      today: todayISO(),
      site: "Repair Commons Repair Booking",
      demoNote: PAGE_FACTS.demoNote,
      safetyNote: PAGE_FACTS.safetyNote,
      appliances: APPLIANCES.map((a) => ({ id: a.id, name: a.name })),
      timeSlots: TIME_SLOTS,
      draft: this.draft,
      latestBooking: this.latestBooking,
      bookingsCount: this.bookings.length,
      pageFacts: {
        contact: PAGE_FACTS.contact,
        triagePage: "../",
        partsPage: "../parts/",
        noPayment: "No payment is taken on this site.",
      },
    };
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
    const page = new BookingPage(doc);
    page.start();
    return page;
  }
}

if (typeof document !== "undefined") {
  App.page = App.start(document);
}
