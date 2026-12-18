// The read actions this site shares with other agent sites, through its action bridge.
// bridge/agent-manifest.json loads this module in the bridge frame, which has no page.
// So it reads the shared repair data directly, with no page state. Each action has the
// name the page's own action has (site-actions.js), so the network's instructions fit both.
import { APPLIANCES, PARTS, PAGE_FACTS, diagnose, searchParts, quoteRepair, partView, todayISO, TIME_SLOTS } from "../repair-data.js";

class BridgeActions {
  static CALLERS = [
    "http://localhost:8081",
    "http://[::1]:8083",
    "https://dunoil.github.io",
  ];

  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
    actions.register(BridgeActions.diagnoseAction());
    actions.register(BridgeActions.searchPartsAction());
    actions.register(BridgeActions.quoteRepairAction());
  }

  static readStateAction() {
    return {
      name: "get_repair_state",
      description: "Read the repair site data: today, the 6 appliances with their symptoms, the 16 spare parts with prices and stock, time slots, and the page facts, including the links to the Parts Library and Repair Booking pages. It does not show any visitor's bookings or form entries.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: BridgeActions.readState,
    };
  }

  static readState() {
    return {
      today: todayISO(),
      site: PAGE_FACTS.site,
      demoNote: PAGE_FACTS.demoNote,
      safetyNote: PAGE_FACTS.safetyNote,
      appliances: APPLIANCES.map((a) => ({ id: a.id, name: a.name, symptoms: a.symptoms.map((s) => s.symptom) })),
      parts: PARTS.map((p) => partView(p)),
      timeSlots: TIME_SLOTS,
      pageFacts: { contact: PAGE_FACTS.contact, partsPage: PAGE_FACTS.partsUrl, bookingPage: PAGE_FACTS.bookingUrl, noPayment: "No payment is taken on this site." },
    };
  }

  static diagnoseAction() {
    return {
      name: "diagnose_appliance",
      description: "Diagnose a broken appliance from its symptoms, using only the site data. Returns the likely fault, the likely part with its price and stock, safe checks, a safety warning, and an estimated repair cost range.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["applianceId", "symptom"],
        properties: {
          applianceId: { type: "string", enum: APPLIANCES.map((a) => a.id), description: "Appliance id from website_get_repair_state." },
          symptom: { type: "string", minLength: 3, maxLength: 300, description: "The symptom in plain words." },
        },
      },
      execute: BridgeActions.diagnose,
    };
  }

  static diagnose(args) {
    const app = APPLIANCES.find((a) => a.id === args.applianceId);
    if (!app) return { ok: false, reason: "Choose an appliance from the list." };
    return diagnose(app.id, args.symptom || "");
  }

  static searchPartsAction() {
    return {
      name: "search_parts",
      description: "Search the spare parts list by name, part id, or appliance. Returns each matching part with its price in USD, stock count, and note, including out of stock parts. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["query"],
        properties: {
          query: { type: "string", minLength: 1, maxLength: 120, description: "Part name, part id, or appliance." },
        },
      },
      execute: BridgeActions.searchParts,
    };
  }

  static searchParts(args) {
    return { ok: true, parts: searchParts(args.query || "") };
  }

  static quoteRepairAction() {
    return {
      name: "quote_repair",
      description: "Price a repair: service fee plus labour plus the named part, if any. Returns the estimated total range in USD. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["applianceId"],
        properties: {
          applianceId: { type: "string", enum: APPLIANCES.map((a) => a.id), description: "Appliance id from website_get_repair_state." },
          partId: { type: "string", enum: PARTS.map((p) => p.id), description: "Part id. Leave out when no part is known yet." },
        },
      },
      execute: BridgeActions.quoteRepair,
    };
  }

  static quoteRepair(args) {
    return quoteRepair(args.applianceId, args.partId || null);
  }
}

export const registerActions = BridgeActions.registerActions;
