// Registers this website's operations with the agent runtime.
// agent-manifest.json loads this module through "actions.module". Only the names in
// "actions.agentTools" become model tools, called website_<name>.
import { App } from "./script.js";
import { APPLIANCES, PARTS } from "./repair-data.js";

class SiteActions {
  static registerActions(actions) {
    actions.register(SiteActions.readStateAction());
    actions.register(SiteActions.searchPartsAction());
    actions.register(SiteActions.quoteRepairAction());
  }

  static readStateAction() {
    return {
      name: "get_parts_state",
      description: "Read the Parts Library data: today, all 16 spare parts with prices in USD, stock counts, notes, and compatible appliances, plus the page facts, including links to Repair Triage and Repair Booking. Call it before answering about parts, prices, stock, or compatibility, and again in each turn that needs it.",
      effect: "read",
      inputSchema: { type: "object", properties: {}, additionalProperties: false },
      execute: SiteActions.readState,
    };
  }

  static readState() {
    return App.page.readState();
  }

  static searchPartsAction() {
    return {
      name: "search_parts",
      description: "Search the spare parts list by name, part id, or appliance. Returns each matching part with its price in USD, stock count, and note, including out of stock parts. Changes nothing on the page.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["query"],
        properties: {
          query: { type: "string", minLength: 1, maxLength: 120, description: "Part name, part id, or appliance, for example fan capacitor or kettle seal." },
        },
      },
      execute: SiteActions.searchParts,
    };
  }

  static searchParts(args) {
    return App.page.searchParts(args);
  }

  static quoteRepairAction() {
    return {
      name: "quote_repair",
      description: "Price a repair with a named part: service fee plus labour plus the part. Returns the estimated total range in USD. Changes nothing on the page. Call website_get_parts_state first for appliance and part ids.",
      effect: "read",
      inputSchema: {
        type: "object",
        additionalProperties: false,
        required: ["applianceId", "partId"],
        properties: {
          applianceId: { type: "string", enum: APPLIANCES.map((a) => a.id), description: "Appliance id from website_get_parts_state." },
          partId: { type: "string", enum: PARTS.map((p) => p.id), description: "Part id from website_get_parts_state or website_search_parts." },
        },
      },
      execute: SiteActions.quoteRepair,
    };
  }

  static quoteRepair(args) {
    return App.page.quoteRepair(args);
  }
}

export const registerActions = SiteActions.registerActions;
