/**
 * Parts Library page: search spare parts, check stock and compatibility,
 * and price a part with a repair.
 * index.html loads this module. App.page is the running page. The assistant
 * actions use it too, so they share the same data and rules.
 */
import { APPLIANCES, PARTS, PAGE_FACTS, searchParts, quoteRepair, partView, todayISO } from "./repair-data.js";

export class PartsPage {
  constructor(doc) {
    this.doc = doc;
  }

  start() {
    this.renderParts(PARTS);
    this.wireSearch();
    this.wireQuote();
  }

  renderParts(parts) {
    const body = this.doc.querySelector("#parts-body");
    if (!body) return;
    body.replaceChildren();
    for (const part of parts) {
      const app = APPLIANCES.find((a) => a.id === part.applianceId);
      const row = this.doc.createElement("tr");
      for (const text of [part.name, app ? app.name : part.applianceId, "$" + part.priceUsd, part.stock > 0 ? String(part.stock) : "0, out of stock", part.note]) {
        const cell = this.doc.createElement("td");
        cell.textContent = text;
        row.append(cell);
      }
      body.append(row);
    }
    const count = this.doc.querySelector("#parts-count");
    if (count) count.textContent = parts.length + " part" + (parts.length === 1 ? "" : "s") + " shown.";
  }

  wireSearch() {
    const form = this.doc.querySelector("#search-form");
    if (!form) return;
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const result = this.searchParts({ query: form.elements["search-query"].value });
      this.renderParts(result.parts.map((p) => PARTS.find((x) => x.id === p.id)));
      const box = this.doc.querySelector("#search-result");
      box.hidden = false;
      box.textContent = result.parts.length
        ? result.parts.length + " matching part" + (result.parts.length === 1 ? "" : "s") + "."
        : "No part matches that search. Try a part name such as fan capacitor, or an appliance such as kettle.";
    });
  }

  wireQuote() {
    const form = this.doc.querySelector("#quote-form");
    if (!form) return;
    const select = form.elements["quote-part"];
    for (const part of PARTS) {
      const opt = this.doc.createElement("option");
      opt.value = part.id;
      opt.textContent = part.name + " ($" + part.priceUsd + ")";
      select.append(opt);
    }
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      const result = this.quoteRepair({ applianceId: form.elements["quote-appliance"].value, partId: select.value });
      const box = this.doc.querySelector("#quote-result");
      box.hidden = false;
      box.textContent = result.ok
        ? "Estimated total for a " + result.appliance + " with " + result.part.name + ": $" + result.totalLowUsd + " to $" + result.totalHighUsd + " (service fee $" + result.serviceFeeUsd + ", labour $25 to $45). " + result.note
        : "Could not quote: " + result.reason;
    });
  }

  readState() {
    return {
      today: todayISO(),
      site: "Repair Commons Parts Library",
      demoNote: PAGE_FACTS.demoNote,
      safetyNote: PAGE_FACTS.safetyNote,
      parts: PARTS.map((p) => partView(p)),
      appliances: APPLIANCES.map((a) => ({ id: a.id, name: a.name })),
      pageFacts: {
        contact: PAGE_FACTS.contact,
        triagePage: "../",
        bookingPage: "../booking/",
        noPayment: "No payment is taken on this site. Parts are not shipped: this is a demo catalogue.",
      },
    };
  }

  searchParts(args) {
    return { ok: true, parts: searchParts(args.query || "") };
  }

  quoteRepair(args) {
    return quoteRepair(args.applianceId, args.partId || null);
  }
}

export class App {
  static page = null;
  static start(doc) {
    const page = new PartsPage(doc);
    page.start();
    return page;
  }
}

if (typeof document !== "undefined") {
  App.page = App.start(document);
}
