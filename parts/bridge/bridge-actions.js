// The read actions this site shares with other agent sites, through its action bridge.
// bridge/agent-manifest.json loads this module in the bridge frame, which has no page.
// So it reads the shared repair data directly, with no page state. Each action has the
// name the page's own action has (site-actions.js), so the network's instructions fit both.
import { APPLIANCES, PARTS, PAGE_FACTS, searchParts, quoteRepair, partView, todayISO } from "../repair-data.js";

class BridgeActions {
  static CALLERS = [
    "http://127.0.0.1:8080",
    "https://dunoil.github.io",
  ];

  static registerActions(actions) {
    actions.register(BridgeActions.readStateAction());
    actions.register(BridgeActions.searchPartsAction());
    actions.register(BridgeActions.quoteRepairAction());
  }

  static readStateAction() {
    return {
      name: "get_parts_state",
      description: "Read the Parts Library data: today, all 16 spare parts with prices in USD, stock counts, notes, and compatible appliances, plus the page facts, including links to Repair Triage and Repair Booking. It does not show any visitor's data.",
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
      site: "Repair Commons Parts Library",
      demoNote: PAGE_FACTS.demoNote,
      safetyNote: PAGE_FACTS.safetyNote,
      parts: PARTS.map((p) => partView(p)),
      appliances: APPLIANCES.map((a) => ({ id: a.id, name: a.name })),
      pageFacts: { contact: PAGE_FACTS.contact, triagePage: "../", bookingPage: "../booking/", noPayment: "No payment is taken on this site. Parts are not shipped: this is a demo catalogue." },
    };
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
      description: "Price a repair with a named part: service fee plus labour plus the part. Returns the estimated total range in USD. Changes nothing.",
      effect: "read",
      availability: "bridge",
      callerOrigins: BridgeActions.CALLERS,
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["applianceId", "partId"],
        properties: {
          applianceId: { type: "string", enum: APPLIANCES.map((a) => a.id), description: "Appliance id from website_get_parts_state." },
          partId: { type: "string", enum: PARTS.map((p) => p.id), description: "Part id from website_get_parts_state or website_search_parts." },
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
